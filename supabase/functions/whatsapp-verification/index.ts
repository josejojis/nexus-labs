import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function respond(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return respond({ error: "Use POST for this request." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const apiKeySid = Deno.env.get("TWILIO_API_KEY_SID");
  const apiKeySecret = Deno.env.get("TWILIO_API_KEY_SECRET");
  const verifyServiceSid = Deno.env.get("TWILIO_VERIFY_SERVICE_SID");
  if (!supabaseUrl || !anonKey || !serviceRoleKey || !apiKeySid || !apiKeySecret || !verifyServiceSid) {
    return respond({ error: "WhatsApp verification is not configured on the server." }, 503);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return respond({ error: "Sign in before verifying a WhatsApp number." }, 401);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  const user = userData.user;
  if (userError || !user) return respond({ error: "Your session has expired. Sign in again." }, 401);
  if (!user.email_confirmed_at) {
    return respond({ error: "Confirm your email before verifying WhatsApp." }, 403);
  }

  let payload: { action?: string; phone?: string; code?: string };
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return respond({ error: "The request was not valid JSON." }, 400);
    }
    payload = body as { action?: string; phone?: string; code?: string };
  } catch {
    return respond({ error: "The request was not valid JSON." }, 400);
  }

  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return respond({ error: "Enter the phone number with its country code, for example +254700357895." }, 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const endpoint = `https://verify.twilio.com/v2/Services/${encodeURIComponent(verifyServiceSid)}`;
  const headers = new Headers({
    Authorization: `Basic ${btoa(`${apiKeySid}:${apiKeySecret}`)}`,
    "Content-Type": "application/x-www-form-urlencoded",
  });

  if (payload.action === "start") {
    const { data: allowed, error: limitError } = await adminClient.rpc(
      "consume_whatsapp_verification_attempt",
      { request_user_id: user.id },
    );
    if (limitError) return respond({ error: "Could not check the verification limit. Please try again." }, 500);
    if (!allowed) return respond({ error: "Too many codes were requested. Wait 15 minutes before trying again." }, 429);

    const { error: saveError } = await adminClient
      .from("profiles")
      .update({ phone_number: phone, phone_verified: false })
      .eq("id", user.id);
    if (saveError) return respond({ error: "Could not save this number. Please try again." }, 500);

    const form = new URLSearchParams({ To: phone, Channel: "whatsapp" });
    let response: Response;
    try {
      response = await fetch(`${endpoint}/Verifications`, { method: "POST", headers, body: form });
    } catch {
      return respond({ error: "The WhatsApp service could not be reached. Please try again." }, 502);
    }
    if (!response.ok) {
      return respond({ error: "We could not send a WhatsApp code. Check the number and try again." }, 502);
    }
    return respond({ status: "pending" });
  }

  if (payload.action === "check") {
    const code = typeof payload.code === "string" ? payload.code.trim() : "";
    if (!/^\d{4,10}$/.test(code)) return respond({ error: "Enter the code from WhatsApp." }, 400);

    const form = new URLSearchParams({ To: phone, Code: code });
    let response: Response;
    try {
      response = await fetch(`${endpoint}/VerificationCheck`, { method: "POST", headers, body: form });
    } catch {
      return respond({ error: "The WhatsApp service could not be reached. Please try again." }, 502);
    }
    if (!response.ok) return respond({ error: "We could not check that code. Request a new one and try again." }, 502);

    let result: { status?: string };
    try {
      result = await response.json() as { status?: string };
    } catch {
      return respond({ error: "The WhatsApp service returned an unexpected response. Please try again." }, 502);
    }
    if (result.status !== "approved") return respond({ error: "That code did not match. Check it and try again." }, 400);

    const { error: saveError } = await adminClient
      .from("profiles")
      .update({ phone_number: phone, phone_verified: true })
      .eq("id", user.id);
    if (saveError) return respond({ error: "The code was accepted, but we could not update your account. Contact the workspace owner." }, 500);
    return respond({ status: "approved" });
  }

  return respond({ error: "Choose whether to send or check a code." }, 400);
});
