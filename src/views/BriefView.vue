<script setup>
import { computed, onActivated, onMounted, ref } from "vue";
import { packages, serviceOptions } from "../data";

const selectedServices = ref(["App Build"]);
const selectedPackage = ref("");
const budget = ref("Not decided yet");
const timeline = ref("Flexible");
const projectType = ref("");
const notes = ref("");
const notice = ref("");
const copied = ref(false);

const formattedBrief = computed(() => [
  "Hello Jose Tech,",
  "",
  "I'd like to talk about a project.",
  `Project: ${projectType.value.trim() || "Not decided yet"}`,
  `Services: ${selectedServices.value.length ? selectedServices.value.join(", ") : "Not decided yet"}`,
  `Budget: ${budget.value}`,
  `Timeline: ${timeline.value}`,
  `Notes: ${notes.value.trim() || "I can share more details in a conversation."}`,
  "",
  "Please let me know a good time to talk."
].join("\n"));

const safaricomUrl = computed(() => `https://wa.me/254700357895?text=${encodeURIComponent(formattedBrief.value)}`);
const airtelUrl = computed(() => `https://wa.me/254739409818?text=${encodeURIComponent(formattedBrief.value)}`);
const emailUrl = computed(() => `mailto:?subject=${encodeURIComponent("A project brief for Jose Tech")}&body=${encodeURIComponent(formattedBrief.value)}`);

function choosePackage(item) {
  selectedPackage.value = item.id;
  projectType.value = item.name;
  selectedServices.value = [...item.services];
  budget.value = item.budget;
  timeline.value = item.timeline;
  notice.value = `${item.name} added to your brief. You can edit any detail.`;
}

async function copyBrief() {
  try {
    await navigator.clipboard.writeText(formattedBrief.value);
    copied.value = true;
    notice.value = "Your brief was copied.";
    window.setTimeout(() => { copied.value = false; }, 1800);
  } catch (error) {
    notice.value = "Could not copy automatically. Select and copy the brief text below.";
    console.error("Could not copy the project brief.", error);
  }
}

function loadBriefSeed() {
  let seed;
  try {
    const stored = sessionStorage.getItem("jose-tech-brief-seed");
    if (stored) {
      seed = JSON.parse(stored);
      sessionStorage.removeItem("jose-tech-brief-seed");
    }
  } catch (error) {
    console.error("Could not load the saved project-brief details.", error);
  }
  if (!seed || typeof seed !== "object") return;
  if (Array.isArray(seed.services)) selectedServices.value = seed.services.filter(item => serviceOptions.includes(item));
  if (typeof seed.notes === "string") notes.value = seed.notes;
  if (typeof seed.projectType === "string") projectType.value = seed.projectType;
  if (typeof seed.budget === "string") budget.value = seed.budget;
  if (typeof seed.timeline === "string") timeline.value = seed.timeline;
  notice.value = "Your earlier selections have been added to the brief.";
}

onMounted(loadBriefSeed);
onActivated(loadBriefSeed);
</script>

<template>
  <section class="page-hero inner-hero">
    <div class="hero-inner">
      <span class="eyebrow eyebrow-dark">03—05 / PACKAGES & YOUR BRIEF</span>
      <h1>A clear starting point. No pressure.</h1>
      <p>Choose a package for a rough guide, or build a short note from scratch. Prices are starting estimates; the final scope depends on what you need.</p>
    </div>
  </section>

  <section class="section section-light">
    <div class="page-wrap">
      <div class="section-head"><div><span class="eyebrow">PRODUCTISED SPRINTS & ADVISORY</span><h2>Understand the shape before we start.</h2></div><p>Each package gives us a practical first conversation. Select one to fill in the brief, then adjust the details to suit you.</p></div>
      <div class="package-grid">
        <article v-for="item in packages" :key="item.id" class="package-card" :class="{ selected: selectedPackage === item.id }">
          <div class="package-top"><span class="eyebrow">SUGGESTED START</span><span>{{ item.time }}</span></div>
          <h3>{{ item.name }}</h3><p>{{ item.detail }}</p>
          <strong class="package-price">{{ item.price }}</strong>
          <button class="button button-light button-small" type="button" @click="choosePackage(item)">{{ selectedPackage === item.id ? "Selected ✓" : "Select package" }}</button>
        </article>
      </div>
    </div>
  </section>

  <section class="section page-wrap brief-layout">
    <div class="brief-form-wrap">
      <div class="section-head"><div><span class="eyebrow">MAKE IT YOURS</span><h2>What would you like to make easier?</h2></div></div>
      <form class="brief-form" @submit.prevent>
        <label class="field-label" for="briefProject">Project or business name <span>Optional</span></label>
        <input id="briefProject" v-model="projectType" maxlength="100" placeholder="e.g. A booking page for my clinic">

        <fieldset class="service-fieldset"><legend>Where would you like help?</legend>
          <label v-for="service in serviceOptions" :key="service" class="service-choice"><input v-model="selectedServices" type="checkbox" :value="service"><span>{{ service }}</span></label>
        </fieldset>

        <div class="brief-fields-row">
          <label class="field-label">Budget range
            <select v-model="budget">
              <option>Not decided yet</option><option>KES 15,000 / month</option><option>KES 30,000–45,000</option><option>KES 45,000–75,000</option><option>KES 80,000–150,000+</option><option>Another amount</option>
            </select>
          </label>
          <label class="field-label">When would you like to begin?
            <select v-model="timeline">
              <option>Flexible</option><option>5–7 days</option><option>7–10 days</option><option>10–14 days</option><option>Ongoing</option><option>Just exploring</option>
            </select>
          </label>
        </div>
        <label class="field-label" for="briefNotes">A little about what you need <span>Anything you share helps</span></label>
        <textarea id="briefNotes" v-model="notes" rows="6" maxlength="1800" placeholder="What are you hoping to do? What feels difficult today?"></textarea>
        <p class="brief-privacy">This preview is made in your browser. We only share it when you choose to open WhatsApp or your email app.</p>
      </form>
    </div>
    <aside class="brief-preview">
      <div class="preview-head"><div><span class="eyebrow eyebrow-dark">YOUR MESSAGE PREVIEW</span><h2>Ready when you are.</h2></div><span class="preview-status"><i></i> UPDATING</span></div>
      <pre>{{ formattedBrief }}</pre>
      <p v-if="notice" class="brief-notice" role="status">{{ notice }}</p>
      <div class="brief-actions">
        <a class="button" :href="safaricomUrl" target="_blank" rel="noopener noreferrer">WhatsApp · Safaricom</a>
        <a class="button button-secondary" :href="airtelUrl" target="_blank" rel="noopener noreferrer">WhatsApp · Airtel</a>
        <a class="button button-light" :href="emailUrl">Open email</a>
        <button class="copy-button" type="button" @click="copyBrief">{{ copied ? "Copied ✓" : "Copy this brief" }}</button>
      </div>
      <small class="sim-disclaimer">No message is sent until you review and send it in your chosen app.</small>
    </aside>
  </section>
</template>
