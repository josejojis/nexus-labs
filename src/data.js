export const projects = [
  {
    id: "olkalou",
    number: "01",
    name: "Ol Kalou Marketplace",
    kind: "Commerce · PWA",
    status: "Shipped system",
    summary: "A local online market where shops and farmers can offer goods and customers can order from their phones.",
    url: "https://olkalou-marketplace.onrender.com/",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=80",
    fallback: "linear-gradient(135deg,#203f35,#0b1711)",
    problem: "Local sellers needed a simple way to reach nearby buyers and group orders for farm produce.",
    built: "An online market for multiple sellers, with M-Pesa checkout and shared produce orders.",
    impact: "Customers can find local goods and pay from their phones; sellers get one place to show what is available.",
    stack: [["Works on phones", "An app-like website customers can open or install"], ["Many sellers", "Separate shops in one local market"], ["M-Pesa", "Customer payments and confirmation"], ["Shared orders", "Tools for grouping farm produce orders"]]
  },
  {
    id: "nyumbahub",
    number: "02",
    name: "NyumbaHub Kenya",
    kind: "Property · Automation",
    status: "Live platform",
    summary: "A rental management tool for landlords and tenants, from moving in to keeping track of rent.",
    url: "https://nyumbahub-omega.vercel.app/",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1400&q=80",
    fallback: "linear-gradient(135deg,#253a3a,#101718)",
    problem: "Landlords were keeping tenant details and incoming rent payments in separate places.",
    built: "A rental website for welcoming tenants, managing homes, and matching M-Pesa payments to rent.",
    impact: "Landlords can see who lives where and which rent payments have arrived without piecing it together by hand.",
    stack: [["For tenants", "A simple way to get started"], ["For landlords", "One view of homes and residents"], ["M-Pesa", "Rent payments matched to the right account"], ["Records", "Rental details kept together"]]
  },
  {
    id: "makazi",
    number: "03",
    name: "Makazi Property & Management Portal",
    kind: "Property · Portal",
    status: "Live demo",
    summary: "A property website for finding homes and a separate workspace for landlords to manage them.",
    url: "https://makazi-demo.vercel.app/manage",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80",
    fallback: "linear-gradient(135deg,#354038,#141b17)",
    problem: "Home seekers and landlords needed an easier way to find listings and keep property details current.",
    built: "A property listings website with landlord tools and rent collection reminders.",
    impact: "People can browse homes while landlords manage listings and rent in one place.",
    stack: [["Home seekers", "Browse property listings on any device"], ["Landlords", "Manage listings and property details"], ["Rent", "Keep payment follow-ups together"], ["Access", "A private area for property managers"]]
  },
  {
    id: "sauti2027",
    number: "04",
    name: "Nyandarua Sauti 2027",
    kind: "Civic tech · Analytics",
    status: "Public platform",
    summary: "A phone-friendly local information site for meeting candidates and seeing community poll results.",
    url: "https://nyandarua-sauti-2027.vercel.app/#results",
    image: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1400&q=80",
    fallback: "linear-gradient(135deg,#343b31,#131912)",
    problem: "Residents needed one easy place to learn about candidates and see what their neighbours were saying.",
    built: "A mobile-friendly site with candidate profiles and up-to-date public poll results.",
    impact: "Local civic information is easier to find and follow from a phone.",
    stack: [["On a phone", "A website that adjusts to small screens"], ["Candidates", "Profiles and useful background"], ["Community views", "Poll results in easy-to-read charts"], ["Updates", "New results shown as they come in"]]
  },
  {
    id: "nexusfx",
    number: "05",
    name: "Nexus FX Execution & Risk Engine",
    kind: "Fintech · Private build",
    status: "Simulated preview",
    summary: "A private trading dashboard that follows automated orders and checks that trading limits are respected.",
    url: "",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1400&q=80",
    fallback: "linear-gradient(135deg,#293b35,#101613)",
    problem: "Automated trading needs clear checks and a useful screen to see what the software is doing.",
    built: "A private MetaTrader 5 trading connection with risk limits and a live monitoring screen.",
    impact: "Operators can follow order activity and spot when a safety limit needs attention.",
    stack: [["Trading connection", "Works with the MetaTrader 5 trading platform"], ["Safety limits", "Checks trade size before an order"], ["Activity view", "Shows what the system is doing"], ["Operator screen", "One place to monitor the private build"]]
  }
];

export const capabilities = [
  {
    id: "apps",
    number: "01",
    title: "Apps & mobile-friendly websites",
    short: "Useful tools that work well on a phone, tablet, or computer.",
    details: ["Online shops and service apps", "Installable websites (PWAs)", "M-Pesa payment connections", "Customer and staff sign-in"]
  },
  {
    id: "ai",
    number: "02",
    title: "Helpful AI & automation",
    short: "Let software handle repeat questions and everyday admin.",
    details: ["Custom AI helpers for your team", "Answers from your own information", "Customer support and booking flows", "Connect tools that do not talk to each other"]
  },
  {
    id: "growth",
    number: "03",
    title: "Marketing & steady growth",
    short: "Make it easier for the right people to find and choose you.",
    details: ["Clear landing pages and enquiry forms", "Search visibility for local customers", "Simple social campaign planning", "Understand which channels bring customers"]
  },
  {
    id: "security",
    number: "04",
    title: "Online safety & secure systems",
    short: "Reduce the chance of account, payment, and customer-data problems.",
    details: ["Review sign-in and access settings", "Protect APIs and customer information", "Cloudflare access and secure connections", "Backups and staff safety guidance"]
  }
];

export const packages = [
  { id: "storefront", name: "M-Pesa Storefront / Service PWA", price: "KES 30,000–45,000", time: "5–7 days", detail: "A clean mobile shop or service app with a customer enquiry or payment flow.", services: ["App Build"], timeline: "5–7 days", budget: "KES 30,000–45,000" },
  { id: "operations", name: "Automation, Rent & Operations Portal", price: "KES 45,000–75,000", time: "7–10 days", detail: "A practical portal to manage bookings, properties, customer requests, or everyday admin.", services: ["App Build", "AI Consultation"], timeline: "7–10 days", budget: "KES 45,000–75,000" },
  { id: "founder", name: "Full Founder MVP + AI / Security Suite", price: "KES 80,000–150,000+", time: "10–14 days", detail: "A first complete product with the key screens, core workflows, and a thoughtful safety review.", services: ["App Build", "AI Consultation", "Cybersecurity"], timeline: "10–14 days", budget: "KES 80,000–150,000+" },
  { id: "retainer", name: "AI, Growth Marketing & Security Retainer", price: "KES 15,000 / month", time: "Ongoing", detail: "Steady monthly help with improvements, marketing experiments, automation, and online safety.", services: ["AI Consultation", "Marketing", "Cybersecurity"], timeline: "Ongoing", budget: "KES 15,000 / month" }
];

export const serviceOptions = ["App Build", "AI Consultation", "Marketing", "Cybersecurity"];

export const safetyChecks = [
  { id: "mfa", label: "Team accounts use a second sign-in check" },
  { id: "https", label: "Customer pages and payment links use HTTPS" },
  { id: "payments", label: "Someone checks payment confirmations safely" },
  { id: "backup", label: "Important records have a recent backup" },
  { id: "roles", label: "Each teammate only sees what they need" },
  { id: "training", label: "Staff know how to report a suspicious message" }
];

export const simulations = [
  { id: "whatsapp-auth", number: "01", name: "One-tap WhatsApp sign-in", description: "See how a short sign-in code can help a customer get back into their account.", label: "Identity · WhatsApp", services: ["App Build"], techDetails: "A local one-time-code preview with a fixed demo code. No WhatsApp provider, account, or identity service is connected." },
  { id: "checkout", number: "02", name: "Everyday customer checkout", description: "Let customers choose a familiar way to pay, then show what a clear receipt could look like.", label: "Payments · Multi-rail", services: ["App Build"], techDetails: "Validates sample payment details and creates a local receipt reference. No payment provider or bank is contacted." },
  { id: "assistant", number: "03", name: "Digital assistant at work", description: "Preview a quick answer to a common customer question, with a clear next step.", label: "AI · Customer care", services: ["AI Consultation"], techDetails: "Uses prepared sample replies selected by simple keyword rules. No AI model or customer record is accessed." },
  { id: "rent", number: "04", name: "Rent & M-Pesa matching", description: "Match a sample rent payment to a home and see what the tenant would owe.", label: "Property · Reconciliation", services: ["App Build", "AI Consultation"], techDetails: "Calculates a sample rent balance in the browser. No M-Pesa transaction, statement, or tenant account is accessed." },
  { id: "order", number: "05", name: "Customer support & order taker", description: "Price a sample order or prepare a message for your team to review.", label: "Commerce · WhatsApp", services: ["App Build"], techDetails: "Calculates an example order total and can prepare a WhatsApp draft. Nothing is sent automatically." },
  { id: "booking", number: "06", name: "Appointment & queue manager", description: "Choose an open time and preview a friendly booking reminder.", label: "Bookings · Scheduling", services: ["App Build"], techDetails: "Holds a sample time in page state only. No calendar, queue, or reminder service is connected." },
  { id: "safety", number: "07", name: "Scam, phishing & link safety", description: "Check a sample message for common warning signs without opening its link.", label: "Safety · Awareness", services: ["Cybersecurity"], techDetails: "Checks pasted text and link patterns locally. It does not open, fetch, or guarantee the safety of a website." },
  { id: "follow-up", number: "08", name: "Lead-to-sale follow-up", description: "See a gentle welcome, check-in, and team reminder for a new enquiry.", label: "Growth · Follow-up", services: ["Marketing"], techDetails: "Builds a sample follow-up timeline in the browser. No marketing message is scheduled or sent." },
  { id: "daily-summary", number: "09", name: "7:00 PM business pulse", description: "Bring a sample day's money, open tasks, and tomorrow's priorities into one calm update.", label: "Operations · Daily digest", services: ["App Build", "AI Consultation"], techDetails: "Displays made-up example figures based on the selected business profile. No live business data is read or shared." },
  { id: "ad-qualifier", number: "10", name: "Click-to-WhatsApp ad & quote", description: "Preview the friendly questions and tailored guide price a new ad enquiry could receive.", label: "Marketing · Enquiry", services: ["Marketing", "App Build"], techDetails: "Builds a sample quote from the selected offer and customer answers. No ad platform or WhatsApp account is connected." },
  { id: "cart-recovery", number: "11", name: "Unpaid cart & quote recovery", description: "Preview a polite reminder for someone who left before paying or accepting a quote.", label: "Commerce · Follow-up", services: ["Marketing", "App Build"], techDetails: "Changes a local example order between unpaid, reminder sent, and recovered states. No payment status is checked." },
  { id: "review-loop", number: "12", name: "Reviews, referrals & repeat orders", description: "See how a thank-you can invite honest feedback, a referral, or a timely reorder.", label: "Growth · Repeat customers", services: ["Marketing"], techDetails: "Shows one sample message at a time. No review, referral, or marketing message is posted or sent." },
  { id: "lead-magnet", number: "13", name: "Free guide to booked visit", description: "Give a prospect something useful, share a few tips, then offer a no-pressure next step.", label: "Growth · Lead nurture", services: ["Marketing", "App Build"], techDetails: "Creates a sample day-by-day nurture sequence. It does not collect contact details or schedule messages." },
  { id: "win-back", number: "14", name: "Welcome back campaign", description: "Preview a warm, relevant note for customers who have not visited in a while.", label: "Growth · Customer care", services: ["Marketing"], techDetails: "Creates a sample message based on the selected quiet period and customer group. No customer list is accessed." },
  { id: "event-reminders", number: "15", name: "Event & viewing reminders", description: "See the confirmation and reminders people could receive before an open day or appointment.", label: "Bookings · Reminders", services: ["App Build", "Marketing"], techDetails: "Previews a three-step event reminder sequence from the supplied details. No map, RSVP list, or messaging service is contacted." },
  { id: "delivery-status", number: "16", name: "Delivery & handover updates", description: "Show a customer whether their order is packed, on the way, or delivered.", label: "Commerce · Dispatch", services: ["App Build"], techDetails: "Updates an example delivery stage in local page state. No rider, GPS, or customer notification is connected." },
  { id: "deposit-split", number: "17", name: "Deposit & balance planner", description: "Work out a clear deposit and remaining balance before a project or order begins.", label: "Payments · Planning", services: ["App Build"], techDetails: "Calculates a sample deposit split in the browser. It does not collect or schedule any payment." },
  { id: "restock-alert", number: "18", name: "Low-stock & restock alert", description: "Estimate how long stock may last and prepare a clear note for your supplier.", label: "Retail · Stock planning", services: ["App Build"], techDetails: "Estimates days of stock from the entered quantity and sales pace. It does not connect to a stock system or supplier." },
  { id: "maintenance-ticket", number: "19", name: "Maintenance & repair tracker", description: "Log a repair issue, give it a ticket number, and follow it through to resolution.", label: "Property · Service desk", services: ["App Build"], techDetails: "Creates a temporary sample ticket and moves it through three local statuses. No contractor or tenant is contacted." }
];

export const sampleTeam = [
  { id: "sample-owner", name: "Sample workspace owner", email: "owner@example.invalid", role: "owner", email_verified: false, phone_verified: false },
  { id: "sample-editor", name: "Sample portfolio editor", email: "editor@example.invalid", role: "editor", email_verified: false, phone_verified: false },
  { id: "sample-viewer", name: "Sample reviewer", email: "reviewer@example.invalid", role: "viewer", email_verified: false, phone_verified: false }
];
