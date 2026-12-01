<script setup>
import { computed, ref } from "vue";
import { capabilities, safetyChecks } from "../data";

const answers = ref(Object.fromEntries(safetyChecks.map(item => [item.id, false])));
const checkedCount = computed(() => Object.values(answers.value).filter(Boolean).length);
const score = computed(() => Math.round((checkedCount.value / safetyChecks.length) * 100));

function goToBrief() {
  window.location.hash = "#/brief";
}

function addAssessmentToBrief() {
  const text = `Online safety check: ${score.value}/100 self-check score. We would like help reviewing our current setup.`;
  try {
    sessionStorage.setItem("jose-tech-brief-seed", JSON.stringify({
      services: ["Cybersecurity"],
      notes: text,
      source: "safety-check"
    }));
  } catch (error) {
    console.error("Could not save the safety-check summary for the brief.", error);
  }
  window.location.hash = "#/brief";
}
</script>

<template>
  <section class="page-hero inner-hero">
    <div class="hero-inner">
      <span class="eyebrow eyebrow-dark">02—04 / WHAT WE DO</span>
      <h1>Good tools. Fewer loose ends.</h1>
      <p>We bring product design, engineering, automation, and online safety together so your digital setup feels clear and works as one.</p>
    </div>
  </section>

  <section class="section page-wrap">
    <div class="section-head"><div><span class="eyebrow">FOUR STUDIO CAPABILITIES</span><h2>Start with the problem. Choose the tools after.</h2></div><p>You do not need to know the technical names. Tell us what takes too long, gets missed, or keeps customers waiting.</p></div>
    <div class="capability-list">
      <article v-for="item in capabilities" :key="item.id" class="capability-row">
        <span class="capability-number">{{ item.number }}</span>
        <div class="capability-main"><h2>{{ item.title }}</h2><p>{{ item.short }}</p></div>
        <ul><li v-for="detail in item.details" :key="detail">{{ detail }}</li></ul>
        <a href="#/brief" class="capability-arrow" @click.prevent="goToBrief">Talk about this <span aria-hidden="true">↗</span></a>
      </article>
    </div>
  </section>

  <section class="section section-dark">
    <div class="page-wrap safety-layout">
      <div>
        <span class="eyebrow eyebrow-dark">A USEFUL PLACE TO START</span>
        <h2 class="page-heading">How ready does your online setup feel?</h2>
        <p class="safety-intro">This short checklist is a conversation starter, not a security test. Your answers stay in this browser.</p>
        <div class="score-card"><span>YOUR SELF-CHECK SCORE</span><strong>{{ score }}<small>/100</small></strong><p>{{ checkedCount }} of {{ safetyChecks.length }} habits selected</p></div>
      </div>
      <div class="safety-checklist">
        <label v-for="item in safetyChecks" :key="item.id" class="safety-check">
          <input v-model="answers[item.id]" type="checkbox">
          <span class="safety-check-mark" aria-hidden="true"></span>
          <span>{{ item.label }}</span>
        </label>
        <p class="safety-privacy">We do not scan your website, ask for passwords, or send your answers anywhere.</p>
        <button class="button" type="button" @click="addAssessmentToBrief">Talk through my results <span aria-hidden="true">↗</span></button>
      </div>
    </div>
  </section>

  <section class="section page-wrap">
    <div class="cta-band"><div><span class="eyebrow">HAVE A QUESTION IN MIND?</span><h2>Let’s find the simplest useful next step.</h2><p>Share a little context. We’ll help you work out what is worth building first.</p></div><a class="button" href="#/brief">Start a brief ↗</a></div>
  </section>
</template>
