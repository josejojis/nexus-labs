<script setup>
import { computed, ref, watch } from "vue";

const props = defineProps({ demoId: { type: String, required: true } });
const emit = defineEmits(["update-tech"]);

const offers = [
  { id: "storefront", label: "Shop or service app", price: "KES 30,000–45,000" },
  { id: "operations", label: "Booking or operations portal", price: "KES 45,000–75,000" },
  { id: "founder", label: "First product with AI", price: "KES 80,000–150,000+" }
];
const selectedOffer = ref("storefront");
const buyerArea = ref("");
const startTimeline = ref("This week");
const quoteReady = ref(false);
const activeOffer = computed(() => offers.find(item => item.id === selectedOffer.value) || offers[0]);

const recoveryCustomer = ref("");
const recoveryOrder = ref("Market basket · KES 2,450");
const recoveryTiming = ref("2 Hours Later");
const recoveryState = ref("UNPAID CART / QUOTE");
const recoveryMessage = computed(() => {
  const greeting = recoveryCustomer.value.trim() ? `Hi ${recoveryCustomer.value.trim()},` : "Hi there,";
  if (recoveryState.value === "RECOVERED & PAID") return `${greeting} thank you — your payment is confirmed in this sample. We’ll keep you updated on the next step.`;
  return `${greeting} you left ${recoveryOrder.value} with us. If you still need it, you can pick up where you left off. No rush — reply if you have a question.`;
});

const reviewName = ref("");
const reorderCycle = ref("Every 30 Days");
const reviewStage = ref(0);
const reviewMessage = computed(() => {
  const greeting = reviewName.value.trim() ? `Hi ${reviewName.value.trim()},` : "Hi there,";
  if (reviewStage.value === 1) return `${greeting} we hope everything went well. Would you share an honest rating or review? Your feedback helps us improve.`;
  if (reviewStage.value === 2) return `${greeting} if someone you know could use this too, feel free to pass our details along. Thank you for supporting our business.`;
  if (reviewStage.value === 3) return `${greeting} based on your usual ${reorderCycle.value.toLowerCase()} restock, would you like us to help with another order? No pressure.`;
  return "Choose a step to preview a thoughtful follow-up message.";
});

const guideName = ref("");
const guideType = ref("Small business online safety checklist");
const nurtureStarted = ref(false);
const nurtureSteps = computed(() => [
  { day: "DAY 0 · RIGHT AWAY", title: "Your guide is ready", message: `Hi ${guideName.value.trim() || "there"}, here is your ${guideType.value.toLowerCase()}. We hope it gives you a useful place to start.` },
  { day: "DAY 2 · A PRACTICAL TIP", title: "One small thing to try", message: "Pick one idea from the guide and try it this week. Small changes are easier to keep." },
  { day: "DAY 4 · YOUR NEXT STEP", title: "Would a short conversation help?", message: "If you would like a hand applying this to your business, you can book a no-pressure chat or visit." }
]);

const quietPeriod = ref("60 Days");
const winBackSegment = ref("Shop customers");
const winBackReady = ref(false);
const winBackMessage = computed(() => {
  const offersBySegment = {
    "Shop customers": "We have some fresh arrivals you might like.",
    "Past tenants": "We have new homes and helpful rental updates to share.",
    "Service clients": "We have a few new appointment times if you need a hand."
  };
  return `Hello! It has been about ${quietPeriod.value.toLowerCase()} since your last visit. ${offersBySegment[winBackSegment.value]} No pressure — reply if you would like to hear more.`;
});

const eventTitle = ref("");
const eventLocation = ref("");
const rsvpCount = ref(12);
const eventSequenceReady = ref(false);
const eventNotice = ref("");

const deliveryOrder = ref("JT-2048");
const deliveryTown = ref("");
const deliveryStage = ref("Packed");
const deliveryNotice = ref("");
const deliveryMessages = {
  Packed: "Your order is packed and getting ready to leave us.",
  "On the Way": "Your order is on the way. We’ll let you know when it arrives.",
  Delivered: "Your order has been delivered. Please let us know if you need anything."
};

const projectTotal = ref(50000);
const depositPercent = ref("50%");
const depositAmount = computed(() => Math.round((Number(projectTotal.value) || 0) * Number.parseInt(depositPercent.value, 10) / 100));
const remainingBalance = computed(() => Math.max(0, (Number(projectTotal.value) || 0) - depositAmount.value));
const scheduleReady = ref(false);
const scheduleNotice = ref("");

const stockItem = ref("Maize flour · 2 kg");
const stockUnits = ref(12);
const dailySales = ref(4);
const stockAlertReady = ref(false);
const stockNotice = ref("");
const daysLeft = computed(() => {
  const pace = Number(dailySales.value);
  return pace > 0 ? Math.max(0, Number(stockUnits.value) || 0) / pace : null;
});

const issueCategory = ref("Plumbing / Water");
const issueUrgency = ref("Normal");
const ticketNumber = ref("");
const ticketStatus = ref("");
const ticketIssue = ref("");
const ticketPriority = ref("");
const ticketStatuses = ["Reported", "Assigned", "Resolved"];
const nextTicketAction = computed(() => {
  if (!ticketStatus.value) return "Log repair request";
  if (ticketStatus.value === "Reported") return "Assign to a team member";
  if (ticketStatus.value === "Assigned") return "Mark the repair resolved";
  return "Repair marked resolved ✓";
});
const workflowStage = computed(() => {
  const stages = {
    "ad-qualifier": quoteReady.value ? "quote-previewed" : "waiting-for-ad-enquiry",
    "cart-recovery": recoveryState.value.toLowerCase().replace(/ \/ /g, "-").replace(/ /g, "-"),
    "review-loop": reviewStage.value ? `message-${reviewStage.value}-previewed` : "choose-follow-up",
    "lead-magnet": nurtureStarted.value ? "three-step-guide-previewed" : "waiting-for-guide",
    "win-back": winBackReady.value ? "welcome-back-message-previewed" : "choosing-customer-group",
    "event-reminders": eventSequenceReady.value ? "reminder-sequence-previewed" : "waiting-for-event-details",
    "delivery-status": deliveryNotice.value ? "customer-update-previewed" : `stage-${deliveryStage.value.toLowerCase().replace(/ /g, "-")}`,
    "deposit-split": scheduleReady.value ? "payment-split-calculated" : "waiting-for-project-value",
    "restock-alert": stockAlertReady.value ? "restock-estimate-ready" : "waiting-for-stock-count",
    "maintenance-ticket": ticketStatus.value ? `ticket-${ticketStatus.value.toLowerCase()}` : "waiting-for-repair-request"
  };
  return stages[props.demoId] || "ready";
});

watch(workflowStage, stage => emit("update-tech", { stage }), { immediate: true });

function previewRecovery() {
  recoveryState.value = "REMINDER SENT";
}

function markRecovered() {
  recoveryState.value = "RECOVERED & PAID";
}

function previewDeliveryUpdate() {
  deliveryNotice.value = `Order ${deliveryOrder.value.trim() || "JT-2048"} · ${deliveryMessages[deliveryStage.value]}${deliveryTown.value.trim() ? ` Delivery area: ${deliveryTown.value.trim()}.` : ""}`;
}

function simulateEventReminders() {
  const count = Number(rsvpCount.value);
  if (!Number.isInteger(count) || count < 0 || count > 9999) {
    eventNotice.value = "Enter a whole number of guests from 0 to 9,999.";
    eventSequenceReady.value = false;
    return;
  }
  eventNotice.value = "";
  eventSequenceReady.value = true;
}

function calculatePaymentSchedule() {
  if (!Number.isFinite(Number(projectTotal.value)) || Number(projectTotal.value) <= 0) {
    scheduleNotice.value = "Enter a project total greater than zero.";
    scheduleReady.value = false;
    return;
  }
  scheduleNotice.value = "";
  scheduleReady.value = true;
}

function generateStockAlert() {
  const units = Number(stockUnits.value);
  const pace = Number(dailySales.value);
  if (!Number.isFinite(units) || units < 0 || !Number.isFinite(pace) || pace <= 0) {
    stockNotice.value = "Enter stock at zero or more and a daily sales pace greater than zero.";
    stockAlertReady.value = false;
    return;
  }
  stockNotice.value = "";
  stockAlertReady.value = true;
}

function advanceTicket() {
  if (!ticketStatus.value) {
    ticketNumber.value = `JT-${String(Date.now()).slice(-6)}`;
    ticketIssue.value = issueCategory.value;
    ticketPriority.value = issueUrgency.value;
    ticketStatus.value = "Reported";
  } else if (ticketStatus.value === "Reported") {
    ticketStatus.value = "Assigned";
  } else if (ticketStatus.value === "Assigned") {
    ticketStatus.value = "Resolved";
  }
}

function formatKes(value) {
  return `KES ${Math.round(Number(value) || 0).toLocaleString("en-KE")}`;
}
</script>

<template>
  <section v-if="props.demoId === 'ad-qualifier'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">10 / AD TO HELPFUL FIRST REPLY</span><h3>Turn a curious click into a clear next step.</h3><p>Someone taps your social ad and opens WhatsApp. A few simple answers help the business reply with a useful guide price — without making the customer wait.</p><div class="privacy-chip">SAMPLE CHAT · NOTHING IS SENT</div></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">WHAT DID THEY COME TO ASK ABOUT?</span>
      <label for="adOffer">Ad or service</label><select id="adOffer" v-model="selectedOffer"><option v-for="offer in offers" :key="offer.id" :value="offer.id">{{ offer.label }}</option></select>
      <label for="buyerArea">Their town or area</label><input id="buyerArea" v-model="buyerArea" maxlength="80" placeholder="e.g. Nakuru">
      <label for="startTimeline">When are they hoping to start?</label><select id="startTimeline" v-model="startTimeline"><option>This week</option><option>Next 2–3 weeks</option><option>Just comparing prices</option></select>
      <button class="button" type="button" @click="quoteReady = true">Simulate ad click & instant quote</button>
      <div v-if="quoteReady" class="workflow-result chat-preview" role="status" aria-live="polite"><span class="chat-bubble">Hi! I came from your ad about {{ activeOffer.label.toLowerCase() }}. I’m in {{ buyerArea.trim() || "my area" }} and I’m hoping to start {{ startTimeline.toLowerCase() }}.</span><span class="chat-bubble reply">Thanks for reaching out! A {{ activeOffer.label.toLowerCase() }} usually starts around {{ activeOffer.price }}. We can ask a couple more questions and suggest the right fit. Would you like to talk it through?</span></div>
    </div>
  </section>

  <section v-else-if="props.demoId === 'cart-recovery'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">11 / A GENTLE NUDGE</span><h3>Give an unfinished order a helpful second chance.</h3><p>A friendly reminder can bring a shopper back without making them feel chased. If they pay, the order can be marked as recovered.</p><div class="privacy-chip">SAMPLE ORDER · NO PAYMENT CHECK</div></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">CART OR QUOTE THAT NEEDS A FOLLOW-UP</span>
      <label for="recoveryCustomer">Customer name <span class="optional">Optional</span></label><input id="recoveryCustomer" v-model="recoveryCustomer" maxlength="60" placeholder="e.g. Amina">
      <label for="recoveryOrder">Left-behind order or quote</label><select id="recoveryOrder" v-model="recoveryOrder"><option>Market basket · KES 2,450</option><option>Website refresh quote · KES 18,000</option><option>Saturday consultation · KES 3,500</option></select>
      <label for="recoveryTiming">When should the reminder appear?</label><select id="recoveryTiming" v-model="recoveryTiming"><option>2 Hours Later</option><option>24 Hours Later</option></select>
      <div class="workflow-status" :class="{ 'is-success': recoveryState === 'RECOVERED & PAID' }">{{ recoveryState }}</div>
      <button class="button" type="button" @click="previewRecovery">Preview reminder</button>
      <button class="button button-secondary" type="button" :disabled="recoveryState === 'RECOVERED & PAID'" @click="markRecovered">Customer completed payment</button>
      <div class="workflow-result" role="status" aria-live="polite"><small>{{ recoveryTiming.toUpperCase() }}</small><p>{{ recoveryMessage }}</p></div>
    </div>
  </section>

  <section v-else-if="props.demoId === 'review-loop'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">12 / KEEP A GOOD EXPERIENCE GOING</span><h3>Ask for honest feedback. Make it easy to return.</h3><p>After a smooth order, thank the customer, invite an honest review, and follow up when they may need another order. No rewards are offered for positive reviews.</p></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">A SAMPLE POST-PURCHASE FOLLOW-UP</span>
      <label for="reviewName">Customer name <span class="optional">Optional</span></label><input id="reviewName" v-model="reviewName" maxlength="60" placeholder="e.g. Brian">
      <label for="reorderCycle">Usual restock timing</label><select id="reorderCycle" v-model="reorderCycle"><option>Every 14 Days</option><option>Every 30 Days</option><option>Every 60 Days</option></select>
      <div class="workflow-stage-buttons" role="group" aria-label="Choose a follow-up message">
        <button type="button" :aria-pressed="reviewStage === 1" @click="reviewStage = 1">1. Ask for a review</button><button type="button" :aria-pressed="reviewStage === 2" @click="reviewStage = 2">2. Invite a referral</button><button type="button" :aria-pressed="reviewStage === 3" @click="reviewStage = 3">3. Suggest a reorder</button>
      </div>
      <div class="workflow-result" role="status" aria-live="polite"><small>{{ reviewStage ? `STEP 0${reviewStage}` : "CHOOSE A STEP" }}</small><p>{{ reviewMessage }}</p></div>
    </div>
  </section>

  <section v-else-if="props.demoId === 'lead-magnet'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">13 / SHARE SOMETHING USEFUL FIRST</span><h3>Help a prospect learn before they are ready to buy.</h3><p>A free guide starts the conversation. A couple of practical tips follow, then a low-pressure invitation to book a call or visit.</p><div class="privacy-chip">THREE SAMPLE STEPS · NOT SCHEDULED</div></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">GUIDE TO A FRIENDLY FOLLOW-UP</span>
      <label for="guideName">Prospect name <span class="optional">Optional</span></label><input id="guideName" v-model="guideName" maxlength="60" placeholder="e.g. Wanjiku">
      <label for="guideType">Free guide or checklist</label><select id="guideType" v-model="guideType"><option>Small business online safety checklist</option><option>First-time home viewing guide</option><option>Simple social media planning sheet</option><option>Getting started with online bookings</option></select>
      <button class="button" type="button" @click="nurtureStarted = true">{{ nurtureStarted ? "Guide flow ready ✓" : "Start guide → tips → booking flow" }}</button>
      <div v-if="nurtureStarted" class="workflow-timeline" aria-live="polite"><article v-for="step in nurtureSteps" :key="step.day"><small>{{ step.day }}</small><strong>{{ step.title }}</strong><p>{{ step.message }}</p></article></div>
    </div>
  </section>

  <section v-else-if="props.demoId === 'win-back'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">14 / WELCOME A PAST CUSTOMER BACK</span><h3>A warm hello beats a hard sell.</h3><p>Reach out after a quiet spell with a useful update for that customer group. Keep it personal, relevant, and easy to ignore.</p></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">CHOOSE WHO AND WHEN</span>
      <label for="quietPeriod">Time since their last visit</label><select id="quietPeriod" v-model="quietPeriod"><option>30 Days</option><option>60 Days</option><option>90 Days</option></select>
      <label for="winBackSegment">Customer group</label><select id="winBackSegment" v-model="winBackSegment"><option>Shop customers</option><option>Past tenants</option><option>Service clients</option></select>
      <button class="button" type="button" @click="winBackReady = true">Preview welcome-back note</button>
      <div v-if="winBackReady" class="workflow-result" role="status" aria-live="polite"><small>WARM, NO-PRESSURE MESSAGE</small><p>{{ winBackMessage }}</p></div>
    </div>
  </section>

  <section v-else-if="props.demoId === 'event-reminders'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">15 / HELP PEOPLE SHOW UP</span><h3>Keep event details and reminders together.</h3><p>Guests get a confirmation, a reminder the day before, and a final heads-up an hour before the event.</p><div class="privacy-chip">SAMPLE REMINDER PLAN · NOT SENT</div></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">OPEN DAY, VIEWING OR WORKSHOP</span>
      <label for="eventTitle">What is the event?</label><input id="eventTitle" v-model="eventTitle" maxlength="100" placeholder="e.g. Saturday plot viewing">
      <label for="eventLocation">Where should people meet?</label><input id="eventLocation" v-model="eventLocation" maxlength="100" placeholder="e.g. Nyahururu town centre">
      <label for="rsvpCount">People who have RSVP'd</label><input id="rsvpCount" v-model.number="rsvpCount" type="number" min="0" max="9999">
      <button class="button" type="button" @click="simulateEventReminders">Simulate reminder rollout</button><p v-if="eventNotice" class="demo-result" role="status">{{ eventNotice }}</p>
      <div v-if="eventSequenceReady" class="workflow-timeline" aria-live="polite"><article><small>RIGHT AWAY · {{ rsvpCount }} GUESTS</small><strong>{{ eventTitle.trim() || "Your event" }} is confirmed</strong><p>We look forward to seeing you at {{ eventLocation.trim() || "the shared meeting point" }}. We’ll send the details again before you go.</p></article><article><small>24 HOURS BEFORE</small><strong>A friendly reminder</strong><p>Your event is tomorrow. Check the meeting place and let us know if your plans change.</p></article><article><small>1 HOUR BEFORE</small><strong>Time to head over</strong><p>We’re looking forward to seeing you soon. Safe travels!</p></article></div>
    </div>
  </section>

  <section v-else-if="props.demoId === 'delivery-status'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">16 / KEEP THE CUSTOMER IN THE LOOP</span><h3>Make delivery progress easy to follow.</h3><p>Customers can see when an order is packed, on its way, and delivered — so they do not have to keep calling for updates.</p></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">SAMPLE DELIVERY</span>
      <label for="deliveryOrder">Order number</label><input id="deliveryOrder" v-model="deliveryOrder" maxlength="32">
      <label for="deliveryTown">Town or estate <span class="optional">Optional</span></label><input id="deliveryTown" v-model="deliveryTown" maxlength="80" placeholder="e.g. Ruiru">
      <label for="deliveryStage">Where is the order now?</label><select id="deliveryStage" v-model="deliveryStage" @change="deliveryNotice = ''"><option>Packed</option><option>On the Way</option><option>Delivered</option></select>
      <div class="delivery-track" aria-label="Delivery progress"><span v-for="(stage, index) in ['Packed','On the Way','Delivered']" :key="stage" :class="{ reached: ['Packed','On the Way','Delivered'].indexOf(deliveryStage) >= index }">{{ stage }}</span></div>
      <button class="button" type="button" @click="previewDeliveryUpdate">Preview customer update</button>
      <p v-if="deliveryNotice" class="workflow-result" role="status" aria-live="polite">{{ deliveryNotice }}</p>
    </div>
  </section>

  <section v-else-if="props.demoId === 'deposit-split'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">17 / AGREE ON THE PAYMENT PLAN</span><h3>Make the first payment and remaining balance clear.</h3><p>For a larger job or custom order, agree on a deposit to reserve the time or materials. The balance is due when the agreed work is complete.</p><div class="privacy-chip">CALCULATION ONLY · NO PAYMENT TAKEN</div></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">PLAN A SAMPLE PROJECT PAYMENT</span>
      <label for="projectTotal">Total project or order price · KES</label><input id="projectTotal" v-model.number="projectTotal" type="number" min="1" step="100">
      <label for="depositPercent">Deposit to get started</label><select id="depositPercent" v-model="depositPercent"><option>30%</option><option>50%</option><option>70%</option></select>
      <button class="button" type="button" @click="calculatePaymentSchedule">Calculate & preview schedule</button><p v-if="scheduleNotice" class="demo-result" role="status">{{ scheduleNotice }}</p>
      <div v-if="scheduleReady" class="workflow-result split-result" role="status" aria-live="polite"><div><small>TO BEGIN</small><strong>{{ formatKes(depositAmount) }}</strong></div><div><small>WHEN WORK IS COMPLETE</small><strong>{{ formatKes(remainingBalance) }}</strong></div><p>Agree on what is included and when each amount is due before work starts.</p></div>
    </div>
  </section>

  <section v-else-if="props.demoId === 'restock-alert'" class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">18 / RESTOCK BEFORE THE SHELF IS EMPTY</span><h3>Spot a fast-moving item before it runs out.</h3><p>Use today's stock and an average daily sales pace to estimate how soon a reorder may be needed. It is a planning guide, not a guarantee.</p></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">SAMPLE SHELF CHECK</span>
      <label for="stockItem">Item to check</label><select id="stockItem" v-model="stockItem"><option>Maize flour · 2 kg</option><option>Cooking oil · 1 litre</option><option>Water · 500 ml</option><option>Custom item</option></select>
      <label for="stockUnits">Units left on the shelf</label><input id="stockUnits" v-model.number="stockUnits" type="number" min="0" step="1">
      <label for="dailySales">About how many sell each day?</label><input id="dailySales" v-model.number="dailySales" type="number" min="0.1" step="0.1">
      <button class="button" type="button" @click="generateStockAlert">Generate restock alert</button><p v-if="stockNotice" class="demo-result" role="status">{{ stockNotice }}</p>
      <div v-if="stockAlertReady" class="workflow-result" role="status" aria-live="polite"><small>{{ daysLeft !== null && daysLeft < 5 ? "RESTOCK SOON" : "STOCK CHECK" }}</small><p><strong>{{ stockItem }}</strong> has about {{ Number.isFinite(daysLeft) ? daysLeft.toFixed(1) : "—" }} days of stock left at the current pace. {{ daysLeft !== null && daysLeft < 5 ? "Consider ordering soon to avoid running out." : "There is time to review your next order." }}</p><p class="supplier-note">Supplier note: “Hello, please let me know when {{ stockItem }} will be available again. We may need to restock soon.”</p></div>
    </div>
  </section>

  <section v-else class="demo-workspace">
    <div class="demo-side-copy"><span class="step-tag">19 / LOG A REPAIR AND FOLLOW ITS PROGRESS</span><h3>Know who is handling the issue and what happens next.</h3><p>A tenant or team member can report a problem in a few steps, get a reference number, and follow the repair until it is resolved.</p><div class="privacy-chip">SAMPLE TICKET · NO ONE IS CONTACTED</div></div>
    <div class="demo-card demo-form">
      <span class="demo-card-label">NEW MAINTENANCE REQUEST</span>
      <label for="issueCategory">What needs attention?</label><select id="issueCategory" v-model="issueCategory" :disabled="!!ticketStatus"><option>Plumbing / Water</option><option>Electrical / Power</option><option>Equipment / Wi-Fi</option></select>
      <label for="issueUrgency">How urgent is it?</label><select id="issueUrgency" v-model="issueUrgency" :disabled="!!ticketStatus"><option>Normal</option><option>Urgent</option></select>
      <button class="button" type="button" :disabled="ticketStatus === 'Resolved'" @click="advanceTicket">{{ nextTicketAction }}</button>
      <div v-if="ticketStatus" class="ticket-panel" role="status" aria-live="polite"><div class="ticket-heading"><span>{{ ticketNumber }}</span><strong :class="{ 'urgent-ticket': ticketPriority === 'Urgent' }">{{ ticketPriority.toUpperCase() }}</strong></div><p>{{ ticketIssue }} repair request</p><div class="delivery-track"><span v-for="status in ticketStatuses" :key="status" :class="{ reached: ticketStatuses.indexOf(ticketStatus) >= ticketStatuses.indexOf(status) }">{{ status }}</span></div><small>{{ ticketStatus === "Resolved" ? "The sample repair is marked fixed. The person who reported it can confirm the result." : "This sample ticket stays on this page and does not alert a real repair team." }}</small></div>
    </div>
  </section>
</template>
