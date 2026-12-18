type NoteTopic = {
  label: string;
  tone: "sky";
  ctaTitle: string;
  ctaDescription: string;
};

const topics = {
  web: { label: "Websites", tone: "sky", ctaTitle: "Need help with your website?", ctaDescription: "Tell me what needs improving." },
  data: { label: "Data", tone: "sky", ctaTitle: "Numbers not adding up?", ctaDescription: "Tell me which report or records need attention." },
  systems: { label: "Business tools", tone: "sky", ctaTitle: "Something slowing your team down?", ctaDescription: "Tell me what should happen and where it gets stuck." },
  search: { label: "Google Search", tone: "sky", ctaTitle: "Need help getting found?", ctaDescription: "Share your website and what you want to improve." },
  practice: { label: "Behind the build", tone: "sky", ctaTitle: "Have a project in mind?", ctaDescription: "Tell me a little about it." },
} satisfies Record<string, NoteTopic>;

const noteTopics: Record<string, keyof typeof topics> = {
  "small-business-website-cost-mississauga": "web",
  "website-maintenance-cost-canada": "web",
  "woocommerce-local-pickup-missing": "systems",
  "woocommerce-variation-out-of-stock": "systems",
  "wordpress-critical-error-editing-page": "web",
  "shopify-traffic-no-sales": "systems",
  "mobile-website-form-not-working": "web",
  "customer-portal-or-existing-software": "systems",
  "website-redesign-redirect-map": "search",
  "ga4-more-leads-than-enquiries": "data",
  "chatgpt-search-small-business-visibility": "search",
  "website-enquiries-impact-on-small-business-sales": "web",
  "chatgpt-for-small-business-owners": "systems",
  "small-business-missed-enquiries-and-follow-ups": "systems",
  "website-redesign-turn-visitors-into-customers": "web",
  "shopify-discount-code-not-working": "systems",
  "elementor-editor-not-loading": "web",
  "google-business-profile-suspended": "search",
  "gmail-rejecting-business-email-550-5-7-26": "systems",
  "lovable-custom-domain-not-working": "systems",
  "website-connection-not-private": "web",
  "website-dns-site-cant-be-reached": "web",
  "website-too-many-redirects": "web",
  "cloudflare-error-522-website-down": "web",
  "shopify-checkout-payment-not-working": "systems",
  "google-dangerous-site-warning": "web",
  "fix-existing-website-without-rebuild": "web",
  "fix-existing-lovable-app": "systems",
  "website-developer-stopped-responding": "web",
  "wordpress-critical-error-help": "web",
  "customers-cannot-log-into-web-app": "systems",
  "website-booking-no-available-times": "web",
  "a-fast-website-still-needs-a-clear-next-step": "web",
  "accessibility-is-part-of-the-build": "web",
  "apis-are-where-systems-start-talking": "systems",
  "building-data-tools-for-non-technical-teams": "data",
  "how-i-approach-production-problems": "systems",
  "when-a-website-becomes-a-system": "systems",
  "the-work-behind-clean-digital-experiences": "web",
  "what-a-forecast-needs-around-the-number": "data",
  "database-changes-need-a-delivery-plan": "data",
  "documentation-that-helps-the-next-person": "practice",
  "ai-changes-the-development-process-not-just-the-code": "practice",
  "software-is-becoming-agent-ready": "systems",
  "healthcare-does-not-have-a-data-shortage": "data",
  "ai-in-healthcare-needs-traceability": "data",
  "from-gw-basic-to-java": "practice",
  "designing-auditable-financial-corrections": "data",
  "google-business-profile-address-change-help": "search",
  "seo-and-aeo-start-with-clear-answers": "search",
  "how-to-choose-the-first-workflow-to-automate": "systems",
  "why-a-dashboard-total-can-be-wrong": "data",
  "how-to-measure-google-ai-search-visibility": "search",
  "wordpress-form-sent-but-no-email": "web",
  "woocommerce-payment-succeeded-order-pending": "systems",
  "why-google-shows-old-website-text": "search",
  "ai-crawlers-search-and-training": "search",
  "wordpress-slow-after-update": "web",
  "cdn-googlebot-crawl-problems": "search",
  "google-crawled-page-not-indexed": "search",
  "website-redesign-google-traffic-drop": "search",
  "google-business-profile-not-showing-maps": "search",
  "woocommerce-no-shipping-options": "systems",
  "woocommerce-payment-methods-missing": "systems",
  "spreadsheet-or-custom-web-app": "systems",
  "website-crm-sync-stopped": "systems",
  "wordpress-scheduled-task-missed": "web",
  "website-backup-restore-check": "web",
  "ai-chatbot-wrong-answers": "systems",
  "website-changes-not-showing": "web",
  "moving-website-keep-email-working": "web",
  "french-page-opens-in-english": "web",
  "google-product-price-mismatch": "search",
  "customer-data-access-after-login": "systems",
};

const noteCallsToAction: Record<string, Pick<NoteTopic, "ctaTitle" | "ctaDescription">> = {
  "small-business-website-cost-mississauga": { ctaTitle: "Planning a website in Mississauga?", ctaDescription: "Tell me what customers need to do and what content you already have." },
  "website-maintenance-cost-canada": { ctaTitle: "What should your monthly plan include?", ctaDescription: "Tell me what changes regularly and what you’d like someone to check." },
  "woocommerce-local-pickup-missing": { ctaTitle: "Missing a pickup option?", ctaDescription: "Which products should a customer be able to collect together?" },
  "woocommerce-variation-out-of-stock": { ctaTitle: "Which product is unavailable?", ctaDescription: "Share the product page and the size or colour that should be in stock." },
  "wordpress-critical-error-editing-page": { ctaTitle: "Stuck editing a WordPress page?", ctaDescription: "Tell me whether the error happens on opening, saving or previewing." },
  "shopify-traffic-no-sales": { ctaTitle: "Where do shoppers stop?", ctaDescription: "Share a product link and the step where you see the biggest drop." },
  "mobile-website-form-not-working": { ctaTitle: "Can customers finish the form on a phone?", ctaDescription: "Tell me which phone you tried and the last button that worked." },
  "customer-portal-or-existing-software": { ctaTitle: "Would a portal help?", ctaDescription: "Describe one request your team handles manually today." },
  "website-redesign-redirect-map": { ctaTitle: "Planning to change page addresses?", ctaDescription: "Share a few public links that need to keep working." },
  "ga4-more-leads-than-enquiries": { ctaTitle: "Do the enquiry counts disagree?", ctaDescription: "Share the counts and date range only. Leave personal details out." },
  "chatgpt-search-small-business-visibility": { ctaTitle: "Let’s make your business easier to find", ctaDescription: "Share your website and the services you offer. I can help you understand what could improve your visibility." },
  "website-enquiries-impact-on-small-business-sales": { ctaTitle: "Let’s look at how your website supports your sales", ctaDescription: "Tell me how customers usually contact you and what you would like your website to do better." },
  "chatgpt-for-small-business-owners": { ctaTitle: "Could AI make your workday a little easier?", ctaDescription: "Tell me which tasks take up your time. We can look for practical ways to simplify them." },
  "small-business-missed-enquiries-and-follow-ups": { ctaTitle: "Make it easier to keep up with your customers", ctaDescription: "Share how enquiries and bookings reach you today. We can find a way to make that process easier." },
  "website-redesign-turn-visitors-into-customers": { ctaTitle: "Let’s make your website work better for your business", ctaDescription: "Share your website and what you would like to improve. We can take it from there." },
  "shopify-discount-code-not-working": { ctaTitle: "Is your promotion not working?", ctaDescription: "Tell me which discount is affected and what customers see at checkout." },
  "elementor-editor-not-loading": { ctaTitle: "Having trouble editing your website?", ctaDescription: "Share the page and what you see when you try to edit it." },
  "google-business-profile-suspended": { ctaTitle: "Has Google restricted your business listing?", ctaDescription: "Tell me what the notification says and how your business is affected." },
  "gmail-rejecting-business-email-550-5-7-26": { ctaTitle: "Are your business emails being rejected?", ctaDescription: "Share the sending service and the error code, without including customer email contents." },
  "lovable-custom-domain-not-working": { ctaTitle: "Having trouble launching your Lovable app?", ctaDescription: "Tell me which address works and what happens when you open your custom domain." },
  "website-connection-not-private": { ctaTitle: "Seeing this error?", ctaDescription: "Tell me which website or app is affected and when the problem started." },
  "website-dns-site-cant-be-reached": { ctaTitle: "Seeing this error?", ctaDescription: "Tell me which website or app is affected and when the problem started." },
  "website-too-many-redirects": { ctaTitle: "Seeing this error?", ctaDescription: "Tell me which website or app is affected and when the problem started." },
  "cloudflare-error-522-website-down": { ctaTitle: "Seeing this error?", ctaDescription: "Tell me which website or app is affected and when the problem started." },
  "shopify-checkout-payment-not-working": { ctaTitle: "Seeing this error?", ctaDescription: "Tell me which website or app is affected and when the problem started." },
  "google-dangerous-site-warning": { ctaTitle: "Seeing this error?", ctaDescription: "Tell me which website or app is affected and when the problem started." },
  "fix-existing-website-without-rebuild": { ctaTitle: "Tell me what is broken", ctaDescription: "Share your website address and the one thing you wish worked better." },
  "fix-existing-lovable-app": { ctaTitle: "Tell me about your app", ctaDescription: "Share what you built, what still works and what is getting in the way." },
  "website-developer-stopped-responding": { ctaTitle: "Need someone to look at your existing website?", ctaDescription: "Tell me what you can access and which changes you have been unable to make." },
  "wordpress-critical-error-help": { ctaTitle: "Is your WordPress website down?", ctaDescription: "Share the website address, exact error and when it first appeared." },
  "customers-cannot-log-into-web-app": { ctaTitle: "Are your customers stuck at login?", ctaDescription: "Tell me which app they use and what they see after trying to sign in." },
  "website-booking-no-available-times": { ctaTitle: "Is your booking page losing appointments?", ctaDescription: "Share the booking page and an example time your customer should be able to choose." },
  "website-changes-not-showing": {
    ctaTitle: "Still seeing the old version of your website?",
    ctaDescription: "Share the page and the change you expected to see.",
  },
  "moving-website-keep-email-working": {
    ctaTitle: "Planning a website move?",
    ctaDescription: "Tell me where your website and email are hosted so I can help you plan the change.",
  },
  "french-page-opens-in-english": {
    ctaTitle: "Is a page opening in the wrong language?",
    ctaDescription: "Share the page and the language your visitors should see.",
  },
  "google-product-price-mismatch": {
    ctaTitle: "Does Google show the wrong product price?",
    ctaDescription: "Share the product page and the price shown in Google.",
  },
  "customer-data-access-after-login": {
    ctaTitle: "Want to review access to your app?",
    ctaDescription: "Tell me who uses it and what each person should be allowed to see.",
  },
  "google-crawled-page-not-indexed": {
    ctaTitle: "Is an important page missing from Google?",
    ctaDescription: "Share the page and the status you see in Search Console.",
  },
  "website-redesign-google-traffic-drop": {
    ctaTitle: "Did search traffic drop after your redesign?",
    ctaDescription: "Tell me what changed and which pages lost visitors.",
  },
  "google-business-profile-not-showing-maps": {
    ctaTitle: "Need help with your Google listing?",
    ctaDescription: "Share your profile link and what customers see when they search.",
  },
  "woocommerce-no-shipping-options": {
    ctaTitle: "Are shipping options missing at checkout?",
    ctaDescription: "Tell me which products and delivery areas are affected.",
  },
  "woocommerce-payment-methods-missing": {
    ctaTitle: "Can’t see the payment option you need?",
    ctaDescription: "Share the payment provider and the checkout behaviour you’re seeing.",
  },
  "spreadsheet-or-custom-web-app": {
    ctaTitle: "Wondering if your team needs a web app?",
    ctaDescription: "Tell me what your spreadsheet handles and where the work gets difficult.",
  },
  "website-crm-sync-stopped": {
    ctaTitle: "Have your tools stopped sharing updates?",
    ctaDescription: "Tell me which systems should connect and what information is missing.",
  },
  "wordpress-scheduled-task-missed": {
    ctaTitle: "Is a scheduled task running late?",
    ctaDescription: "Tell me what should run, when it was due and what happened.",
  },
  "website-backup-restore-check": {
    ctaTitle: "Not sure your backup would restore the site?",
    ctaDescription: "Tell me how your backups are stored and what your business needs to recover.",
  },
  "ai-chatbot-wrong-answers": {
    ctaTitle: "Need help improving your chatbot’s answers?",
    ctaDescription: "Share an example question and the information it should use, without customer details.",
  },
  "why-google-shows-old-website-text": {
    ctaTitle: "Want me to check what Google sees?",
    ctaDescription: "Share your page and the search result you’re seeing.",
  },
  "ai-crawlers-search-and-training": {
    ctaTitle: "Unsure which crawlers to allow?",
    ctaDescription: "Tell me what you want people to find and what you want to restrict.",
  },
  "wordpress-slow-after-update": {
    ctaTitle: "Did an update slow your site down?",
    ctaDescription: "Tell me what changed and which page or feature feels slow.",
  },
  "cdn-googlebot-crawl-problems": {
    ctaTitle: "Did a hosting change affect your search traffic?",
    ctaDescription: "Share the affected page and when the change happened.",
  },
  "how-to-measure-google-ai-search-visibility": {
    ctaTitle: "Need help with search visibility?",
    ctaDescription: "Share your website and what you want to understand.",
  },
  "wordpress-form-sent-but-no-email": {
    ctaTitle: "Missing enquiry emails?",
    ctaDescription: "Tell me which form you use and what happens.",
  },
  "woocommerce-payment-succeeded-order-pending": {
    ctaTitle: "Payment received, order stuck?",
    ctaDescription: "Tell me what the store and payment provider show.",
  },
};

export function getNotePresentation(slug: string): NoteTopic {
  return { ...topics[noteTopics[slug] ?? "practice"], ...noteCallsToAction[slug] };
}

export function readingMinutes(html: string) {
  const words = html.replace(/<[^>]*>/g, " ").trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}
