<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { catalogProducts } from "../catalog";

const visibleProjects = computed(() => catalogProducts.value.filter(project => project.visibility !== "draft"));
const selectedId = ref(visibleProjects.value[0]?.id || "");
const mode = ref("overview");
const detail = ref(null);
const telemetry = ref(false);
const heartbeat = ref(0);
const selectedProject = computed(() => visibleProjects.value.find(project => project.id === selectedId.value) || visibleProjects.value[0]);
const publishedCount = computed(() => String(visibleProjects.value.length).padStart(2, "0"));
const hasTelemetry = project => project.id === "nexusfx" || project.name === "Nexus FX Execution & Risk Engine";
const modes = [
  { id: "overview", label: "Overview & impact" },
  { id: "architecture", label: "How it works" },
  { id: "preview", label: "Live preview" }
];

function closeDialogs(event) {
  if (event.key === "Escape") {
    detail.value = null;
    telemetry.value = false;
  }
}

function advanceTelemetry() {
  heartbeat.value += 1;
}

onMounted(() => window.addEventListener("keydown", closeDialogs));
onUnmounted(() => window.removeEventListener("keydown", closeDialogs));
</script>

<template>
  <section class="page-hero inner-hero">
    <div class="hero-inner">
      <span class="eyebrow eyebrow-dark">01—05 / PROJECT INDEX</span>
      <h1>Work built around a real need.</h1>
      <p>Take a closer look at products for local shopping, rental operations, civic information, and safer financial workflows.</p>
    </div>
  </section>

  <section class="section page-wrap work-layout">
    <aside class="work-index">
      <span class="eyebrow">SHIPPED SYSTEMS</span>
      <p class="work-index-intro">Choose a project to see what the team made and why.</p>
      <div class="work-index-list">
        <button v-for="project in visibleProjects" :key="project.id" type="button" :class="{ active: selectedId === project.id }" :aria-pressed="selectedId === project.id" @click="selectedId = project.id; mode = 'overview'">
          <span class="work-index-number">{{ project.number }}</span><span class="work-index-name">{{ project.name }}<small>{{ project.kind }}</small></span><span aria-hidden="true">↗</span>
        </button>
      </div>
      <div class="work-index-foot"><span>{{ publishedCount }} PUBLISHED SYSTEMS</span><a href="#/brief">Have a similar need? →</a></div>
    </aside>

    <div class="work-stage">
      <div v-if="selectedProject" class="stage-image" :style="{ background: selectedProject.fallback }">
        <img v-if="selectedProject.image" :key="selectedProject.id" :src="selectedProject.image" :alt="selectedProject.name" @error="$event.currentTarget.style.display = 'none'">
        <span class="stage-number">{{ selectedProject.number }} / 05</span>
        <span class="stage-status">{{ selectedProject.status }}</span>
        <div class="stage-image-caption"><span>JOSE TECH / CASE STUDY</span><strong>{{ selectedProject.name }}</strong></div>
      </div>
      <div v-if="selectedProject" class="stage-content">
        <div class="stage-heading"><div><span class="eyebrow">{{ selectedProject.kind }}</span><h2>{{ selectedProject.name }}</h2></div><button class="button button-light button-small" type="button" @click="detail = selectedProject">More about this project ↗</button></div>
        <div class="stage-tabs" role="tablist" aria-label="Project preview mode">
          <button v-for="item in modes" :key="item.id" type="button" role="tab" :aria-selected="mode === item.id" :class="{ active: mode === item.id }" @click="mode = item.id">{{ item.label }}</button>
        </div>

        <div v-if="mode === 'overview'" class="stage-story">
          <div><span>THE NEED</span><p>{{ selectedProject.problem }}</p></div>
          <div><span>WHAT WE MADE</span><p>{{ selectedProject.built }}</p></div>
          <div><span>HOW IT HELPS</span><p>{{ selectedProject.impact }}</p></div>
        </div>
        <div v-else-if="mode === 'architecture'" class="stage-stack">
          <div v-for="item in selectedProject.stack" :key="item[0]"><span>{{ item[0] }}</span><p>{{ item[1] }}</p></div>
          <p class="stage-footnote">We describe the tools in plain language. The right setup depends on each project’s needs.</p>
        </div>
        <div v-else class="stage-preview">
          <div class="preview-app-icon">{{ selectedProject.number }}</div>
          <div><span class="eyebrow">A CLOSER LOOK</span><h3>{{ selectedProject.name }}</h3><p>{{ selectedProject.summary }}</p>
            <div class="hero-actions">
              <button v-if="hasTelemetry(selectedProject)" class="button button-small" type="button" @click="telemetry = true">Open simulated telemetry</button>
              <a v-else-if="selectedProject.url" class="button button-small" :href="selectedProject.url" target="_blank" rel="noopener noreferrer">Open live project <span aria-hidden="true">↗</span></a>
              <span v-else class="stage-footnote">Private preview · no public project link</span>
              <button class="button button-light button-small" type="button" @click="detail = selectedProject">Read project story</button>
            </div>
            <small v-if="hasTelemetry(selectedProject)" class="stage-footnote">Private build · local simulation only · no connection to a trading account</small>
          </div>
        </div>
        <div v-if="!selectedProject" class="empty-state">No projects are currently published. Add one in the team workspace.</div>
      </div>
    </div>
  </section>

  <section class="section section-light">
    <div class="page-wrap">
      <div class="section-head"><div><span class="eyebrow">THE FULL INDEX</span><h2>Every project has its own story.</h2></div><p>Open any project to see the challenge, the system we created, and the impact it is designed to make.</p></div>
      <div class="project-grid">
        <button v-for="project in visibleProjects" :key="project.id" class="project-tile" type="button" @click="detail = project">
          <span class="project-tile-num">{{ project.number }}</span><span class="project-tile-kind">{{ project.kind }}</span><strong>{{ project.name }}</strong><p>{{ project.summary }}</p><span class="project-tile-link">OPEN PROJECT DETAILS ↗</span>
        </button>
        <p v-if="!visibleProjects.length" class="muted">There are no published projects yet.</p>
      </div>
    </div>
  </section>

  <div v-if="detail" class="overlay-backdrop" role="presentation" @click.self="detail = null">
    <section class="detail-dialog" role="dialog" aria-modal="true" :aria-label="`${detail.name} project details`">
      <button class="dialog-close" type="button" aria-label="Close project details" @click="detail = null">×</button>
      <div class="dialog-cover" :style="{ background: detail.fallback }"><img v-if="detail.image" :src="detail.image" :alt="detail.name" @error="$event.currentTarget.style.display = 'none'"><span>{{ detail.number }} / CASE STUDY</span></div>
      <div class="dialog-body"><span class="eyebrow">{{ detail.kind }} · {{ detail.status }}</span><h2>{{ detail.name }}</h2><p class="dialog-summary">{{ detail.summary }}</p>
        <div class="dialog-stories"><div><strong>What was needed</strong><p>{{ detail.problem }}</p></div><div><strong>What we made</strong><p>{{ detail.built }}</p></div><div><strong>How it helps</strong><p>{{ detail.impact }}</p></div></div>
        <a v-if="detail.url" class="button button-small" :href="detail.url" target="_blank" rel="noopener noreferrer">Visit the live project ↗</a>
        <button v-else-if="hasTelemetry(detail)" class="button button-small" type="button" @click="detail = null; telemetry = true">View simulated telemetry</button>
        <span v-else class="stage-footnote">Private preview · no public link is available.</span>
      </div>
    </section>
  </div>

  <div v-if="telemetry" class="overlay-backdrop" role="presentation" @click.self="telemetry = false">
    <section class="telemetry-dialog" role="dialog" aria-modal="true" aria-labelledby="telemetryTitle">
      <button class="dialog-close" type="button" aria-label="Close telemetry" @click="telemetry = false">×</button>
      <span class="eyebrow eyebrow-dark">PRIVATE BUILD · LOCAL DEMO</span>
      <h2 id="telemetryTitle">Simulated risk & activity screen</h2>
      <p>This display uses sample values only. It is not connected to a broker, trading account, or live market.</p>
      <div class="telemetry-readouts"><div><small>DAILY LIMIT</small><strong>−1.50%</strong></div><div><small>SAMPLE ACTIVITY</small><strong>{{ heartbeat ? "Updated" : "Standby" }}</strong></div><div><small>ACCOUNT CONNECTION</small><strong>Offline</strong></div></div>
      <div class="telemetry-log"><span><i></i> Risk limit check · {{ heartbeat ? "just now" : "sample" }}</span><span><i></i> Order sizing guard · active in demo</span><span><i></i> Broker connection · not connected</span></div>
      <button class="button button-small" type="button" @click="advanceTelemetry">Refresh sample activity</button>
    </section>
  </div>
</template>
