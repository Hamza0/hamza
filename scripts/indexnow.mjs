// Run separately from the Next build. Only a verified live production sitemap can supply URLs.
import { readFile, rename, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const host = "www.hamzashakeel.ca";
const origin = "https://" + host;
const key = "fe87991163e4c2e4faf2ecfff779e215";
const keyLocation = origin + "/" + key + ".txt";
const stateFile = ".indexnow.json";
const publicPath = /^\/(?:blog|privacy|google-business-profile-help|tools|(?:blog|tools|projects|services)\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

export function snapshot(xml) {
  const pages = {};
  for (const [, item] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const url = item.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const date = item.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (!url || new URL(url).origin !== origin || !date || !Number.isFinite(Date.parse(date))) throw Error("Invalid production sitemap entry");
    const path = new URL(url).pathname;
    if (!publicPath.test(path) || (url !== origin && url !== origin + path) || pages[path]) throw Error("Invalid or duplicate production path");
    pages[path] = date;
  }
  if (!pages["/"] || !pages["/blog"] || !xml.includes("</urlset>") || Object.keys(pages).length !== xml.split("<loc>").length - 1) throw Error("Incomplete sitemap");
  return pages;
}

export function changes(before, after) {
  const paths = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...paths].filter(path => publicPath.test(path) && before[path] !== after[path]);
}

async function request(url, options = {}) {
  const result = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(18000), ...options });
  if (result.status === 429) throw Error("Rate limited. Retry later. Retry-After: " + (result.headers.get("retry-after") || "unspecified"));
  return result;
}

async function save(state) {
  await writeFile(stateFile + ".tmp", JSON.stringify(state, null, 2));
  await rename(stateFile + ".tmp", stateFile);
}

async function run(mode, revision) {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") throw Error("Preview disabled");
  const response = await request(origin + "/sitemap.xml");
  if (response.status !== 200) throw Error("Sitemap HTTP " + response.status);
  const after = snapshot(await response.text());
  if (mode === "--baseline") {
    await writeFile(stateFile, JSON.stringify(after, null, 2), { flag: "wx" });
    return console.log("Baseline only", Object.keys(after).length);
  }
  if (!revision || !/^[0-9a-f]{40}$/.test(revision) || response.headers.get("x-sitemap-revision") !== revision) throw Error("Revision is not live on the canonical host");
  const before = JSON.parse(await readFile(stateFile, "utf8"));
  const paths = changes(before, after);
  if (!paths.length) return console.log("No changed URLs");
  const check = await request(keyLocation);
  if (check.status !== 200 || (await check.text()).trim() !== key) throw Error("Public key check failed");
  const urlList = [];
  for (const path of paths) {
    const url = origin + path;
    const live = await request(url);
    if (after[path]) {
      const html = await live.text();
      if (live.status !== 200 || new URL(html.match(/rel="canonical" href="([^"]+)"/)?.[1] || "about:blank").href !== url ||
        /noindex/i.test(live.headers.get("x-robots-tag") || "") || /name="robots" content="[^"]*noindex/i.test(html)) throw Error("Page not ready " + path);
    } else if (![301, 308, 404, 410].includes(live.status)) {
      throw Error("Removal not confirmed " + path);
    }
    urlList.push(url);
  }
  console.log("Verified changes", urlList.length, urlList);
  if (mode !== "--submit") return;
  const result = await request("https://api.indexnow.org/indexnow", {
    method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation, urlList }),
  });
  console.log("IndexNow HTTP", result.status, (await result.text()).slice(0, 300));
  if (![200, 202].includes(result.status)) throw Error("Submission failed. Prior state retained.");
  await save(after);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv[2], process.argv[3]).catch(error => { console.error(error.message); process.exitCode = 1; });
}
