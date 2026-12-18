export const GA_ID = "G-1BKHGCCN3E";
const origin = "https://www.hamzashakeel.ca";
const locations = ["section", "dock", "lanyard", "business_profile", "inline", "article", "hero", "service_list", "project"] as const;
const categories = ["job", "project", "collaboration", "business_profile"] as const;
const events = [
  "page_view", "service_view", "project_view", "contact_click", "service_cta_click",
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

export function trackEvent(event: AnalyticsEvent, details: Details = {}) {
  const state = window.portfolioAnalytics;
  const path = window.location.pathname;
  if (!events.includes(event) || !state?.enabled || !state.ready || window[`ga-disable-${GA_ID}`] ||
      window.location.origin !== origin || !state.paths.includes(path)) return;
  const type = pageType(path);
  const params: Record<string, string> = { page_type: type };
  if (type === "note") params.article_slug = path.slice(6);
  if (type === "project") params.project_name = path.split("/").pop()!;
  const dest = details.destination;
  const service = dest && state.paths.includes(dest) && pageType(dest) === "service" ? dest : type === "service" ? path : "";
  if (service) params.service_name = service.split("/").pop()!;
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
