<script setup>
import { computed, ref, watch } from "vue";
import { simulations } from "../data";
import LabExtras from "./LabExtras.vue";

const props = defineProps({ demoId: { type: String, default: "" } });
const activeId = ref("whatsapp-auth");
const resultMessage = ref("");
const codeSent = ref(false);
const codeVerified = ref(false);
const authPhone = ref("");
const authCode = ref("");
const authPresets = ["0700357895", "0739409818"];
const paymentRail = ref("mpesa");
const paymentAmount = ref("1250");
const paymentPhone = ref("");
const paymentEmail = ref("");
const bankReference = ref("");
const paymentResult = ref("");
const question = ref("");
const assistantReply = ref("");
const tenants = [
  { id: "b4", name: "Wanjiku N.", unit: "Unit B4", rent: 12000 },
  { id: "a2", name: "Kamau M.", unit: "Unit A2", rent: 15000 },
  { id: "c1", name: "Achieng O.", unit: "Unit C1", rent: 10000 }
];
const selectedTenant = ref("b4");
const rentSent = ref("12000");
const rentMatched = ref(false);
const orderItems = [
  { name: "Maize flour · 2 kg", price: 190 },
  { name: "Cooking oil · 1 litre", price: 320 },
  { name: "Farm produce basket", price: 1200 },
  { name: "Consultation visit", price: 2500 }
];
const orderName = ref(orderItems[0].name);
const orderQuantity = ref(1);
const orderPhone = ref("254700357895");
const orderPrepared = ref(false);
const bookingName = ref("");
const selectedSlot = ref("");
const bookingConfirmed = ref(false);
const safetyUrl = ref("");
const safetyMessage = ref("");
const safetyResult = ref(null);
const safetyChecked = ref(false);
const safetyNotice = ref("");
const followUpStarted = ref(false);
const prospectName = ref("");
const prospectInterest = ref("");
const businessProfile = ref("retail");
const summaryReady = ref(false);
const summaryCopied = ref(false);
const extensionTech = ref({ stage: "ready" });

const activeDemo = computed(() => simulations.find(item => item.id === activeId.value) || simulations[0]);
const selectedTenantDetails = computed(() => tenants.find(tenant => tenant.id === selectedTenant.value) || tenants[0]);
const rentBalance = computed(() => Math.max(0, selectedTenantDetails.value.rent - Math.max(0, Number(rentSent.value) || 0)));
const rentExtra = computed(() => Math.max(0, (Number(rentSent.value) || 0) - selectedTenantDetails.value.rent));
const rentStatus = computed(() => Number(rentSent.value) >= selectedTenantDetails.value.rent ? "PAID IN FULL" : "PARTIAL");
const orderProduct = computed(() => orderItems.find(item => item.name === orderName.value) || orderItems[0]);
const orderTotal = computed(() => orderProduct.value.price * Math.max(1, Number(orderQuantity.value) || 1));
const paymentUsd = computed(() => Number(paymentAmount.value) > 0 ? (Number(paymentAmount.value) / 130).toFixed(2) : "0.00");
const checkoutCustomerExperience = computed(() => ({
  mpesa: "The customer would see an approval request on their phone and confirm it there. Never ask them to share their PIN.",
  bank: "The customer would transfer through their bank or PesaLink, then receive a clear payment confirmation.",
  paypal: `The international customer would see a PayPal payment of about USD ${paymentUsd.value} and get a receipt after confirmation.`
}[paymentRail.value]));
const safetyVerdict = computed(() => {
  if (!safetyChecked.value) return "";
  if (!safetyResult.value.length) return "LOOKS SAFE";
  return /send your code|share your pin|account suspended|verify immediately/i.test(safetyMessage.value)
    ? "HIGH RISK"
    : "SUSPICIOUS";
});
const safetyAdvice = computed(() => {
  if (safetyVerdict.value === "HIGH RISK") return "Do not click, share a code or PIN, or send money. Contact the organisation using a number you already trust.";
  if (safetyVerdict.value === "SUSPICIOUS") return "Pause before replying. Check the sender and address through the organisation’s official app or a number you already know.";
  return "No common warning signs were found. That does not prove a link is safe; confirm important requests through a trusted channel.";
});
const legacyTechState = computed(() => {
  const states = {
    "whatsapp-auth": { stage: codeVerified.value ? "sample-account-opened" : codeSent.value ? "code-previewed" : "waiting-for-number" },
    checkout: { stage: checkoutReference.value ? "receipt-previewed" : "waiting-for-payment-choice", rail: paymentRail.value },
    assistant: { stage: assistantReply.value ? "reply-prepared" : "waiting-for-question" },
    rent: { stage: rentMatched.value ? "payment-matched" : "waiting-for-sample-payment" },
    order: { stage: orderPrepared.value ? "order-summary-prepared" : "waiting-for-order" },
    booking: { stage: bookingConfirmed.value ? "sample-time-held" : "choosing-time" },
    safety: { stage: safetyChecked.value ? safetyVerdict.value.toLowerCase().replace(/ /g, "-") : "waiting-for-check" },
    "follow-up": { stage: followUpStarted.value ? "timeline-previewed" : "planned" },
    "daily-summary": { stage: summaryReady.value ? "summary-previewed" : "choosing-business-profile", profile: businessProfile.value }
  };
  return states[activeId.value] || { stage: "ready" };
});
const followUpMessages = computed(() => [
  `Thanks for asking about ${prospectInterest.value.trim() || "our services"}. We’re happy to help you work out what fits.`,
  `Hi ${prospectName.value.trim() || "there"}, just checking whether you had any questions about ${prospectInterest.value.trim() || "your enquiry"}. No rush.`,
  `A new enquiry about ${prospectInterest.value.trim() || "our services"} is ready for a team member to follow up.`
]);
const businessProfiles = {
  retail: { label: "Retail & Marketplace Shop", money: "KES 48,600", pending: "3 orders awaiting pickup", watch: "Maize flour stock is running low", next: "Confirm tomorrow’s deliveries" },
  property: { label: "Rental & Property Portfolio", money: "KES 92,000", pending: "2 rent balances to follow up", watch: "Unit A2 has a maintenance request", next: "Review tomorrow’s tenant visits" },
  services: { label: "Service & Booking Studio", money: "KES 31,500", pending: "2 bookings need confirmation", watch: "One afternoon slot is still open", next: "Prepare for tomorrow’s first appointment" }
};
const activeBusinessProfile = computed(() => businessProfiles[businessProfile.value] || businessProfiles.retail);
const summaryText = computed(() => `${activeBusinessProfile.value.label} · 7:00 PM sample summary. Money collected: ${activeBusinessProfile.value.money}. To follow up: ${activeBusinessProfile.value.pending}. Keep an eye on: ${activeBusinessProfile.value.watch}. Tomorrow: ${activeBusinessProfile.value.next}. This is made-up demo data, not a live business report.`);
const techView = computed(() => JSON.stringify({
  workflow: activeDemo.value.id,
  execution: "local browser preview",
  externalServices: "none connected",
  paymentOrMessageSent: false,
  state: simulations.find(item => item.id === activeId.value && Number(item.number) > 9) ? extensionTech.value : legacyTechState.value,
  implementation: activeDemo.value.techDetails
}, null, 2));
let checkoutSequence = 0;
const checkoutReference = ref("");
const orderText = computed(() => `Hello, I'd like to order ${orderQuantity.value} × ${orderName.value} (KES ${orderTotal.value.toLocaleString("en-KE")}). Please confirm availability.`);
const orderWhatsapp = computed(() => `https://wa.me/${orderPhone.value.replace(/\D/g, "")}?text=${encodeURIComponent(orderText.value)}`);
const slots = ["9:30 AM", "11:00 AM", "2:30 PM", "4:00 PM"];
const helperAnswers = {
  housing: "Unit B4 is available for viewing this week. Rent is KES 12,000 per month. Would you like us to suggest a viewing time?",
  delivery: "Same-day delivery may be available in nearby areas. We can check your town and confirm the delivery fee before you order. Pay-on-delivery is available in this sample.",
  viewing: "We have Saturday afternoon viewing times available. Tell us which area you are interested in and we can suggest a suitable slot."
};

function resetDemoState() {
  resultMessage.value = "";
  codeSent.value = false;
  codeVerified.value = false;
  authPhone.value = "";
  authCode.value = "";
  paymentRail.value = "mpesa";
  paymentAmount.value = "1250";
  paymentPhone.value = "";
  paymentEmail.value = "";
  bankReference.value = "";
  paymentResult.value = "";
  checkoutReference.value = "";
  assistantReply.value = "";
  question.value = "";
  selectedTenant.value = "b4";
  rentSent.value = "12000";
  rentMatched.value = false;
  orderName.value = orderItems[0].name;
  orderQuantity.value = 1;
  orderPhone.value = "254700357895";
  orderPrepared.value = false;
  bookingName.value = "";
  selectedSlot.value = "";
  bookingConfirmed.value = false;
  safetyUrl.value = "";
  safetyMessage.value = "";
  safetyResult.value = null;
  safetyChecked.value = false;
  safetyNotice.value = "";
  followUpStarted.value = false;
  prospectName.value = "";
  prospectInterest.value = "";
  businessProfile.value = "retail";
  summaryReady.value = false;
  summaryCopied.value = false;
}

function updateExtensionTech(state) {
  extensionTech.value = state;
}

function isSamplePhoneNumber(value) {
  return /^\+?[\d\s()-]{8,18}$/.test(value) && (value.match(/\d/g) || []).length >= 8;
}

function setActiveDemo(id) {
  if (activeId.value !== id) {
    activeId.value = id;
    resetDemoState();
  }
}

watch(() => props.demoId, value => {
  if (simulations.some(item => item.id === value)) setActiveDemo(value);
}, { immediate: true });
watch(selectedTenant, () => {
  rentSent.value = String(selectedTenantDetails.value.rent);
  rentMatched.value = false;
  resultMessage.value = "";
});

function selectDemo(id) {
  setActiveDemo(id);
  window.location.hash = `#/lab/${id}`;
}

function addSimulationToBrief() {
  const services = Array.isArray(activeDemo.value.services) ? activeDemo.value.services : ["App Build"];
  const seed = {
    projectType: `${activeDemo.value.name} workflow`,
    services,
    budget: "Not decided yet",
    timeline: "Flexible",
    notes: `I'd like a system similar to the "${activeDemo.value.name}" demo.\n\n${activeDemo.value.description}\n\nWhat I would change for my business: `
  };
  try {
    sessionStorage.setItem("jose-tech-brief-seed", JSON.stringify(seed));
  } catch (error) {
    resultMessage.value = "Could not save this demo to your brief. You can still describe it in the brief builder.";
    console.error("Could not save the selected simulation to the project brief.", error);
    window.location.hash = "#/brief";
    return;
  }
  window.location.hash = "#/brief";
}

function sendDemoCode() {
  if (!isSamplePhoneNumber(authPhone.value.trim())) {
    resultMessage.value = "Enter a sample phone number, including the country code if you like.";
    return;
  }
  codeSent.value = true;
  codeVerified.value = false;
  resultMessage.value = "Sample code prepared. No WhatsApp message was sent.";
}

function verifyDemoCode() {
  codeVerified.value = authCode.value.trim() === "482913";
  resultMessage.value = codeVerified.value
    ? "Sample sign-in complete. No WhatsApp message was sent and no account was created."
    : "That sample code does not match. For this demo only, use 482913.";
}

function runCheckout() {
  const amount = Number(paymentAmount.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    paymentResult.value = "Enter an amount greater than zero.";
    return;
  }
  if (paymentRail.value === "mpesa" && !isSamplePhoneNumber(paymentPhone.value.trim())) {
    paymentResult.value = "Enter a sample phone number for the M-Pesa flow.";
    return;
  }
  if (paymentRail.value === "paypal" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paymentEmail.value.trim())) {
    paymentResult.value = "Enter a sample email address for the PayPal flow.";
    return;
  }
  if (paymentRail.value === "bank" && !bankReference.value.trim()) {
    paymentResult.value = "Enter a sample transfer reference to preview the bank confirmation.";
    return;
  }
  checkoutSequence += 1;
  checkoutReference.value = `JT-${Date.now().toString().slice(-5)}${checkoutSequence}`;
  paymentResult.value = `Sample ${paymentRail.value.toUpperCase()} payment step complete for KES ${amount.toLocaleString("en-KE")}. Receipt ${checkoutReference.value} is ready. No charge or transfer was made.`;
}

function answerQuestion() {
  const text = question.value.toLowerCase();
  if (!text.trim()) {
    assistantReply.value = "Type a sample customer question to get started.";
    return;
  }
  if (/rent|house|home|unit|available/.test(text)) assistantReply.value = helperAnswers.housing;
  else if (/deliver|ship|area|town|pay on delivery/.test(text)) assistantReply.value = helperAnswers.delivery;
  else if (/saturday|view|consult|afternoon|appointment/.test(text)) assistantReply.value = helperAnswers.viewing;
  else assistantReply.value = "Thanks for asking. A helpful assistant can answer from your business information—or pass the question to a person when it needs a human reply.";
}

function matchRent() {
  if (!Number.isFinite(Number(rentSent.value)) || Number(rentSent.value) <= 0) {
    resultMessage.value = "Enter a rent payment greater than zero.";
    return;
  }
  rentMatched.value = true;
  resultMessage.value = `Sample payment matched to ${selectedTenantDetails.value.unit}. A tenant receipt is ready in this demo.`;
}

function prepareOrder() {
  if (!Number.isInteger(Number(orderQuantity.value)) || Number(orderQuantity.value) < 1 || Number(orderQuantity.value) > 99) {
    resultMessage.value = "Choose a quantity between 1 and 99.";
    return;
  }
  orderPrepared.value = true;
  resultMessage.value = `Sample order total: KES ${orderTotal.value.toLocaleString("en-KE")}. Review the handoff before opening WhatsApp.`;
}

function confirmBooking() {
  if (!bookingName.value.trim() || !selectedSlot.value) {
    resultMessage.value = "Add your name and choose a time before confirming the sample booking.";
    return;
  }
  bookingConfirmed.value = true;
  resultMessage.value = `Sample appointment for ${bookingName.value.trim()} held at ${selectedSlot.value}. A reminder would be prepared; nothing was added to a real calendar.`;
}

function moveToNextSlot() {
  const currentIndex = slots.indexOf(selectedSlot.value);
  selectedSlot.value = slots[(currentIndex + 1) % slots.length];
  bookingConfirmed.value = false;
  resultMessage.value = `Next sample time selected: ${selectedSlot.value}. Confirm it when you are ready.`;
}

function setSafetyPreset(preset) {
  const samples = {
    high: { url: "http://bit.ly/secure-account", message: "Urgent! Your account is suspended. Share your PIN to claim your prize now." },
    suspicious: { url: "https://example.com/offer", message: "You have won a special prize. Pay an upfront fee today to receive it." },
    safe: { url: "https://example.com", message: "Your appointment is confirmed for Saturday at 2:30 PM. We look forward to seeing you." }
  };
  safetyUrl.value = samples[preset].url;
  safetyMessage.value = samples[preset].message;
  safetyChecked.value = false;
  safetyResult.value = null;
  safetyNotice.value = "";
}

function checkMessageSafety() {
  const findings = [];
  const rawUrl = safetyUrl.value.trim();
  if (!rawUrl && !safetyMessage.value.trim()) {
    safetyChecked.value = false;
    safetyNotice.value = "Paste a message or link before checking it.";
    return;
  }
  safetyNotice.value = "";
  if (rawUrl) {
    try {
      const hasSecureScheme = /^https:\/\//i.test(rawUrl);
      const parsed = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
      if (!hasSecureScheme) findings.push("The link did not start with https://. Check the address through a trusted channel.");
      if (parsed.username || parsed.password || rawUrl.includes("@")) findings.push("The address contains an @ sign or sign-in details, which can disguise the real destination.");
      if (parsed.hostname.startsWith("xn--")) findings.push("The domain uses encoded characters that may look different from familiar letters.");
      if (["bit.ly", "tinyurl.com", "t.co", "shorturl.at"].includes(parsed.hostname.toLowerCase())) findings.push("This is a shortened link, so its final destination is not obvious.");
    } catch {
      findings.push("The address does not look complete. Do not open it until you have checked it.");
    }
  }
  if (/urgent|act now|verify immediately|account suspended|send your code|share your pin|prize|upfront fee/i.test(safetyMessage.value)) {
    findings.push("The message uses pressure, asks for a code or PIN, or promises a prize. Verify it with the organisation using a known number.");
  }
  safetyResult.value = findings;
  safetyChecked.value = true;
}

async function copySummary() {
  try {
    await navigator.clipboard.writeText(summaryText.value);
    summaryCopied.value = true;
    window.setTimeout(() => { summaryCopied.value = false; }, 1800);
  } catch (error) {
    resultMessage.value = "Could not copy the summary automatically. You can select the text and copy it.";
    console.error("Could not copy the demo summary.", error);
  }
}
</script>

<template>
  <section class="page-hero inner-hero">
    <div class="hero-inner">
      <span class="eyebrow eyebrow-dark">04 / EVERYDAY WORKFLOWS, MADE CLEAR</span>
      <h1>Try the idea before you buy it.</h1>
      <p>Explore everyday examples for shops, homes, service teams, and growing businesses. Start with what a customer sees, then open the technical view if you want to look under the hood.</p>
    </div>
  </section>

  <section class="section page-wrap lab-layout">
    <aside class="lab-sidebar">
      <span class="eyebrow">19 PRACTICAL WORKFLOWS</span>
      <p>Pick a flow to explore. Your input stays in this page.</p>
      <nav class="lab-nav" aria-label="Simulation list">
        <button v-for="item in simulations" :key="item.id" type="button" :class="{ active: activeId === item.id }" :aria-current="activeId === item.id ? 'step' : undefined" @click="selectDemo(item.id)">
          <span>{{ item.number }}</span><strong>{{ item.name }}</strong><i aria-hidden="true">↗</i>
        </button>
      </nav>
      <a class="lab-sidebar-link" href="#/brief">Explore a real project with us →</a>
    </aside>

    <div class="lab-main">
      <div class="lab-panel-head"><div><span class="eyebrow">{{ activeDemo.label }}</span><h2>{{ activeDemo.name }}</h2><p>{{ activeDemo.description }}</p></div><span class="demo-badge"><i></i> SIMULATION</span></div>
      <div class="demo-notice"><strong>DEMO ONLY</strong> This is a local preview. It does not charge money, send WhatsApp messages, verify accounts, or book real appointments.</div>

      <section v-if="activeId === 'whatsapp-auth'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">01 / SIGN-IN FLOW</span><h3>One extra check, then carry on.</h3><p>Customers can get back into their account without trying to remember another password. A real sign-in code expires quickly and should never be shared.</p><div class="privacy-chip">SAMPLE ONLY · NO ACCOUNT IS CREATED</div></div>
        <form class="demo-card demo-form" @submit.prevent="codeSent ? verifyDemoCode() : sendDemoCode()">
          <span class="demo-card-label">CUSTOMER SIGN-IN</span><label for="authPhone">Your WhatsApp number</label><input id="authPhone" v-model="authPhone" type="tel" placeholder="+254 700 000 000" autocomplete="tel">
          <div class="quick-questions"><button v-for="phone in authPresets" :key="phone" type="button" @click="authPhone = phone">Use {{ phone }}</button></div>
          <button v-if="!codeSent" class="button" type="button" @click="sendDemoCode">Send sample WhatsApp code</button>
          <template v-else><div class="chat-bubble"><strong>Jose Tech sample sign-in</strong><br>Your sign-in code is <b>482913</b>. It expires in 5 minutes. Don’t share this code with anyone.</div><label for="authCode">Enter the 6-digit sample code</label><input id="authCode" v-model="authCode" inputmode="numeric" maxlength="6" placeholder="6-digit code"><button class="button" type="submit">Open my sample account</button></template>
          <div v-if="resultMessage && !codeVerified" class="demo-inline-status" role="status">{{ resultMessage }}</div>
          <div v-if="codeVerified" class="workflow-result" role="status" aria-live="polite"><strong>Welcome back!</strong><p>Your sample account is ready. Here you could find your recent orders, invoices, receipts, and bookings.</p></div>
        </form>
      </section>

      <section v-else-if="activeId === 'checkout'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">02 / CUSTOMER CHECKOUT</span><h3>A familiar way to pay.</h3><p>Show how an order might move to a chosen payment option. A real launch needs provider approval, secure server-side confirmation, and clear refunds.</p><div class="demo-label-value"><span>ORDER</span><strong>Market basket</strong></div></div>
        <div class="demo-card demo-form">
          <span class="demo-card-label">CHOOSE A SAMPLE PAYMENT</span>
          <label for="paymentAmount">Order total · KES</label><input id="paymentAmount" v-model="paymentAmount" type="number" min="1" step="1"><p class="helper-copy">{{ paymentRail === "paypal" ? `PayPal sample total: USD ${paymentUsd}` : `About USD ${paymentUsd} at a sample rate of KES 130 per USD.` }} The real exchange rate changes.</p>
          <div class="rail-choices" role="group" aria-label="Payment method">
            <button type="button" :class="{ active: paymentRail === 'mpesa' }" @click="paymentRail = 'mpesa'">M-Pesa</button>
            <button type="button" :class="{ active: paymentRail === 'bank' }" @click="paymentRail = 'bank'">Bank / PesaLink</button>
            <button type="button" :class="{ active: paymentRail === 'paypal' }" @click="paymentRail = 'paypal'">PayPal</button>
          </div>
          <label v-if="paymentRail === 'mpesa'" for="paymentPhone">Your M-Pesa number</label><input v-if="paymentRail === 'mpesa'" id="paymentPhone" v-model="paymentPhone" type="tel" placeholder="+254 700 000 000">
          <label v-if="paymentRail === 'bank'" for="bankReference">Sample bank transfer reference</label><input v-if="paymentRail === 'bank'" id="bankReference" v-model="bankReference" placeholder="e.g. BANK-4582"><p v-if="paymentRail === 'bank'" class="helper-copy">Sample transfer only. A real checkout would show the business’s verified Equity, KCB, Co-op, or NCBA details.</p>
          <label v-if="paymentRail === 'paypal'" for="paymentEmail">Your PayPal email</label><input v-if="paymentRail === 'paypal'" id="paymentEmail" v-model="paymentEmail" type="email" placeholder="buyer@example.com">
          <button class="button" type="button" @click="runCheckout">Simulate customer paying now</button>
          <div v-if="paymentResult" class="workflow-result" role="status" aria-live="polite"><strong>{{ paymentResult }}</strong><p>{{ checkoutCustomerExperience }} This demo did not move money.</p><small v-if="checkoutReference">RECEIPT REF · {{ checkoutReference }}</small></div>
        </div>
      </section>

      <section v-else-if="activeId === 'assistant'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">03 / A HELPFUL FIRST REPLY</span><h3>Fast answers, with a way to reach a person.</h3><p>This small example uses prepared replies—not an AI model and not your customer data. Real assistants should be checked and able to hand off tricky questions.</p></div>
        <div class="demo-card assistant-card"><div class="chat-head"><span class="chat-avatar">JT</span><div><strong>Shop assistant</strong><small>Sample conversation</small></div><i></i></div><div class="chat-bubble">Hi! What can I help you with today?</div><div v-if="assistantReply" class="chat-bubble reply">{{ assistantReply }}</div>
          <div class="quick-questions"><button type="button" @click="question = 'Is Unit B4 available, and what is the rent?'; answerQuestion()">Home & rent</button><button type="button" @click="question = 'Can you deliver today to my area?'; answerQuestion()">Same-day delivery</button><button type="button" @click="question = 'Can I view on Saturday afternoon?'; answerQuestion()">Saturday viewing</button></div>
          <form class="chat-input-row" @submit.prevent="answerQuestion"><input v-model="question" aria-label="Ask the sample assistant" placeholder="Type a sample question"><button class="button button-small" type="submit">Ask</button></form>
          <small v-if="assistantReply" class="helper-copy">NEXT STEP SAVED · A person can take over if needed.</small>
        </div>
      </section>

      <section v-else-if="activeId === 'rent'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">04 / RENT PAYMENT MATCHING</span><h3>Make the end-of-month check clearer.</h3><p>Instead of scanning a long message list, property teams can connect payment records to a tenant and unit. This sample never connects to M-Pesa.</p></div>
        <div class="demo-card demo-form rent-card"><span class="demo-card-label">RENT PAYMENT · SAMPLE</span><label for="selectedTenant">Tenant and home</label><select id="selectedTenant" v-model="selectedTenant"><option v-for="tenant in tenants" :key="tenant.id" :value="tenant.id">{{ tenant.name }} · {{ tenant.unit }}</option></select><div class="rent-summary"><span>EXPECTED THIS MONTH</span><strong>{{ selectedTenantDetails.unit }}</strong><small>{{ selectedTenantDetails.name }} · {{ `KES ${selectedTenantDetails.rent.toLocaleString("en-KE")}` }} rent due</small></div><label for="rentSent">Rent received · KES</label><input id="rentSent" v-model="rentSent" type="number" min="1" step="1"><div class="rent-record"><span class="rent-symbol">↙</span><div><strong>Incoming payment</strong><small>Sample M-Pesa · Reference QXY71M</small></div><span class="status-tag" :class="{ paid: rentStatus === 'PAID IN FULL' }">{{ rentMatched ? rentStatus : "NOT MATCHED" }}</span></div><button class="button" type="button" :disabled="rentMatched" @click="matchRent">{{ rentMatched ? "Payment matched ✓" : "Record incoming M-Pesa rent payment" }}</button><div v-if="rentMatched" class="workflow-result" role="status" aria-live="polite"><strong>{{ rentStatus }}</strong><p>KES {{ Number(rentSent).toLocaleString("en-KE") }} credited to {{ selectedTenantDetails.unit }}. Balance remaining: KES {{ rentBalance.toLocaleString("en-KE") }}. <span v-if="rentExtra">Extra paid to review: KES {{ rentExtra.toLocaleString("en-KE") }}.</span></p><small>WHATSAPP RECEIPT PREVIEW · {{ selectedTenantDetails.name }} paid KES {{ Number(rentSent).toLocaleString("en-KE") }} for {{ selectedTenantDetails.unit }}. Balance: KES {{ rentBalance.toLocaleString("en-KE") }}.</small></div><p class="helper-copy">A real rent match needs verified payment records and careful handling of tenant information.</p></div>
      </section>

      <section v-else-if="activeId === 'order'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">05 / ORDER & TEAM HANDOFF</span><h3>Capture the request, then let a person take it from here.</h3><p>Price a familiar item or service clearly. If the customer needs a custom answer, prepare a WhatsApp draft for the team to review.</p></div>
        <div class="demo-card demo-form"><span class="demo-card-label">SAMPLE CUSTOMER ORDER</span><label for="orderName">Item or service</label><select id="orderName" v-model="orderName"><option v-for="item in orderItems" :key="item.name" :value="item.name">{{ item.name }} · KES {{ item.price.toLocaleString("en-KE") }}</option></select><label for="orderQuantity">Quantity</label><input id="orderQuantity" v-model.number="orderQuantity" type="number" min="1" max="99"><p class="helper-copy">Sample total: KES {{ orderTotal.toLocaleString("en-KE") }}</p><label for="orderPhone">Team line for the handoff</label><select id="orderPhone" v-model="orderPhone"><option value="254700357895">Safaricom · 0700 357 895</option><option value="254739409818">Airtel · 0739 409 818</option></select><button class="button" type="button" @click="prepareOrder">Capture order summary</button><p v-if="resultMessage" class="demo-result" role="status">{{ resultMessage }}</p><a v-if="orderPrepared" class="button button-secondary" :href="orderWhatsapp" target="_blank" rel="noopener noreferrer">Hand off to team in WhatsApp ↗</a><small class="helper-copy">WhatsApp opens with a draft for you to review. It does not send automatically.</small></div>
      </section>

      <section v-else-if="activeId === 'booking'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">06 / APPOINTMENT BOOKING</span><h3>Fewer back-and-forth messages.</h3><p>Let customers pick a time and see what happens next. This sample booking is only shown on this page.</p></div>
        <div class="demo-card demo-form booking-card"><span class="demo-card-label">CHOOSE AN OPEN TIME · TOMORROW</span><label for="bookingName">Your name</label><input id="bookingName" v-model="bookingName" placeholder="Name for this sample booking"><div class="slot-grid"><button v-for="slot in slots" :key="slot" type="button" :disabled="bookingConfirmed" :aria-pressed="selectedSlot === slot" :class="{ active: selectedSlot === slot }" @click="selectedSlot = slot">{{ slot }}</button></div><button class="button" type="button" :disabled="bookingConfirmed" @click="confirmBooking">Book & prepare reminder</button><button v-if="bookingConfirmed" class="button button-secondary" type="button" @click="moveToNextSlot">Move to next available time</button><p v-if="resultMessage" class="demo-result" role="status">{{ resultMessage }}</p><small v-if="bookingConfirmed" class="helper-copy">REMINDER PREPARED · A real reminder needs your calendar or messaging service.</small></div>
      </section>

      <section v-else-if="activeId === 'safety'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">07 / MESSAGE & LINK SAFETY</span><h3>Pause. Check. Then decide.</h3><p>This local awareness helper looks for a few common warning signs. It does not visit the link, inspect a website, or guarantee that a message is safe.</p><div class="privacy-chip">STAYS IN THIS PAGE · NO LINK IS OPENED</div></div>
        <div class="demo-card demo-form"><span class="demo-card-label">TRY A SAMPLE OR CHECK YOUR OWN TEXT</span><div class="quick-questions"><button type="button" @click="setSafetyPreset('high')">Test high-risk link</button><button type="button" @click="setSafetyPreset('suspicious')">Test suspicious offer</button><button type="button" @click="setSafetyPreset('safe')">Test safe message</button></div><label for="safetyUrl">Link to review <span class="optional">(optional)</span></label><input id="safetyUrl" v-model="safetyUrl" type="text" autocomplete="off" placeholder="https://example.com"><label for="safetyMessage">Message text to review <span class="optional">(optional)</span></label><textarea id="safetyMessage" v-model="safetyMessage" rows="4" placeholder="Paste a message without private information"></textarea><button class="button" type="button" @click="checkMessageSafety">Check safety now</button><p v-if="safetyNotice" class="demo-result" role="status">{{ safetyNotice }}</p><div v-if="safetyChecked" class="safety-output" role="status" aria-live="polite"><strong class="safety-verdict" :class="safetyVerdict.toLowerCase().replace(' ', '-')">{{ safetyVerdict }}</strong><ul v-if="safetyResult.length"><li v-for="finding in safetyResult" :key="finding">{{ finding }}</li></ul><p>{{ safetyAdvice }}</p></div></div>
      </section>

      <section v-else-if="activeId === 'follow-up'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">08 / CUSTOMER FOLLOW-UP</span><h3>A thoughtful reminder, at the right moment.</h3><p>When a new enquiry comes in, a quick welcome, one helpful check-in, and a team alert make it less likely the customer gets missed. Real messages need permission.</p><div class="demo-label-value"><span>CAMPAIGN</span><strong>New enquiry · 3 steps</strong></div></div>
        <div class="demo-card demo-form followup-card"><label for="prospectName">Prospect name</label><input id="prospectName" v-model="prospectName" maxlength="60" placeholder="e.g. Faith"><label for="prospectInterest">What are they interested in?</label><input id="prospectInterest" v-model="prospectInterest" maxlength="100" placeholder="e.g. a shop website"><div class="followup-step"><span>01</span><div><strong>Instant welcome</strong><small>0 mins · {{ followUpMessages[0] }}</small></div><span class="followup-status">READY</span></div><div class="followup-step"><span>02</span><div><strong>Gentle check-in</strong><small>+24 hours · {{ followUpMessages[1] }}</small></div><span class="followup-status">{{ followUpStarted ? "READY" : "PLANNED" }}</span></div><div class="followup-step"><span>03</span><div><strong>Let the team know</strong><small>Team alert · {{ followUpMessages[2] }}</small></div><span class="followup-status">{{ followUpStarted ? "READY" : "PLANNED" }}</span></div><button class="button" type="button" @click="followUpStarted = true">{{ followUpStarted ? "Timeline ready ✓" : "Run follow-up timeline" }}</button><p class="helper-copy">Preview only. No message is sent or scheduled. Always respect opt-outs.</p></div>
      </section>

      <section v-else-if="activeId === 'daily-summary'" class="demo-workspace">
        <div class="demo-side-copy"><span class="step-tag">09 / DAILY BUSINESS SUMMARY</span><h3>A calm view of the day, at 7:00 PM.</h3><p>Bring money received, open requests, stock or bookings to watch, and tomorrow’s next step into one short update.</p><label class="field-label" for="businessProfile">Choose a sample business</label><select id="businessProfile" v-model="businessProfile" @change="summaryReady = false"><option value="retail">Retail & Marketplace Shop</option><option value="property">Rental & Property Portfolio</option><option value="services">Service & Booking Studio</option></select></div>
        <div class="demo-card digest-card"><div class="digest-date"><span>7:00 PM · SAMPLE SUMMARY</span><strong>{{ activeBusinessProfile.label }}</strong></div><div v-if="summaryReady" class="workflow-timeline"><article><small>MONEY COLLECTED</small><strong>{{ activeBusinessProfile.money }}</strong></article><article><small>TO FOLLOW UP</small><p>{{ activeBusinessProfile.pending }}</p></article><article><small>KEEP AN EYE ON</small><p>{{ activeBusinessProfile.watch }}</p></article><article><small>TOMORROW</small><p>{{ activeBusinessProfile.next }}</p></article></div><button class="button" type="button" @click="summaryReady = true">Prepare 7:00 PM summary now</button><template v-if="summaryReady"><button class="button button-secondary" type="button" @click="copySummary">{{ summaryCopied ? "Summary copied ✓" : "Copy sample summary" }}</button><a class="text-link" :href="`https://wa.me/254700357895?text=${encodeURIComponent(summaryText)}`" target="_blank" rel="noopener noreferrer">Review summary in WhatsApp ↗</a></template><small class="helper-copy">All figures are sample data. Review the message before you choose to send it.</small></div>
      </section>
      <LabExtras v-else :key="activeId" :demo-id="activeId" @update-tech="updateExtensionTech" />

      <p v-if="resultMessage && !['whatsapp-auth','order','rent','booking'].includes(activeId)" class="lab-global-status" role="status">{{ resultMessage }}</p>
      <details class="tech-inspector">
        <summary>Show tech view · technical under-the-hood</summary>
        <p>We keep this preview local: it does not call payment, messaging, sign-in, or booking services.</p>
        <pre>{{ techView }}</pre>
      </details>
      <div class="lab-bottomline"><span>LOCAL INTERACTION ONLY</span><button class="text-link brief-clone-button" type="button" @click="addSimulationToBrief">Add this to my brief →</button></div>
    </div>
  </section>
</template>
