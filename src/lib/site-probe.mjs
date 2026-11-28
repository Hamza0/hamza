import http from "node:http";
import https from "node:https";
import tls from "node:tls";
import { Resolver } from "node:dns/promises";
import { isIP } from "node:net";
import { normalizeDomain } from "./email-dns.mjs";

// Only explicit public DNS hostnames, HTTP(S), and standard ports.
// Never resolve with an OS search suffix, follow credentials, or fetch a supplied IP.
export function parsePublicUrl(input) {
  if (typeof input !== "string" || !input.trim() || input.length > 2048 || /[\u0000-\u0020\u007f\\]/.test(input.trim())) return null;
  try {
    const raw = input.trim();
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : "https://" + raw);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port || isIP(url.hostname) || !normalizeDomain(url.hostname) || url.href.length > 2048) return null;
    url.hostname = normalizeDomain(url.hostname);
    url.hash = "";
    return url;
  } catch { return null; }
}

export function publicIPv4(ip) {
  if (isIP(ip) !== 4) return false;
  const [a,b,c] = ip.split(".").map(Number);
  return !(a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)) || (b === 88 && c === 99))) ||
    (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
    (a === 203 && b === 0 && c === 113) || ip === "168.63.129.16");
}

async function resolvePublic(host, signal) {
  if (signal.aborted) throw Error("timeout");
  const resolver = new Resolver({ timeout: 1500, tries: 1 });
  const abort = () => resolver.cancel();
  signal.addEventListener("abort", abort, { once: true });
  try {
    // A trailing dot prevents suffix search. IPv6-only destinations are
    // deliberately unsupported; no unvalidated IPv6 fallback is permitted.
    const addresses = await resolver.resolve4(host.replace(/\.$/, "") + ".");
    if (signal.aborted) throw Error("timeout");
    if (!addresses.length || addresses.length > 64 || addresses.some(ip => !publicIPv4(ip))) throw Error("not-public");
    return addresses[0];
  } finally { signal.removeEventListener("abort", abort); }
}

export const displayUrl = url => url.origin + url.pathname + (url.search ? "?[query omitted]" : "");
const redirectStatuses = new Set([301,302,303,307,308]);
const MAX_HTML = 256 * 1024;
const clean = (v, limit = 350) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit);

async function fetchPublic(url, signal, readHtml = false) {
  const ip = await resolvePublic(url.hostname, signal);
  const secure = url.protocol === "https:";
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (value) => { if (!settled) { settled = true; resolve(value); } };
    const fail = () => { if (!settled) { settled = true; reject(Error("connection")); } };
    // Pin the connection to the exact validated IPv4 address. Host and SNI
    // still use the original name; TLS authentication remains enabled.
    const req = (secure ? https : http).request({
      protocol: url.protocol, hostname: ip, port: secure ? 443 : 80,
      path: url.pathname + url.search, method: "GET", agent: false,
      ...(secure ? { servername: url.hostname, rejectUnauthorized: true, checkServerIdentity: (_name, cert) => tls.checkServerIdentity(url.hostname, cert) } : {}),
      signal, maxHeaderSize: 16384,
      headers: { Host: url.host, "User-Agent": "HamzaWebsiteDiagnostics/1.0", Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1", "Accept-Encoding": "identity", Connection: "close" },
    }, res => {
      const status = res.statusCode ?? 0;
      const location = typeof res.headers.location === "string" ? res.headers.location : "";
      const robots = clean(res.headers["x-robots-tag"]);
      const contentType = String(res.headers["content-type"] ?? "").toLowerCase();
      const compressed = String(res.headers["content-encoding"] ?? "identity").toLowerCase() !== "identity";
      const output = { status, location, robots, contentType: clean(contentType, 150), html: "", truncated: false };
      res.on("error", fail);
      if (!readHtml || redirectStatuses.has(status) || status < 200 || status >= 300 || !/^(text\/html|application\/xhtml\+xml)(?:;|$)/.test(contentType) || compressed) {
        finish(output);
        res.destroy();
        return;
      }
      const chunks = [];
      let size = 0;
      res.on("data", chunk => {
        if (settled) return;
        const remaining = MAX_HTML - size;
        if (chunk.length > remaining) {
          if (remaining > 0) chunks.push(chunk.subarray(0, remaining));
          finish({ ...output, html: Buffer.concat(chunks).toString("utf8"), truncated: true });
          res.destroy();
          return;
        }
        chunks.push(chunk);
        size += chunk.length;
      });
      res.on("end", () => finish({ ...output, html: Buffer.concat(chunks).toString("utf8") }));
      res.on("aborted", fail);
    });
    req.on("error", fail);
    req.setTimeout(3500, () => req.destroy(Error("timeout")));
    req.end();
  });
}

export async function traceRedirects(start, signal, readHtml = false, probe = fetchPublic) {
  let url = parsePublicUrl(start);
  if (!url) throw Error("invalid-url");
  const steps = [], seen = new Set();
  let last = null;
  // At most six requests, including the terminal response.
  for (let i=0; i<6; i++) {
    if (signal.aborted) return { steps, outcome: "timeout", last };
    if (seen.has(url.href)) return { steps, outcome: "loop", last };
    seen.add(url.href);
    try { last = await probe(url, signal, readHtml); }
    catch { return { steps, outcome: "unavailable", last: null }; }
    steps.push({ url: displayUrl(url), status: last.status });
    if (!redirectStatuses.has(last.status)) return { steps, outcome: "complete", last };
    if (!last.location) return { steps, outcome: "missing-location", last: null };
    try { url = parsePublicUrl(new URL(last.location, url).href); }
    catch { url = null; }
    if (!url) return { steps, outcome: "blocked-target", last: null };
  }
  return { steps, outcome: "limit", last: null };
}

async function certificate(host, signal) {
  const ip = await resolvePublic(host, signal);
  return new Promise((resolve, reject) => {
    let settled = false;
    const fail = () => { if (!settled) { settled = true; reject(Error("certificate")); } };
    const socket = tls.connect({ host: ip, port: 443, servername: host, rejectUnauthorized: false, minVersion: "TLSv1.2" });
    const abort = () => socket.destroy(Error("timeout"));
    signal.addEventListener("abort", abort, { once: true });
    socket.once("close", () => { signal.removeEventListener("abort", abort); fail(); });
    socket.once("error", fail);
    socket.setTimeout(3500, abort);
    if (signal.aborted) abort();
    socket.once("secureConnect", () => {
      try {
        const cert = socket.getPeerCertificate();
        if (!cert?.valid_to || !cert?.valid_from) throw Error("no certificate");
        const from = Date.parse(cert.valid_from), to = Date.parse(cert.valid_to);
        if (!Number.isFinite(from) || !Number.isFinite(to)) throw Error("certificate dates");
        const hostnameMatches = !tls.checkServerIdentity(host, cert);
        const current = Date.now();
        settled = true;
        resolve({
          subject: clean(cert.subject?.CN, 180),
          issuer: clean(cert.issuer?.O || cert.issuer?.CN, 180),
          validFrom: new Date(from).toISOString(),
          validTo: new Date(to).toISOString(),
          daysRemaining: Math.floor((to-current)/86400000),
          dateValid: current >= from && current < to,
          hostnameMatches,
          trusted: socket.authorized,
          protocol: socket.getProtocol() || "",
        });
      } catch { fail(); }
      finally { socket.destroy(); }
    });
  });
}

// Bounded HTML tokenizer for a static metadata snapshot. Skip comments and
// raw-text elements; never run JavaScript or load resources from the markup.
const decode = value => clean(value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (full, token) => {
  const lower = token.toLowerCase();
  if (lower[0] === "#") {
    const n = lower[1] === "x" ? parseInt(lower.slice(2), 16) : Number(lower.slice(1));
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : full;
  }
  return ({amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "})[lower] ?? full;
}), 500);

function attributes(text) {
  const result = Object.create(null);
  const re = /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g;
  for (const m of text.matchAll(re)) {
    const key = m[1].toLowerCase();
    if (!(key in result)) result[key] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return result;
}

export function extractSeo(html) {
  const text = html.slice(0, MAX_HTML);
  const lower = text.toLowerCase();
  const found = { title: "", description: "", canonical: "", robots: "", h1Count: 0, viewport: "", lang: "" };
  let cursor = 0;
  while (cursor < text.length) {
    const start = text.indexOf("<", cursor);
    if (start < 0) break;
    if (text.startsWith("<!--", start)) {
      const end = text.indexOf("-->", start + 4);
      if (end < 0) break;
      cursor = end + 3; continue;
    }
    // Find the closing > outside quotes.
    let end = start + 1, quote = "";
    for (; end < text.length; end++) {
      const ch = text[end];
      if (quote) { if (ch === quote) quote = ""; }
      else if (ch === '"' || ch === "'") quote = ch;
      else if (ch === ">") break;
    }
    if (end >= text.length) break;
    cursor = end + 1;
    const tag = /^([a-z][a-z0-9:-]*)(?=\s|\/|$)/i.exec(text.slice(start+1,end));
    if (!tag) continue;
    const name = tag[1].toLowerCase();
    if (["script","style","textarea","title","noscript","template","iframe","xmp"].includes(name)) {
      const stop = lower.indexOf("</"+name, cursor);
      if (stop < 0) break;
      if (name === "title" && !found.title) found.title = decode(text.slice(cursor,stop));
      const close = text.indexOf(">", stop);
      if (close < 0) break;
      cursor = close+1; continue;
    }
    if (name === "h1") found.h1Count++;
    if (name === "html" || name === "meta" || name === "link") {
      const a = attributes(text.slice(start+1+tag[0].length,end));
      if (name === "html" && !found.lang) found.lang = decode(a.lang || "");
      if (name === "meta") {
        const key = String(a.name ?? "").toLowerCase();
        if (["description","robots","viewport"].includes(key) && !found[key]) found[key] = decode(a.content || "");
        if (key === "googlebot" && a.content) found.robots = clean([found.robots, "googlebot: "+decode(a.content)].filter(Boolean).join("; "));
      }
      if (name === "link" && !found.canonical && String(a.rel ?? "").toLowerCase().split(/\s+/).includes("canonical")) found.canonical = decode(a.href || "");
    }
  }
  return found;
}

export async function runSiteProbe(kind, input, signal) {
  const url = parsePublicUrl(input);
  if (!url || url.search) throw Error("invalid-url");
  if (kind === "ssl") {
    try { return { kind, target: url.hostname, certificate: await certificate(url.hostname, signal) }; }
    catch { return { kind, target: url.hostname, outcome: "unavailable" }; }
  }
  if (!["redirect","seo"].includes(kind)) throw Error("invalid-kind");
  const { steps, outcome, last } = await traceRedirects(url.href, signal, kind === "seo");
  const report = { kind, target: displayUrl(url), steps, outcome };
  if (kind === "seo" && outcome === "complete" && last?.html) {
    report.metadata = extractSeo(last.html);
    report.truncated = last.truncated;
    report.robotsHeader = last.robots;
  }
  return report;
}
