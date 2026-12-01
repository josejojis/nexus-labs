<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from "vue";
import { projects as exampleProjects, sampleTeam } from "../data";
import { catalogProducts } from "../catalog";

const products = catalogProducts;
const team = ref([]);
const selectedRole = ref("admin");
const connectedRole = ref("");
const secureMode = ref(false);
const activePanel = ref("products");
const alertText = ref("");
const editorOpen = ref(false);
const userEditorOpen = ref(false);
const search = ref("");
const statusFilter = ref("all");
const editProductId = ref("");
const editUserId = ref("");
const secureConfigured = Boolean(window.NEXUS_SUPABASE_CONFIG?.url && window.NEXUS_SUPABASE_CONFIG?.anonKey);
const currentRole = computed(() => secureMode.value ? connectedRole.value || "viewer" : selectedRole.value);
const canEditProducts = computed(() => currentRole.value !== "viewer");
const canManageTeam = computed(() => ["owner", "admin"].includes(currentRole.value));
const canDelete = computed(() => ["owner", "admin"].includes(currentRole.value));
const filteredProducts = computed(() => products.value.filter(product => {
  const searchMatch = `${product.name} ${product.kind} ${product.summary}`.toLowerCase().includes(search.value.trim().toLowerCase());
  return searchMatch && (statusFilter.value === "all" || product.visibility === statusFilter.value);
}));

const productForm = reactive({
  name: "", kind: "", visibility: "draft", url: "", summary: "", image: "", problem: "", built: "", impact: "", stack: ""
});
const userForm = reactive({ name: "", email: "", role: "viewer" });

function readLocalRecords(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Saved data is not a list.");
    if (parsed.some(record => !record || typeof record !== "object" || Array.isArray(record))) throw new Error("Saved data contains an invalid record.");
    return parsed;
  } catch (error) {
    alertText.value = "Saved information could not be read. Showing the sample workspace instead.";
    console.error(`Could not read ${key} from this browser.`, error);
    return fallback;
  }
}

function normalizeProduct(product, index) {
  const projectUrl = safeHttpUrl(product.url);
  return {
    ...product,
    id: product.id || `sample-${index + 1}`,
    number: String(product.number || product.sort_order || index + 1).padStart(2, "0"),
    kind: product.kind || product.category || "",
    url: projectUrl || null,
    image: safeHttpUrl(product.image || product.image_url || ""),
    visibility: product.visibility || (projectUrl ? "live" : "private"),
    stack: Array.isArray(product.stack) ? product.stack.map(item => Array.isArray(item) ? item : [item?.label || "Details", item?.detail || ""]) : []
  };
}

function persistRecords(key, records) {
  try {
    localStorage.setItem(key, JSON.stringify(records));
    alertText.value = "Changes saved in this browser only.";
    return true;
  } catch (error) {
    alertText.value = "Could not save changes in this browser. Storage may be full or disabled.";
    console.error(`Could not save ${key} in this browser.`, error);
    return false;
  }
}

function setAlert(message) {
  alertText.value = message;
}

function setProducts(records) {
  products.value = records.map(normalizeProduct);
  editorOpen.value = false;
}

function setTeam(records) {
  team.value = records;
  userEditorOpen.value = false;
}

function setRole(role) {
  secureMode.value = true;
  connectedRole.value = role || "viewer";
  selectedRole.value = connectedRole.value === "owner" ? "admin" : connectedRole.value;
}

function updateRole() {
  if (!secureMode.value) alertText.value = `Showing the ${selectedRole.value} sample view. This does not sign anyone in.`;
}

const workspaceBridge = {
  setRole,
  setProducts,
  setTeam,
  setAlert,
  getProducts: () => products.value
};

function setPanel(panel) {
  activePanel.value = panel;
}

function resetProductForm() {
  Object.assign(productForm, { name: "", kind: "", visibility: "draft", url: "", summary: "", image: "", problem: "", built: "", impact: "", stack: "" });
}

function openProductEditor(product = null) {
  if (!canEditProducts.value) {
    alertText.value = "This sample role can look around, but cannot make changes.";
    return;
  }
  editProductId.value = product?.id || "";
  Object.assign(productForm, product ? {
    name: product.name || "", kind: product.kind || "", visibility: product.visibility || "draft",
    url: product.url || "", summary: product.summary || "", image: product.image || "",
    problem: product.problem || "", built: product.built || "", impact: product.impact || "",
    stack: product.stack.map(item => `${item[0]}: ${item[1]}`).join("\n")
  } : { name: "", kind: "", visibility: "draft", url: "", summary: "", image: "", problem: "", built: "", impact: "", stack: "" });
  editorOpen.value = true;
}

function validHttpUrl(value) {
  return !value || Boolean(safeHttpUrl(value));
}

function safeHttpUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function saveProduct() {
  if (!canEditProducts.value) {
    alertText.value = "This role cannot save product changes.";
    return;
  }
  if (!validHttpUrl(productForm.url.trim()) || !validHttpUrl(productForm.image.trim())) {
    alertText.value = "Use a full http:// or https:// link, or leave the link blank.";
    return;
  }
  const stack = productForm.stack.split("\n").map(line => {
    const separator = line.indexOf(":");
    return separator > 0 ? [line.slice(0, separator).trim(), line.slice(separator + 1).trim()] : ["Details", line.trim()];
  }).filter(item => item[1]);
  const existing = products.value.find(product => product.id === editProductId.value);
  const nextNumber = products.value.reduce((max, product) => Math.max(max, Number(product.number) || 0), 0) + 1;
  const nextProduct = {
    ...(existing || {}),
    id: existing?.id || `product-${Date.now()}`,
    number: existing?.number || String(nextNumber).padStart(2, "0"),
    ...Object.fromEntries(["name", "kind", "visibility", "summary", "problem", "built", "impact"].map(key => [key, productForm[key].trim()])),
    url: productForm.url.trim() || null,
    image: productForm.image.trim(),
    stack,
    status: productForm.visibility === "live" ? "Live system" : productForm.visibility === "private" ? "Private preview" : "Draft"
  };
  products.value = existing ? products.value.map(product => product.id === existing.id ? nextProduct : product) : [...products.value, nextProduct];
  if (!secureMode.value) persistRecords("nexus-labs-products", products.value);
  editorOpen.value = false;
}

function removeProduct(product) {
  if (!canDelete.value) {
    alertText.value = "Only a workspace owner or admin can remove products.";
    return;
  }
  if (!window.confirm(`Remove "${product.name}" from the product list?`)) return;
  products.value = products.value.filter(item => item.id !== product.id);
  if (!secureMode.value) persistRecords("nexus-labs-products", products.value);
}

function openUserEditor(user = null) {
  if (!canManageTeam.value) {
    alertText.value = "Only a workspace owner or admin can manage the team.";
    return;
  }
  editUserId.value = user?.id || "";
  Object.assign(userForm, { name: user?.name || user?.display_name || "", email: user?.email || "", role: user?.role || "viewer" });
  userEditorOpen.value = true;
}

function saveUser() {
  if (!canManageTeam.value) {
    alertText.value = "This role cannot update the team list.";
    return;
  }
  const email = userForm.email.trim().toLowerCase();
  if (team.value.some(user => String(user.email || "").toLowerCase() === email && user.id !== editUserId.value)) {
    alertText.value = "That email is already on the sample team list.";
    return;
  }
  const existing = team.value.find(user => user.id === editUserId.value);
  if (existing?.role === "admin" && userForm.role !== "admin" && team.value.filter(user => user.role === "admin").length === 1) {
    alertText.value = "Keep at least one person with full control on the team list.";
    return;
  }
  const nextUser = { id: existing?.id || `team-${Date.now()}`, name: userForm.name.trim(), email, role: userForm.role };
  team.value = existing ? team.value.map(user => user.id === existing.id ? nextUser : user) : [...team.value, nextUser];
  if (!secureMode.value) persistRecords("nexus-labs-team", team.value);
  userEditorOpen.value = false;
}

function removeUser(user) {
  if (!canManageTeam.value || user.role === "owner") return;
  if (user.role === "admin" && team.value.filter(item => item.role === "admin").length === 1) {
    alertText.value = "Keep at least one person with full control on the team list.";
    return;
  }
  if (!window.confirm(`Remove ${user.name || user.email} from the sample team?`)) return;
  team.value = team.value.filter(item => item.id !== user.id);
  if (!secureMode.value) persistRecords("nexus-labs-team", team.value);
}

function exportCatalog() {
  const blob = new Blob([JSON.stringify({ products: products.value, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "jose-tech-product-catalog.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  alertText.value = "A copy of the product list has been downloaded.";
}

function onWorkspaceClick(event) {
  const editProduct = event.target.closest("[data-edit-product]");
  const deleteProduct = event.target.closest("[data-delete-product]");
  const editUser = event.target.closest("[data-edit-user]");
  const deleteUser = event.target.closest("[data-delete-user]");
  if (editProduct) {
    const product = products.value.find(item => item.id === editProduct.dataset.editProduct);
    if (product) openProductEditor(product);
  }
  if (deleteProduct) {
    const product = products.value.find(item => item.id === deleteProduct.dataset.deleteProduct);
    if (product) removeProduct(product);
  }
  if (editUser) {
    const user = team.value.find(item => item.id === editUser.dataset.editUser);
    if (user) openUserEditor(user);
  }
  if (deleteUser) {
    const user = team.value.find(item => item.id === deleteUser.dataset.deleteUser);
    if (user) removeUser(user);
  }
}

function loadAuthScript() {
  if (!secureConfigured || document.querySelector('script[data-jose-auth]')) return;
  const script = document.createElement("script");
  script.src = "./auth.js";
  script.dataset.joseAuth = "true";
  script.onerror = () => {
    alertText.value = "The secure sign-in code could not be loaded. Check the workspace setup.";
    console.error("Could not load the secure workspace integration.");
  };
  document.head.appendChild(script);
}

onMounted(() => {
  products.value = readLocalRecords("nexus-labs-products", exampleProjects.map((item, index) => ({ ...item, id: item.id || `seed-${index + 1}`, visibility: item.url ? "live" : "private" }))).map(normalizeProduct);
  team.value = readLocalRecords("nexus-labs-team", sampleTeam);
  window.nexusWorkspaceBridge = workspaceBridge;
  loadAuthScript();
});

onUnmounted(() => {
  if (window.nexusWorkspaceBridge === workspaceBridge) delete window.nexusWorkspaceBridge;
});
</script>

<template>
  <section id="workspace" class="workspace-page">
    <div class="page-hero inner-hero">
      <div class="hero-inner workspace-top">
        <span class="eyebrow eyebrow-dark">05 / TEAM WORKSPACE</span>
        <h1>Keep the work in good shape.</h1>
        <p>Update the projects shown on your site and see what each team role can do. In preview mode, changes stay in this browser.</p>
      </div>
    </div>

    <div class="page-wrap workspace-wrap">
      <section id="workspaceAuth" class="workspace-auth">
        <div id="authSetupNotice" class="workspace-info">
          <strong v-if="!secureConfigured">Local preview is ready.</strong>
          <p v-if="!secureConfigured">Products and sample team changes are saved in this browser only. To enable shared work, verified email and WhatsApp sign-in, configure the Supabase workspace using <code>auth-config.js</code> and the setup guide. The role selector below is only a preview, not a sign-in.</p>
        </div>
        <div id="authSignedOut" hidden>
          <h2>Sign in to the shared workspace</h2>
          <form id="authSignInForm" class="auth-form">
            <label for="authSignInEmail">Email</label><input id="authSignInEmail" type="email" autocomplete="username" required>
            <label for="authSignInPassword">Password</label><input id="authSignInPassword" type="password" autocomplete="current-password" required>
            <button class="button button-small" type="submit">Sign in</button>
            <button id="authResetPassword" class="copy-button" type="button">Send password reset email</button>
          </form>
          <p id="authSignInMessage" class="auth-message" role="status" aria-live="polite"></p>
        </div>
        <div id="authSignedIn" hidden>
          <div class="auth-account-head"><div><span class="eyebrow">SIGNED IN</span><strong id="authAccountEmail"></strong><span id="authRoleLabel" class="status-tag"></span></div><button id="authSignOut" class="copy-button" type="button">Sign out</button></div>
          <p id="authMessage" class="auth-message" role="status" aria-live="polite"></p>
          <div id="authVerification" hidden>
            <p>Confirm your email and WhatsApp number to open the shared workspace.</p>
            <form id="authPhoneStartForm" class="auth-inline-form"><label for="authPhoneNumber">WhatsApp number</label><input id="authPhoneNumber" type="tel" autocomplete="tel" placeholder="+254700357895" required><button class="button button-small" type="submit">Send verification code</button></form>
            <form id="authPhoneCheckForm" class="auth-inline-form" hidden><label for="authPhoneCode">Code from WhatsApp</label><input id="authPhoneCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required><button class="button button-small" type="submit">Verify number</button></form>
          </div>
          <form id="authPasswordForm" class="auth-inline-form"><label for="authNewPassword">Set or update password</label><input id="authNewPassword" type="password" minlength="12" autocomplete="new-password" required><button class="button button-small" type="submit">Update password</button></form>
        </div>
      </section>

      <div id="workspaceWarning" class="workspace-info">
        <strong>Preview workspace.</strong> This browser stores changes locally. Sample roles do not sign anyone in or provide secure access control.
      </div>

      <div id="workspaceAlert" class="workspace-alert" role="status" aria-live="polite">{{ alertText }}</div>
      <section id="workspaceStats" class="workspace-stats" aria-label="Workspace summary">
        <div><span>PRODUCTS</span><strong id="statProducts">{{ products.length }}</strong></div>
        <div><span>ON WEBSITE</span><strong id="statPublished">{{ products.filter(item => item.visibility === "live").length }}</strong></div>
        <div><span>DRAFTS</span><strong id="statDrafts">{{ products.filter(item => item.visibility === "draft").length }}</strong></div>
        <div><span>TEAM MEMBERS</span><strong id="statUsers">{{ team.length }}</strong></div>
      </section>

      <section id="workspaceShell" class="workspace-shell">
        <div class="workspace-toolbar">
          <div class="workspace-tabs" role="tablist" aria-label="Workspace areas">
            <button class="workspace-tab" :class="{ active: activePanel === 'products' }" type="button" role="tab" :aria-selected="activePanel === 'products'" data-workspace-tab="products" @click="setPanel('products')">Products</button>
            <button class="workspace-tab" :class="{ active: activePanel === 'team' }" type="button" role="tab" :aria-selected="activePanel === 'team'" data-workspace-tab="team" @click="setPanel('team')">People & roles</button>
          </div>
          <div class="workspace-role-box">
            <label for="rolePreview">Try a sample role</label>
            <select id="rolePreview" v-model="selectedRole" :disabled="secureMode" aria-label="Preview what each role can do" @change="updateRole">
              <option value="owner">Owner</option><option value="admin">Admin</option><option value="editor">Editor</option><option value="viewer">Viewer · read-only</option>
            </select>
          </div>
        </div>

        <section id="productsPanel" class="workspace-panel" :class="{ active: activePanel === 'products' }">
          <div class="workspace-panel-head"><div><h2>Products & projects</h2><p>Keep the public portfolio up to date. Drafts are not shown to visitors.</p></div><div class="workspace-head-actions"><button id="exportCatalog" class="button button-light button-small" type="button" @click="exportCatalog">Download list</button><button id="addProduct" class="button button-small" type="button" :disabled="!canEditProducts" @click="openProductEditor()">Add a product</button></div></div>
          <div class="table-filters"><input v-model="search" aria-label="Search products" placeholder="Search products"><select v-model="statusFilter" aria-label="Filter products"><option value="all">All visibility</option><option value="live">On website</option><option value="private">Private preview</option><option value="draft">Draft</option></select></div>
          <div class="responsive-table"><table><thead><tr><th>Product</th><th>Type</th><th>Website status</th><th>Actions</th></tr></thead><tbody id="productsTable" @click="onWorkspaceClick">
            <tr v-for="product in filteredProducts" :key="product.id">
              <td data-label="Product"><strong>{{ product.name }}</strong><small>{{ product.number }} · {{ product.summary }}</small></td>
              <td data-label="Type">{{ product.kind }}</td>
              <td data-label="Website status"><span class="status-tag" :class="product.visibility">{{ product.visibility === "live" ? "On website" : product.visibility === "private" ? "Private preview" : "Draft" }}</span></td>
              <td data-label="Actions"><button v-if="canEditProducts" class="table-action" type="button" :data-edit-product="product.id">Edit</button><button v-if="canDelete" class="table-action danger" type="button" :data-delete-product="product.id">Remove</button><span v-if="!canEditProducts" class="muted">Read only</span></td>
            </tr>
          </tbody></table><p id="productsEmpty" v-if="!filteredProducts.length" class="empty-state">No projects match this search.</p></div>
        </section>

        <section id="teamPanel" class="workspace-panel" :class="{ active: activePanel === 'team' }">
          <div class="workspace-panel-head"><div><h2>People & roles</h2><p id="teamDescription">Sample team members show what each kind of access can do.</p></div><button id="addUser" class="button button-small" type="button" :hidden="!canManageTeam" @click="openUserEditor()">Add a teammate</button></div>
          <div class="responsive-table"><table><thead><tr><th>Person</th><th>Email</th><th>Email check</th><th>WhatsApp check</th><th>Role</th><th>Actions</th></tr></thead><tbody id="usersTable" @click="onWorkspaceClick">
            <tr v-for="user in team" :key="user.id">
              <td data-label="Person"><strong>{{ user.name || user.display_name || "Team member" }}</strong></td><td data-label="Email">{{ user.email || "—" }}</td>
              <td data-label="Email check"><span class="status-tag" :class="{ paid: user.email_verified }">{{ user.email_verified ? "Confirmed" : "Not confirmed" }}</span></td>
              <td data-label="WhatsApp check"><span class="status-tag" :class="{ paid: user.phone_verified }">{{ user.phone_verified ? "Verified" : "Not verified" }}</span></td>
              <td data-label="Role"><span class="status-tag">{{ user.role === "owner" ? "Owner" : user.role === "admin" ? "Full control" : user.role === "editor" ? "Can make changes" : "View only" }}</span></td>
              <td data-label="Actions"><button v-if="canManageTeam && user.role !== 'owner'" class="table-action" type="button" :data-edit-user="user.id">Change access</button><button v-if="canManageTeam && user.role !== 'owner'" class="table-action danger" type="button" :data-delete-user="user.id">Remove</button><span v-if="!canManageTeam || user.role === 'owner'" class="muted">Read only</span></td>
            </tr>
          </tbody></table><p id="usersEmpty" v-if="!team.length" class="empty-state">No team members to show.</p></div>
          <div class="role-explainer"><div><strong>Owner</strong><p>Manage products, people, and access.</p></div><div><strong>Admin</strong><p>Manage products and the team.</p></div><div><strong>Editor</strong><p>Add and update products, but not remove or invite people.</p></div><div><strong>Viewer</strong><p>Look around, but do not make changes.</p></div></div>
          <p class="role-warning">In preview mode these are examples, not security controls. Only verified shared sign-in can enforce roles.</p>
        </section>
      </section>
    </div>

    <div id="productEditorBackdrop" class="overlay-backdrop product-editor-backdrop" :class="{ open: editorOpen }" role="presentation" @click.self="editorOpen = false">
      <form id="productEditor" class="editor-dialog" @submit.prevent="saveProduct">
        <div class="editor-heading"><div><span class="eyebrow">PRODUCT CATALOG</span><h2 id="productEditorHeading">{{ editProductId ? "Edit product" : "Add a product" }}</h2></div><button id="closeProductEditor" type="button" class="dialog-close" aria-label="Close form" @click="editorOpen = false">×</button></div>
        <input id="productId" v-model="editProductId" type="hidden">
        <div class="editor-grid">
          <label for="productName">Project name<input id="productName" v-model="productForm.name" maxlength="100" required></label>
          <label for="productCategory">Type or category<input id="productCategory" v-model="productForm.kind" maxlength="80" placeholder="e.g. Commerce · PWA" required></label>
          <label for="productVisibility">Visibility<select id="productVisibility" v-model="productForm.visibility"><option value="draft">Draft</option><option value="private">Private preview</option><option value="live">On website</option></select></label>
          <label for="productUrl">Project website (optional)<input id="productUrl" v-model="productForm.url" type="url" placeholder="https://example.com"></label>
          <label class="wide" for="productSummary">Short description<textarea id="productSummary" v-model="productForm.summary" maxlength="500" required></textarea></label>
          <label class="wide" for="productImage">Image link (optional)<input id="productImage" v-model="productForm.image" type="url" placeholder="https://example.com/image.jpg"></label>
          <label class="wide" for="productProblem">What was needed?<textarea id="productProblem" v-model="productForm.problem" maxlength="500"></textarea></label>
          <label class="wide" for="productBuilt">What did we make?<textarea id="productBuilt" v-model="productForm.built" maxlength="500"></textarea></label>
          <label class="wide" for="productImpact">How does it help?<textarea id="productImpact" v-model="productForm.impact" maxlength="500"></textarea></label>
          <label class="wide" for="productStack">What is included? <small>Optional. One “Area: detail” per line.</small><textarea id="productStack" v-model="productForm.stack" maxlength="500"></textarea></label>
        </div>
        <div class="editor-footer"><button class="button button-small" type="submit">Save product</button><button id="cancelProductEditor" class="button button-light button-small" type="button" @click="editorOpen = false">Cancel</button></div>
      </form>
    </div>

    <form id="userEditor" class="user-editor" :class="{ open: userEditorOpen }" @submit.prevent="saveUser">
        <div class="editor-heading"><div><span class="eyebrow">TEAM ACCESS</span><h2 id="userEditorTitle">{{ editUserId ? "Change access" : "Add a teammate" }}</h2></div><button type="button" class="dialog-close" aria-label="Close form" @click="userEditorOpen = false">×</button></div>
        <input id="userId" v-model="editUserId" type="hidden">
        <label for="userName">Name<input id="userName" v-model="userForm.name" required maxlength="100"></label>
        <label for="userEmail">Email<input id="userEmail" v-model="userForm.email" type="email" required maxlength="180"></label>
        <label for="userRole">Role<select id="userRole" v-model="userForm.role"><option value="viewer">Viewer</option><option value="editor">Editor</option><option value="admin">Admin</option></select></label>
        <div class="editor-footer"><button class="button button-small" type="submit">Save sample access</button><button id="cancelUserEdit" class="button button-light button-small" type="button" @click="userEditorOpen = false">Cancel</button></div>
        <p class="helper-copy">In a connected workspace, invitations require email confirmation and WhatsApp verification.</p>
    </form>
  </section>
</template>
