import { normalizeDomain } from "./email-dns.mjs";

export function publicWebsiteInput(value) {
  const input = String(value).trim();
  if (!input || input.length > 2048 || /[\u0000-\u0020\u007f\\]/.test(input)) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(input) ? input : "https://" + input);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port || url.search || !normalizeDomain(url.hostname)) return null;
    url.hostname = normalizeDomain(url.hostname);
    url.hash = "";
    return url.href;
  } catch { return null; }
}
export function domainInput(value) {
  const input = String(value).trim();
  if (/^https?:\/\//i.test(input)) {
    const url = publicWebsiteInput(input);
    return url ? normalizeDomain(new URL(url).hostname) : null;
  }
  return normalizeDomain(input);
}
export const dnsTypes = [
  {type:1, name:"A", meaning:"IPv4 address"},
  {type:28, name:"AAAA", meaning:"IPv6 address"},
  {type:5, name:"CNAME", meaning:"Alias"},
  {type:15, name:"MX", meaning:"Mail routing"},
  {type:2, name:"NS", meaning:"Nameservers"},
  {type:16, name:"TXT", meaning:"Text records"},
];
export const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
export function previewMetadata(title, description) {
  return "<title>" + escapeHtml(title) + "</title>\n<meta name=\"description\" content=\"" + escapeHtml(description) + "\">";
}
