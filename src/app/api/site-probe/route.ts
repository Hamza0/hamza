import { createHash } from "node:crypto";
import { parsePublicUrl, runSiteProbe } from "@/lib/site-probe.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 20;
const ORIGIN = "https://www.hamzashakeel.ca";
const reply = (status: number, payload: object) => Response.json(payload, { status, headers: { "Cache-Control": "no-store" } });

// Best-effort instance-local admission control in addition to single-use
// Turnstile. Not a distributed rate limit; no persistent visitor records.
const budgets = new Map<string, { count: number; until: number }>();
let active = 0;
function admit(request: Request) {
  const now = Date.now();
  for (const [key, v] of budgets) if (v.until <= now) budgets.delete(key);
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown";
  const key = createHash("sha256").update(ip).digest("hex");
  const old = budgets.get(key);
  if (active >= 4 || (old && old.count >= 5) || (!old && budgets.size >= 512)) return false;
  budgets.set(key, { count: (old?.count ?? 0) + 1, until: old?.until ?? now + 60000 });
  return true;
}

async function readSmallJson(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw Error("body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  let expired = false;
  const timer = setTimeout(() => { expired = true; void reader.cancel().catch(() => {}); }, 2000);
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 5000) { await reader.cancel(); throw Error("size"); }
      chunks.push(value);
    }
    if (expired) throw Error("timeout");
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } finally { clearTimeout(timer); reader.releaseLock(); }
}

export async function POST(request: Request) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return reply(503, { error: "Live checks are not configured." });
  if (request.headers.get("origin") !== ORIGIN || request.headers.get("sec-fetch-site") === "cross-site") return reply(403, { error: "Open the checker on the main website." });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415, { error: "Invalid request." });
  if (!admit(request)) return reply(429, { error: "Too many checks. Try again in a minute." });
  active++;
  try {
    let body: unknown;
    try { body = await readSmallJson(request); } catch { return reply(400, { error: "Invalid request." }); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return reply(400, { error: "Invalid request." });
    const { kind, url, token } = body as Record<string, unknown>;
    if (typeof kind !== "string" || !["ssl", "redirect", "seo"].includes(kind) || typeof url !== "string" || !parsePublicUrl(url) || parsePublicUrl(url)?.search || typeof token !== "string" || !token || token.length > 2048) return reply(400, { error: "Enter a public website address without a query string or login details." });
    const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret, response: token }), signal: AbortSignal.timeout(3500), cache: "no-store",
    });
    if (!check.ok) return reply(503, { error: "Verification is temporarily unavailable." });
    const v = await check.json() as { success?: boolean; action?: string; hostname?: string; challenge_ts?: string };
    const age = Date.now() - Date.parse(v.challenge_ts ?? "");
    if (!v.success || v.action !== "portfolio_site_probe" || v.hostname !== "www.hamzashakeel.ca" || !Number.isFinite(age) || age < -30000 || age > 300000) return reply(403, { error: "Please complete verification again." });
    const report = await runSiteProbe(kind, url, AbortSignal.timeout(10000));
    return reply(200, { report });
  } catch {
    return reply(503, { error: "The check could not be completed. Try again later." });
  } finally { active--; }
}
