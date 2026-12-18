export const GA_ID = "G-1BKHGCCN3E";
const origin = "https://www.hamzashakeel.ca";
// Editorial labels only. Never derive dimensions from form values or query strings.
const noteGroups: Record<string, readonly [string, string] | undefined> = {
  "fix-existing-lovable-app": ["app_repair", "ai_support"],
  "lovable-custom-domain-not-working": ["app_domain", "ai_support"],
  "shopify-checkout-payment-not-working": ["store_payments", "shopify"],
  "shopify-discount-code-not-working": ["store_discounts", "shopify"],
  "wordpress-critical-error-help": ["site_outage", "wordpress"],
  "wordpress-form-sent-but-no-email": ["form_delivery", "wordpress"],
  "small-business-website-cost-mississauga": ["website_quotes", "design"],
  "website-maintenance-cost-canada": ["maintenance_cost", "maintenance"],
  "woocommerce-local-pickup-missing": ["store_pickup", "woocommerce"],
  "woocommerce-variation-out-of-stock": ["store_inventory", "woocommerce"],
  "wordpress-critical-error-editing-page": ["wordpress_editing", "wordpress"],
  "shopify-traffic-no-sales": ["store_sales", "shopify"],
  "mobile-website-form-not-working": ["mobile_forms", "repair"],
  "customer-portal-or-existing-software": ["customer_portals", "web_apps"],
  "website-redesign-redirect-map": ["redesign", "design"],
  "ga4-more-leads-than-enquiries": ["lead_tracking", "maintenance"],
  "freelance-web-developer-or-agency": ["hiring", "design"],
  "switch-wordpress-developers": ["developer_handover", "maintenance"],
  "finish-ai-app-cost": ["app_budget", "ai_support"],
  "business-email-not-receiving": ["business_email", "repair"],
  "shopify-local-delivery-missing": ["local_delivery", "shopify"],
  "wordpress-stuck-in-maintenance-mode": ["site_outage", "wordpress"],
  "online-booking-deposits-reminders": ["online_booking", "web_apps"],
  "developer-take-over-replit-app": ["app_handover", "ai_support"],
  "website-disappeared-from-google": ["google_visibility", "maintenance"],
  "lovable-website-not-on-google": ["lovable_search", "ai_support"],
};
const serviceGroups: Record<string, string | undefined> = {
  "/services/vibe-coding-support": "ai_support",
  "/services/website-design-mississauga": "design",
  "/services/website-maintenance": "maintenance",
  "/services/woocommerce-development-mississauga": "woocommerce",
  "/services/wordpress-development-toronto-mississauga": "wordpress",
  "/services/website-repair-toronto": "repair",
  "/services/existing-web-application-development-support": "web_apps",
  "/google-business-profile-help": "business_profile",
};
const locations = ["section", "dock", "lanyard", "business_profile", "inline", "article", "hero", "service_list", "project"] as const;
const categories = ["job", "project", "collaboration", "business_profile"] as const;
const events = [
  "page_view", "note_engaged", "service_view", "project_view", "contact_click", "service_cta_click",
  "note_to_contact_click", "note_to_service_click", "cta_click", "contact_submit_error",
  "generate_lead", "email_click", "phone_click", "social_click", "external_project_click",
] as const;
export type ContactCategory = typeof categories[number];
export type ContactTrigger = typeof locations[number];
type AnalyticsEvent = typeof events[number];
type Details = { location?: ContactTrigger; category?: ContactCategory; destination?: string };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    portfolioAnalytics?: { enabled: boolean; ready: boolean; paths: string[]; previous?: string; current?: string };
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

// Pass only known public sources. Never forward a referring path, query or arbitrary subdomain.
const sources = new Set([
  "google.com", "google.ca", "bing.com", "duckduckgo.com", "search.yahoo.com", "ca.search.yahoo.com",
  "chatgpt.com", "chat.openai.com", "perplexity.ai", "claude.ai", "gemini.google.com",
  "copilot.microsoft.com", "linkedin.com", "lnkd.in", "github.com", "codedsquare.com",
  "facebook.com", "instagram.com", "reddit.com", "t.co", "youtube.com",
]);
export function referral(raw: string) {
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "");
    return /^https?:$/.test(url.protocol) && sources.has(host) ? "https://" + host + "/" : "";
  } catch { return ""; }
}

export function pageType(path: string) {
  if (path.startsWith("/blog/")) return "note";
  if (path.startsWith("/services/") || path === "/google-business-profile-help") return "service";
  if (path.startsWith("/projects/")) return "project";
  if (path.startsWith("/tools/")) return "tool";
  return path === "/" ? "home" : path.slice(1);
}

const serviceLabels: Record<string, string> = {
  design: "Website design", wordpress: "WordPress services", repair: "Website repair",
  ai_support: "AI-built website support", maintenance: "Website maintenance",
  woocommerce: "WooCommerce services", web_apps: "Custom software", business_profile: "Business Profile help",
};

export function contentGroup(path: string) {
  switch (pageType(path)) {
    case "home": return "Homepage";
    case "project": return "Portfolio projects";
    case "service": return serviceLabels[serviceGroups[path] || ""] || "Service pages";
    case "note": {
      const slug = path.slice(6);
      if (noteGroups[slug]) return "Customer notes";
      return /^(?:website-|wordpress-|shopify-|woocommerce-|google-|fix-|elementor-|small-business-|customers-|cloudflare-|gmail-|chatgpt-|moving-website-)/.test(slug)
        ? "Customer notes" : "Technical notes";
    }
    case "blog": return "Notes listing";
    case "tool": case "tools": return "Tools";
    default: return "Other";
  }
}

export function trackEvent(event: AnalyticsEvent, details: Details = {}) {
  const state = window.portfolioAnalytics;
  const path = window.location.pathname;
  if (!events.includes(event) || !state?.enabled || !state.ready || window[`ga-disable-${GA_ID}`] ||
      window.location.origin !== origin || !state.paths.includes(path)) return;
  const type = pageType(path);
  const params: Record<string, string> = { page_type: type };
  // Credit a note for the immediate in-app handoff only. No cookies or cross-visit joins.
  const fromNote = type === "service" && state.previous?.startsWith(origin + "/blog/")
    ? state.previous.slice(origin.length) : "";
  const article = type === "note" ? path : fromNote;
  if (article && state.paths.includes(article)) {
    params.article_slug = article.slice(6);
    const group = noteGroups[params.article_slug];
    if (group) [params.content_topic, params.service_category] = group;
  }
  if (type === "project") params.project_name = path.split("/").pop()!;
  const dest = details.destination;
  const service = dest && state.paths.includes(dest) && pageType(dest) === "service" ? dest : type === "service" ? path : "";
  if (service) {
    params.service_name = service.split("/").pop()!;
    const category = serviceGroups[service];
    if (category && !params.service_category) params.service_category = category;
  }
  params.content_group = contentGroup(path);
  if (details.location && locations.includes(details.location)) params.cta_location = details.location;
  if (details.category && categories.includes(details.category)) params.enquiry_category = details.category;
  if (event === "phone_click") params.contact_method = "phone";
  else if (event === "email_click") params.contact_method = "email";
  else if (event === "social_click" && (dest === "linkedin" || dest === "github")) params.destination_type = dest;
  else if (["generate_lead", "contact_submit_error", "contact_click", "service_cta_click", "note_to_contact_click"].includes(event)) params.contact_method = "form";
  try {
    window.gtag?.("event", event, {
      ...params, send_to: GA_ID, page_location: origin + path, page_title: path === "/" ? "Home" : path,
      page_referrer: state.previous || "",
    });
  } catch { /* Analytics must never change the outcome of an enquiry. */ }
}

export function recordPage(path: string, referrer: string) {
  const state = window.portfolioAnalytics;
  if (!state?.enabled || !state.ready || state.current === path || window.location.pathname !== path) return;
  state.previous = state.current ? origin + state.current : referral(referrer);
  state.current = state.paths.includes(path) ? path : undefined;
  if (!state.current) return;
  trackEvent("page_view");
  if (pageType(path) === "service") trackEvent("service_view");
  if (pageType(path) === "project") trackEvent("project_view");
}

export function contactEvent() {
  const type = pageType(window.location.pathname);
  return type === "note" ? "note_to_contact_click" : type === "service" ? "service_cta_click" : "contact_click";
}
