(() => {
  const config = window.NEXUS_SUPABASE_CONFIG;
  const authPanel = document.getElementById("workspaceAuth");
  if (!authPanel || !config || !config.url || !config.anonKey) return;

  const setupNotice = document.getElementById("authSetupNotice");
  const signedOutPanel = document.getElementById("authSignedOut");
  const signedInPanel = document.getElementById("authSignedIn");
  const verificationPanel = document.getElementById("authVerification");
  const message = document.getElementById("authMessage");
  const signInMessage = document.getElementById("authSignInMessage");
  const workspaceStats = document.getElementById("workspaceStats");
  const workspaceShell = document.getElementById("workspaceShell");
  const workspaceWarning = document.getElementById("workspaceWarning");
  const bridge = window.nexusWorkspaceBridge;
  let supabaseClient;
  let activeUser;
  let activeProfile;

  authPanel.hidden = false;
  setupNotice.hidden = false;
  signedOutPanel.hidden = true;
  signedInPanel.hidden = true;
  workspaceStats.hidden = true;
  workspaceShell.hidden = true;
  workspaceWarning.hidden = true;
  document.querySelector(".workspace-role-box").hidden = true;
  document.querySelector("#workspace .workspace-top p").textContent =
    "Shared products and team access are protected by verified accounts.";

  function showMessage(text) {
    message.textContent = text;
    signInMessage.textContent = text;
  }

  function showWorkspace(visible) {
    workspaceStats.hidden = !visible;
    workspaceShell.hidden = !visible;
  }

  function setBusy(form, busy) {
    const button = form.querySelector('button[type="submit"]');
    if (button) {
      button.disabled = busy;
      button.setAttribute("aria-busy", String(busy));
    }
  }

  function friendlyError(error, fallback) {
    return error && typeof error.message === "string" && error.message.trim()
      ? error.message
      : fallback;
  }

  function loadSupabaseSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0";
      script.async = true;
      script.onload = () => window.supabase && window.supabase.createClient
        ? resolve()
        : reject(new Error("The sign-in library did not load correctly."));
      script.onerror = () => reject(new Error("Could not load the sign-in library. Check your internet connection."));
      document.head.appendChild(script);
    });
  }

  function productPayload(existing) {
    const safeUrl = document.getElementById("productUrl").value.trim();
    const imageUrl = document.getElementById("productImage").value.trim();
    const urlPattern = /^https?:\/\/\S+$/i;
    if ((safeUrl && !urlPattern.test(safeUrl)) || (imageUrl && !urlPattern.test(imageUrl))) {
      throw new Error("Enter a full website address beginning with https://, or leave it blank.");
    }
    const stack = document.getElementById("productStack").value.split("\n").map(line => {
      const separator = line.indexOf(":");
      return separator > 0
        ? { label: line.slice(0, separator).trim(), detail: line.slice(separator + 1).trim() }
        : { label: "Details", detail: line.trim() };
    }).filter(item => item.detail);
    const sortOrder = existing ? Number(existing.number) : Math.max(0, ...bridge.getProducts().map(item => Number(item.number) || 0)) + 1;
    return {
      name: document.getElementById("productName").value.trim(),
      category: document.getElementById("productCategory").value.trim(),
      visibility: document.getElementById("productVisibility").value,
      url: safeUrl || null,
      summary: document.getElementById("productSummary").value.trim(),
      image_url: imageUrl || null,
      problem: document.getElementById("productProblem").value.trim(),
      built: document.getElementById("productBuilt").value.trim(),
      impact: document.getElementById("productImpact").value.trim(),
      stack,
      sort_order: sortOrder
    };
  }

  async function refreshProducts() {
    const { data, error } = await supabaseClient
      .from("workspace_products")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) {
      bridge.setAlert("We could not load the shared product list. Check your connection or workspace access.");
      bridge.setProducts([]);
      return false;
    }
    bridge.setProducts(data);
    return true;
  }

  async function refreshTeam() {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("id,email,display_name,role,email_verified,phone_verified")
      .order("created_at", { ascending: true });
    if (error) {
      bridge.setAlert("We could not load the team list. Check your connection or workspace access.");
      bridge.setTeam([]);
      return false;
    }
    bridge.setTeam(data);
    return true;
  }

  async function loadPublicProducts() {
    const { data, error } = await supabaseClient
      .from("workspace_products")
      .select("*")
      .in("visibility", ["live", "private"])
      .order("sort_order", { ascending: true });
    if (error) {
      console.error("Could not load the public product list.", error);
      bridge.setAlert("The latest project list could not be loaded. The page is showing its built-in examples for now.");
      return;
    }
    bridge.setProducts(data);
  }

  async function showVerifiedWorkspace(user) {
    activeUser = user;
    activeProfile = null;
    document.getElementById("authAccountEmail").textContent = user.email || "Signed-in teammate";
    signedOutPanel.hidden = true;
    signedInPanel.hidden = false;
    showWorkspace(false);

    if (!user.email_confirmed_at) {
      verificationPanel.hidden = true;
      showMessage("Confirm your email using the link we sent before opening the workspace.");
      return;
    }

    const { data: profile, error } = await supabaseClient
      .from("profiles")
      .select("role,email_verified,phone_verified")
      .eq("id", user.id)
      .single();
    if (error || !profile) {
      verificationPanel.hidden = true;
      showMessage("We could not load your account details. Ask the workspace owner to check your invitation.");
      return;
    }
    activeProfile = profile;
    document.getElementById("authRoleLabel").textContent =
      profile.role === "owner" ? "Owner" : profile.role === "admin" ? "Full control" : profile.role === "editor" ? "Can make changes" : "Look only";

    if (!profile.email_verified) {
      verificationPanel.hidden = true;
      showMessage("Your email confirmation is still pending. Open the confirmation link, then sign in again.");
      return;
    }

    if (!profile.phone_verified) {
      verificationPanel.hidden = false;
      document.getElementById("authPhoneCheckForm").hidden = true;
      showMessage("Your email is confirmed. Verify your WhatsApp number to continue.");
      return;
    }

    verificationPanel.hidden = true;
    showMessage("Your email and WhatsApp number are verified.");
    bridge.setRole(profile.role);
    document.getElementById("teamDescription").textContent = "Invite verified teammates and choose what they can do.";
    showWorkspace(true);
    await refreshProducts();
    await refreshTeam();
  }

  async function handleSession(session) {
    if (!session) {
      activeUser = null;
      activeProfile = null;
      signedOutPanel.hidden = false;
      signedInPanel.hidden = true;
      showWorkspace(false);
      bridge.setRole("viewer");
      await loadPublicProducts();
      return;
    }
    await showVerifiedWorkspace(session.user);
  }

  async function invokeFunction(name, body) {
    const { data, error } = await supabaseClient.functions.invoke(name, { body });
    if (error) {
      if (error.context && typeof error.context.clone === "function") {
        const responseBody = await error.context.clone().json().catch(() => null);
        if (responseBody && responseBody.error) throw new Error(responseBody.error);
      }
      throw new Error("The secure service could not be reached. Check the deployment and try again.");
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }

  async function refreshAfterTeamChange(notice) {
    if (await refreshTeam()) bridge.setAlert(notice);
  }

  document.getElementById("authSignInForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(form, true);
    showMessage("");
    const email = document.getElementById("authSignInEmail").value.trim();
    const password = document.getElementById("authSignInPassword").value;
    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) {
        showMessage("Could not sign in. Check your email and password, and make sure your email is confirmed.");
        return;
      }
      await showVerifiedWorkspace(data.user);
    } catch (error) {
      showMessage(friendlyError(error, "We could not reach the sign-in service. Try again."));
    } finally {
      setBusy(form, false);
    }
  });

  document.getElementById("authSignOut").addEventListener("click", async () => {
    try {
      const { error } = await supabaseClient.auth.signOut();
      if (error) showMessage("We could not sign you out. Please try again.");
    } catch (error) {
      showMessage(friendlyError(error, "We could not sign you out. Please try again."));
    }
  });

  document.getElementById("authResetPassword").addEventListener("click", async () => {
    const email = document.getElementById("authSignInEmail").value.trim();
    if (!email) {
      showMessage("Enter your email address first, then request a reset link.");
      return;
    }
    const redirectTo = `${window.location.origin}${window.location.pathname}#workspace`;
    try {
      const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo });
      showMessage(error ? "We could not send a reset email. Check your address and email settings." : "If that address has an account, a password reset link is on its way.");
    } catch (error) {
      showMessage(friendlyError(error, "We could not send a reset email. Try again."));
    }
  });

  document.getElementById("authPasswordForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(form, true);
    const password = document.getElementById("authNewPassword").value;
    try {
      const { error } = await supabaseClient.auth.updateUser({ password });
      if (error) {
        showMessage("We could not update your password. Choose a password with at least 12 characters and try again.");
        return;
      }
      form.reset();
      showMessage("Your password has been updated.");
    } catch (error) {
      showMessage(friendlyError(error, "We could not update your password. Try again."));
    } finally {
      setBusy(form, false);
    }
  });

  document.getElementById("authPhoneStartForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(form, true);
    try {
      const phone = document.getElementById("authPhoneNumber").value.trim();
      await invokeFunction("whatsapp-verification", { action: "start", phone });
      document.getElementById("authPhoneCode").value = "";
      document.getElementById("authPhoneCheckForm").hidden = false;
      showMessage("We sent a code to WhatsApp. It may take a short time to arrive.");
    } catch (error) {
      showMessage(friendlyError(error, "We could not send a code. Check the number and try again."));
    } finally {
      setBusy(form, false);
    }
  });

  document.getElementById("authPhoneCheckForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(form, true);
    try {
      const phone = document.getElementById("authPhoneNumber").value.trim();
      const code = document.getElementById("authPhoneCode").value.trim();
      await invokeFunction("whatsapp-verification", { action: "check", phone, code });
      form.reset();
      await showVerifiedWorkspace(activeUser);
    } catch (error) {
      showMessage(friendlyError(error, "We could not confirm that code. Check it and try again."));
    } finally {
      setBusy(form, false);
    }
  });

  const productForm = document.getElementById("productEditor");
  productForm.addEventListener("submit", async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!activeUser || !activeProfile || !activeProfile.phone_verified || !activeProfile.email_verified) {
      bridge.setAlert("Sign in and verify your email and WhatsApp number before making changes.");
      return;
    }
    const form = event.currentTarget;
    setBusy(form, true);
    try {
      const id = document.getElementById("productId").value;
      const existing = bridge.getProducts().find(product => product.id === id);
      const payload = productPayload(existing);
      const result = id
        ? await supabaseClient.from("workspace_products").update(payload).eq("id", id)
        : await supabaseClient.from("workspace_products").insert(payload);
      if (result.error) throw new Error("We could not save this product. Check your access and try again.");
      form.reset();
      document.getElementById("productEditorBackdrop").classList.remove("open");
      if (!(await refreshProducts())) return;
      bridge.setAlert("Your product changes are saved for the team.");
    } catch (error) {
      bridge.setAlert(friendlyError(error, "We could not save this product."));
    } finally {
      setBusy(form, false);
    }
  }, true);

  document.getElementById("productsTable").addEventListener("click", async event => {
    const button = event.target.closest("[data-delete-product]");
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!activeUser || !activeProfile || !activeProfile.phone_verified || !activeProfile.email_verified) {
      bridge.setAlert("Sign in and verify your email and WhatsApp number before making changes.");
      return;
    }
    const product = bridge.getProducts().find(item => item.id === button.dataset.deleteProduct);
    if (!product || !window.confirm(`Remove "${product.name}" from the website and product list?`)) return;
    try {
      const { error } = await supabaseClient.from("workspace_products").delete().eq("id", product.id);
      if (error) {
        bridge.setAlert("We could not remove this product. Check your access and try again.");
        return;
      }
      if (!(await refreshProducts())) return;
      bridge.setAlert("The product has been removed.");
    } catch (error) {
      bridge.setAlert(friendlyError(error, "We could not remove this product."));
    }
  }, true);

  document.getElementById("addUser").addEventListener("click", () => {
    document.getElementById("userName").disabled = false;
    document.getElementById("userEmail").disabled = false;
    document.getElementById("userEditorTitle").textContent = "Invite a teammate";
    document.querySelector('#userEditor button[type="submit"]').textContent = "Send invitation";
    const adminOption = document.querySelector('#userRole option[value="admin"]');
    adminOption.hidden = !activeProfile || activeProfile.role !== "owner";
  }, true);

  document.getElementById("usersTable").addEventListener("click", event => {
    const editButton = event.target.closest("[data-edit-user]");
    const removeButton = event.target.closest("[data-delete-user]");
    if (editButton) {
      window.setTimeout(() => {
        document.getElementById("userName").disabled = true;
        document.getElementById("userEmail").disabled = true;
        document.getElementById("userEditorTitle").textContent = "Change this person’s access";
        document.querySelector('#userEditor button[type="submit"]').textContent = "Save access";
        const adminOption = document.querySelector('#userRole option[value="admin"]');
        adminOption.hidden = !activeProfile || activeProfile.role !== "owner";
      }, 0);
    }
    if (!removeButton) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!activeUser || !activeProfile || !activeProfile.phone_verified || !activeProfile.email_verified) {
      bridge.setAlert("Sign in and verify your email and WhatsApp number before changing the team.");
      return;
    }
    const row = removeButton.closest("tr");
    const name = row ? row.cells[0].textContent : "this teammate";
    if (!window.confirm(`Remove ${name} from the team? They will lose workspace access.`)) return;
    invokeFunction("manage-team-member", { action: "remove", userId: removeButton.dataset.deleteUser })
      .then(() => refreshAfterTeamChange("The teammate has been removed."))
      .catch(error => bridge.setAlert(friendlyError(error, "We could not remove this teammate.")));
  }, true);

  document.getElementById("userEditor").addEventListener("submit", async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!activeUser || !activeProfile || !activeProfile.phone_verified || !activeProfile.email_verified) {
      bridge.setAlert("Sign in and verify your email and WhatsApp number before changing the team.");
      return;
    }
    const form = event.currentTarget;
    setBusy(form, true);
    try {
      const id = document.getElementById("userId").value;
      const role = document.getElementById("userRole").value;
      if (id) {
        await invokeFunction("manage-team-member", { action: "set-role", userId: id, role });
        form.hidden = true;
        await refreshAfterTeamChange("The teammate’s access has been updated.");
      } else {
        await invokeFunction("manage-team-member", {
          action: "invite",
          email: document.getElementById("userEmail").value.trim(),
          displayName: document.getElementById("userName").value.trim(),
          role
        });
        form.hidden = true;
        await refreshAfterTeamChange("Invitation sent. They’ll need to confirm their email and WhatsApp number.");
      }
    } catch (error) {
      bridge.setAlert(friendlyError(error, "We could not update the team."));
    } finally {
      setBusy(form, false);
    }
  }, true);

  async function start() {
    try {
      const url = new URL(config.url);
      if (!["https:", "http:"].includes(url.protocol)) throw new Error("Use a valid Supabase project URL.");
      await loadSupabaseSdk();
      supabaseClient = window.supabase.createClient(config.url, config.anonKey, {
        auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
      });
      setupNotice.hidden = true;
      signedOutPanel.hidden = false;
      supabaseClient.auth.onAuthStateChange((_event, session) => {
        window.setTimeout(() => {
          handleSession(session).catch(error => {
            showMessage(friendlyError(error, "We could not open the workspace. Try signing in again."));
          });
        }, 0);
      });
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) throw error;
      await handleSession(data.session);
    } catch (error) {
      setupNotice.hidden = false;
      setupNotice.innerHTML = `<strong>Could not connect to the secure workspace.</strong><p>${String(error.message || "Check the Supabase URL, public key, and connection.").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character])}</p>`;
      signedOutPanel.hidden = true;
      console.error("Nexus Labs secure workspace setup error.", error);
    }
  }

  start();
})();
