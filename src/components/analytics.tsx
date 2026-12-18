"use client";

import { GA_ID, contactEvent, pageType, recordPage, referral, trackEvent } from "@/lib/analytics";
import Link from "next/link";
import Script from "next/script";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function Analytics({ production, paths }: { production: boolean; paths: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [eligible, setEligible] = useState(false);
  const [ready, setReady] = useState(false);
  const pathsKey = paths.join("\n");

  useEffect(() => {
    const live = production && window.location.origin === "https://www.hamzashakeel.ca";
    setEligible(live);
    const initialized = window.portfolioAnalytics?.ready ?? false;
    window.portfolioAnalytics = { ...window.portfolioAnalytics, enabled: live, ready: initialized, paths: pathsKey.split("\n") };
    setReady(initialized);
    // Retire the former preference without storing a new analytics choice.
    try { localStorage.removeItem("hamza-analytics-v1"); } catch { /* Storage may be unavailable. */ }
    const click = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (!target) return;
      const url = new URL(target.href, window.location.href);
      const type = pageType(window.location.pathname);
      if (url.protocol === "tel:") trackEvent("phone_click", { location: "dock" });
      else if (url.protocol === "mailto:") trackEvent("email_click");
      else if (url.origin === window.location.origin) {
        // Native fragment navigation drops Next's history state. Keep Markdown
        // jumps in the router so Back restores the article after a client transition.
        const markdownClick = type === "note" && target.closest(".note-prose, .note-lead") && !target.target &&
          !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0;
        if (markdownClick && url.hash && url.pathname === window.location.pathname) {
          event.preventDefault();
          router.push(url.pathname + url.search + url.hash);
        }
        if (url.hash === "#get-help" && url.pathname === window.location.pathname) {
          trackEvent(contactEvent(), { location: type === "note" ? "article" : "hero" });
        } else if (url.pathname.startsWith("/services/")) {
          // Markdown emits plain anchors. Keep ordinary service visits in the router
          // so the browser can finish reporting the note interaction before unloading.
          if (markdownClick) {
            event.preventDefault();
            router.push(url.pathname + url.search + url.hash);
          }
          trackEvent(type === "note" ? "note_to_service_click" : "cta_click", {
            destination: url.pathname, location: type === "note" ? "article" : "service_list",
          });
        }
      } else if (target.closest(".portfolio-project-card, [data-project]")) {
        trackEvent("external_project_click", { location: "project" });
      } else if (target.href === "https://www.linkedin.com/in/mianhamza" || target.href === "https://github.com/Hamza0") {
        trackEvent("social_click", { destination: url.hostname === "github.com" ? "github" : "linkedin" });
      }
    };
    document.addEventListener("click", click);
    return () => { document.removeEventListener("click", click); };
  }, [production, pathsKey, router]);

  const initialize = () => {
    if (!window.portfolioAnalytics?.enabled || window[`ga-disable-${GA_ID}`]) return;
    if (!window.gtag) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer!.push(arguments); };
      window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      window.gtag("js", new Date());
      window.gtag("config", GA_ID, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        page_title: "Portfolio", page_referrer: referral(document.referrer),
        page_location: "https://www.hamzashakeel.ca" + (paths.includes(window.location.pathname) ? window.location.pathname : "/"),
      });
    }
    window.portfolioAnalytics.ready = true;
    setReady(true);
  };

  useEffect(() => {
    if (!eligible || !ready || !window.portfolioAnalytics?.enabled) return;
    recordPage(pathname, document.referrer);
    if (pageType(pathname) !== "note" || !window.portfolioAnalytics.paths.includes(pathname)) return;

    // A view alone says little. Count visible time and progress once per note visit.
    let seconds = 0;
    let halfway = false;
    const timer = window.setInterval(() => {
      if (document.hidden || window.location.pathname !== pathname) return;
      const article = document.querySelector(".note-prose")?.getBoundingClientRect();
      if (!article || article.height <= 0) return;
      if (article.top + article.height / 2 <= window.innerHeight) halfway = true;
      if (article.top < window.innerHeight && article.bottom > 0) seconds++;
      if (seconds >= 30 && halfway) {
        window.clearInterval(timer);
        trackEvent("note_engaged");
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pathname, eligible, ready]);

  return <>
    {eligible && <Script id="portfolio-ga4" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" onReady={initialize} />}
    <footer className="mt-8 mb-16 flex justify-center gap-4 text-xs text-muted-foreground">
      <Link href="/tools" className="underline underline-offset-4">Tools</Link>
      <Link href="/privacy" className="underline underline-offset-4">Privacy</Link>
    </footer>
  </>;
}
