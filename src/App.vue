<script setup>
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from "vue";

const routeNames = ["home", "work", "lab", "ai-security", "brief", "workspace"];
const viewComponents = {
  home: defineAsyncComponent(() => import("./views/HomeView.vue")),
  work: defineAsyncComponent(() => import("./views/WorkView.vue")),
  lab: defineAsyncComponent(() => import("./views/LabView.vue")),
  "ai-security": defineAsyncComponent(() => import("./views/CapabilitiesView.vue")),
  brief: defineAsyncComponent(() => import("./views/BriefView.vue")),
  workspace: defineAsyncComponent(() => import("./views/WorkspaceView.vue"))
};

const hash = ref(window.location.hash || "#/home");
const menuOpen = ref(false);
const installPrompt = ref(null);

function parseRoute(value) {
  const [path] = value.replace(/^#\/?/, "").split("?");
  const [name, demoId] = path.split("/");
  return {
    page: routeNames.includes(name) ? name : "home",
    demoId: name === "lab" ? (demoId || "") : "",
    key: path || "home"
  };
}

const route = computed(() => parseRoute(hash.value));
const currentView = computed(() => viewComponents[route.value.page]);

function syncRoute() {
  hash.value = window.location.hash || "#/home";
  menuOpen.value = false;
  window.scrollTo({ top: 0, behavior: "auto" });
}

function routeHref(path) {
  return `#/${path}`;
}

function isActive(name) {
  return route.value.page === name;
}

function captureInstallPrompt(event) {
  event.preventDefault();
  installPrompt.value = event;
}

async function installApp() {
  if (!installPrompt.value) return;
  try {
    await installPrompt.value.prompt();
    await installPrompt.value.userChoice;
  } catch (error) {
    console.error("The Jose Tech install prompt could not be opened.", error);
  } finally {
    installPrompt.value = null;
  }
}

onMounted(() => {
  window.addEventListener("hashchange", syncRoute);
  window.addEventListener("beforeinstallprompt", captureInstallPrompt);
  window.addEventListener("appinstalled", () => { installPrompt.value = null; });
});

onUnmounted(() => {
  window.removeEventListener("hashchange", syncRoute);
  window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
});
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="#/home" aria-label="Jose Tech home">
          <span class="brand-mark" aria-hidden="true">JT</span>
          <span class="brand-copy"><strong>Jose Tech</strong><small>PRODUCT ENGINEERING COLLECTIVE</small></span>
        </a>
        <button class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-controls="primaryNav" @click="menuOpen = !menuOpen">
          {{ menuOpen ? "Close" : "Menu" }}
        </button>
        <nav id="primaryNav" class="primary-nav" :class="{ open: menuOpen }" aria-label="Main navigation">
          <a v-for="item in [
            { name: 'home', label: 'Overview' },
            { name: 'work', label: 'Our work' },
            { name: 'lab', label: 'Demo lab' },
            { name: 'ai-security', label: 'AI & safety' },
            { name: 'brief', label: 'Packages & brief' },
            { name: 'workspace', label: 'Workspace' }
          ]" :key="item.name" :href="routeHref(item.name)" :aria-current="isActive(item.name) ? 'page' : undefined">
            {{ item.label }}
          </a>
        </nav>
        <div class="header-actions">
          <button v-if="installPrompt" class="install-button" type="button" @click="installApp">Install app</button>
          <a class="button button-small scope-cta" href="#/brief">Scope your project</a>
          <details class="header-contact">
            <summary><span class="contact-label">WHATSAPP</span><strong>Choose a line⌄</strong></summary>
            <div class="contact-menu">
              <a href="https://wa.me/254700357895" target="_blank" rel="noopener noreferrer">Safaricom · 0700 357 895 ↗</a>
              <a href="https://wa.me/254739409818" target="_blank" rel="noopener noreferrer">Airtel · 0739 409 818 ↗</a>
            </div>
          </details>
        </div>
      </div>
      <div class="line-strip"><a href="https://wa.me/254700357895" target="_blank" rel="noopener noreferrer">WHATSAPP · SAFARICOM +254 700 357 895</a><a href="https://wa.me/254739409818" target="_blank" rel="noopener noreferrer">WHATSAPP · AIRTEL +254 739 409 818</a><span>BUILT WITH CARE IN KENYA</span></div>
    </header>

    <main id="mainContent" class="main-content">
      <KeepAlive>
        <component :is="currentView" :key="route.page" v-bind="route.page === 'lab' ? { demoId: route.demoId } : {}" />
      </KeepAlive>
    </main>

    <footer class="site-footer">
      <div class="footer-main">
        <div><a class="brand footer-brand" href="#/home"><span class="brand-mark" aria-hidden="true">JT</span><span class="brand-copy"><strong>Jose Tech</strong><small>BUILDING USEFUL DIGITAL TOOLS</small></span></a><p>We turn everyday business needs into clear, reliable digital systems.</p></div>
        <div class="footer-links"><a href="#/work">Our work</a><a href="#/lab">Try the demo lab</a><a href="#/brief">Start a brief</a><a href="#/workspace">Team workspace</a></div>
        <div class="footer-contact"><a href="https://wa.me/254700357895" target="_blank" rel="noopener noreferrer">Safaricom · 0700 357 895</a><a href="https://wa.me/254739409818" target="_blank" rel="noopener noreferrer">Airtel · 0739 409 818</a><a href="#/brief">Start a project brief ↗</a></div>
      </div>
      <div class="footer-bottom"><span>© {{ new Date().getFullYear() }} JOSE TECH COLLECTIVE</span><span>PROTOTYPE FLOWS ARE MARKED · NO PAYMENT DATA IS COLLECTED</span></div>
    </footer>

    <nav class="mobile-app-nav" aria-label="Mobile navigation">
      <a href="#/home" :aria-current="isActive('home') ? 'page' : undefined"><span aria-hidden="true">⌂</span><small>Home</small></a>
      <a href="#/work" :aria-current="isActive('work') ? 'page' : undefined"><span aria-hidden="true">▦</span><small>Work</small></a>
      <a href="#/lab" :aria-current="isActive('lab') ? 'page' : undefined"><span aria-hidden="true">◇</span><small>Lab</small></a>
      <a href="#/brief" :aria-current="isActive('brief') ? 'page' : undefined"><span aria-hidden="true">＋</span><small>Brief</small></a>
    </nav>
  </div>
</template>
