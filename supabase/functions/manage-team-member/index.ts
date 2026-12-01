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
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return respond({ error: "Team management is not configured on the server." }, 503);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return respond({ error: "Sign in with a manager account first." }, 401);
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: callerData, error: callerError } = await callerClient.auth.getUser();
  if (callerError || !callerData.user) return respond({ error: "Your session has expired. Sign in again." }, 401);

  const { data: callerProfile, error: profileError } = await callerClient
    .from("profiles")
    .select("role,email_verified,phone_verified")
    .eq("id", callerData.user.id)
    .single();
  if (profileError || !callerProfile || !["owner", "admin"].includes(callerProfile.role)) {
    return respond({ error: "Only a workspace manager can change the team." }, 403);
  }
  if (!callerProfile.email_verified || !callerProfile.phone_verified) {
    return respond({ error: "Confirm your email and WhatsApp number before changing the team." }, 403);
  }

  let payload: {
    action?: string;
    email?: string;
    displayName?: string;
    role?: string;
    userId?: string;
  };
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return respond({ error: "The request was not valid JSON." }, 400);
    }
    payload = body as {
      action?: string;
      email?: string;
      displayName?: string;
      role?: string;
      userId?: string;
    };
  } catch {
    return respond({ error: "The request was not valid JSON." }, 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const siteUrl = Deno.env.get("SITE_URL");

  if (payload.action === "invite") {
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    const displayName = typeof payload.displayName === "string" ? payload.displayName.trim() : "";
    const role = payload.role ?? "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !displayName || displayName.length > 70) {
      return respond({ error: "Enter a name and a valid email address." }, 400);
    }
    if (!["admin", "editor", "viewer"].includes(role)) {
      return respond({ error: "Choose a valid team role." }, 400);
    }
    if (role === "admin" && callerProfile.role !== "owner") {
      return respond({ error: "Only the owner can invite another manager." }, 403);
    }
    if (!siteUrl || !/^https?:\/\//i.test(siteUrl)) {
      return respond({ error: "Set the public website address in the server configuration before inviting people." }, 503);
    }

    const { data: invitation, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
      data: { display_name: displayName },
      redirectTo: `${siteUrl.replace(/\/+$/, "")}/#workspace`,
    });
    if (inviteError || !invitation.user) {
      return respond({ error: "We could not send the invitation. Check that the address is not already registered." }, 400);
    }

    const { error: roleError } = await adminClient
      .from("profiles")
      .update({ email, display_name: displayName, role })
      .eq("id", invitation.user.id);
    if (roleError) {
      return respond({ error: "The invitation was sent, but the access level could not be saved. The new account remains view-only; ask the owner to retry." }, 500);
    }
    return respond({ status: "invited" });
  }

  if (payload.action === "set-role") {
    const userId = payload.userId ?? "";
    const role = payload.role ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
      return respond({ error: "Choose a team member to update." }, 400);
    }
    if (!["admin", "editor", "viewer"].includes(role)) return respond({ error: "Choose a valid team role." }, 400);
    if (role === "admin" && callerProfile.role !== "owner") {
      return respond({ error: "Only the owner can make someone a manager." }, 403);
    }

    const { data: target, error: targetError } = await adminClient
      .from("profiles")
      .select("id, role")
      .eq("id", userId)
      .single();
    if (targetError || !target || target.role === "owner") {
      return respond({ error: "That team member cannot be changed." }, 404);
    }
    if (target.role === "admin" && callerProfile.role !== "owner") {
      return respond({ error: "Only the owner can change a manager’s access." }, 403);
    }

    const { error: updateError } = await adminClient.from("profiles").update({ role }).eq("id", userId);
    if (updateError) return respond({ error: "The access level could not be saved." }, 500);
    return respond({ status: "updated" });
  }

  if (payload.action === "remove") {
    const userId = payload.userId ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
      return respond({ error: "Choose a team member to remove." }, 400);
    }
    if (userId === callerData.user.id) return respond({ error: "You cannot remove your own account." }, 400);

    const { data: target, error: targetError } = await adminClient
      .from("profiles")
      .select("id, role")
      .eq("id", userId)
      .single();
    if (targetError || !target || target.role === "owner") {
      return respond({ error: "That team member cannot be removed." }, 404);
    }
    if (target.role === "admin" && callerProfile.role !== "owner") {
      return respond({ error: "Only the owner can remove a manager." }, 403);
    }

    const { error: removeError } = await adminClient.auth.admin.deleteUser(userId);
    if (removeError) return respond({ error: "The team member could not be removed." }, 500);
    return respond({ status: "removed" });
  }

  return respond({ error: "Choose an invite, access-change, or remove action." }, 400);
});
