<script setup>
import { computed, ref } from "vue";
import { catalogProducts } from "../catalog";

const audience = ref("kenya");
const visibleProjects = computed(() => catalogProducts.value.filter(project => project.visibility !== "draft"));
const audienceCopy = {
  kenya: {
    label: "For Kenyan businesses",
    description: "Make daily work easier with phone-friendly apps, M-Pesa, WhatsApp, and safer business tools.",
    metrics: [["PAYMENTS", "M-Pesa ready"], ["CUSTOMERS", "WhatsApp flows"], ["DELIVERY", "Small, focused sprints"]]
  },
  global: {
    label: "For founders & teams everywhere",
    description: "Get a useful first version into people’s hands, with thoughtful automation and clear security from day one.",
    metrics: [["FIRST RELEASE", "7–14 day sprints"], ["WORKFLOWS", "Practical AI helpers"], ["BUILT FOR", "Distributed teams"]]
  }
};
</script>

<template>
  <section class="page-hero home-hero">
    <div class="hero-inner home-hero-inner">
      <div>
        <span class="hero-kicker"><span class="signal-dot"></span> A SMALL, COLLABORATIVE PRODUCT STUDIO</span>
        <h1>Digital tools that make the next step <em>easier.</em></h1>
        <p>We build useful apps, smoother payment journeys, helpful automations, and safer online systems—for real businesses and the people behind them.</p>
        <div class="hero-actions">
          <a class="button" href="#/brief">Tell us what you need <span aria-hidden="true">↗</span></a>
          <a class="button button-secondary" href="#/work">See what we have built</a>
        </div>
      </div>
      <aside class="audience-panel" aria-label="Choose who you are">
        <span class="eyebrow eyebrow-dark">START WITH YOUR KIND OF WORK</span>
        <div class="audience-switch">
          <button type="button" :aria-pressed="audience === 'kenya'" :class="{ selected: audience === 'kenya' }" @click="audience = 'kenya'">Kenyan business</button>
          <button type="button" :aria-pressed="audience === 'global'" :class="{ selected: audience === 'global' }" @click="audience = 'global'">Founder or team</button>
        </div>
        <h2>{{ audienceCopy[audience].label }}</h2>
        <p>{{ audienceCopy[audience].description }}</p>
        <dl class="audience-metrics">
          <div v-for="metric in audienceCopy[audience].metrics" :key="metric[0]">
            <dt>{{ metric[0] }}</dt><dd>{{ metric[1] }}</dd>
          </div>
        </dl>
        <a class="text-link" href="#/brief">Let’s map your idea <span aria-hidden="true">→</span></a>
      </aside>
    </div>
    <div class="hero-bottomline"><span>01 / START WITH THE NEED</span><span>APPS · PAYMENTS · AUTOMATION · SAFETY</span><span>KENYA ↔ EVERYWHERE</span></div>
  </section>

  <section class="section page-wrap home-intro">
    <div class="intro-stamp"><span>JT</span><small>MADE TO<br>BE USEFUL</small></div>
    <div>
      <span class="eyebrow">GOOD WORK STARTS WITH LISTENING</span>
      <h2 class="editorial-heading">Technology should feel like a helping hand, not another thing to figure out.</h2>
      <p class="intro-copy">Our collective brings design, engineering, and practical problem-solving together. We work in small clear steps, show you what is happening, and build around how your business already works.</p>
    </div>
    <div class="intro-index"><span>01—04</span><p>Listen<br>Design<br>Build<br>Improve</p></div>
  </section>

  <section class="section section-light">
    <div class="page-wrap">
      <div class="section-head">
        <div><span class="eyebrow">A FEW THINGS WE HAVE MADE</span><h2>Real needs. Thoughtful systems.</h2></div>
        <a class="text-link" href="#/work">Browse all projects <span aria-hidden="true">→</span></a>
      </div>
      <div class="home-work-grid">
        <a v-for="(project, index) in visibleProjects.slice(0, 3)" :key="project.id" class="home-work-card" href="#/work">
          <div class="home-work-image" :style="{ background: project.fallback }">
            <img v-if="project.image" :src="project.image" :alt="project.name" :loading="index ? 'lazy' : 'eager'" @error="$event.currentTarget.style.display = 'none'">
            <span class="home-work-number">{{ project.number }}</span>
            <span class="home-work-arrow" aria-hidden="true">↗</span>
          </div>
          <div class="home-work-meta"><span>{{ project.kind }}</span><span>CASE {{ project.number }}</span></div>
          <h3>{{ project.name }}</h3>
          <p>{{ project.summary }}</p>
        </a>
        <p v-if="!visibleProjects.length" class="muted">Project stories will appear here as they are published.</p>
      </div>
    </div>
  </section>

  <section class="section section-dark">
    <div class="page-wrap">
      <div class="section-head">
        <div><span class="eyebrow eyebrow-dark">WHAT OUR STUDIO CAN HELP WITH</span><h2>Four ways to make work flow better.</h2></div>
        <a class="text-link text-link-dark" href="#/ai-security">Explore capabilities <span aria-hidden="true">→</span></a>
      </div>
      <div class="home-capability-grid home-capability-accordion">
        <details class="home-capability">
          <summary><span>01</span><strong>Apps for everyday work</strong><b aria-hidden="true">+</b></summary>
          <p>Make it easier for people to find you, pay, book, and get things done.</p>
          <a class="text-link text-link-dark" href="#/ai-security">See app capabilities →</a>
        </details>
        <details class="home-capability">
          <summary><span>02</span><strong>Helpful AI & automation</strong><b aria-hidden="true">+</b></summary>
          <p>Handle repeat questions and admin without losing the human touch.</p>
          <a class="text-link text-link-dark" href="#/ai-security">See automation options →</a>
        </details>
        <details class="home-capability">
          <summary><span>03</span><strong>Marketing & steady growth</strong><b aria-hidden="true">+</b></summary>
          <p>Help the right customers discover and choose your business.</p>
          <a class="text-link text-link-dark" href="#/ai-security">Explore growth support →</a>
        </details>
        <details class="home-capability">
          <summary><span>04</span><strong>Online safety</strong><b aria-hidden="true">+</b></summary>
          <p>Protect accounts, payments, and the information people trust you with.</p>
          <a class="text-link text-link-dark" href="#/ai-security">Review safety services →</a>
        </details>
      </div>
    </div>
  </section>

  <section class="section page-wrap home-cta">
    <div><span class="eyebrow">NO BIG PRESENTATION REQUIRED</span><h2>Tell us what feels harder than it should.</h2><p>A couple of sentences is enough to start. We’ll help shape the next steps together.</p></div>
    <a class="button" href="#/brief">Start a project brief <span aria-hidden="true">↗</span></a>
  </section>
</template>
