"use client";

// The owner's analytics tags (lib/site-config.json, analyticsTags) load only on
// the production build and only when configured. Each vendor's bootstrap is
// written as ordinary code here, never as script text. Nothing renders.
import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";

// The JSON is typed from what it held at the last type generation; the tags
// Shipsite keeps current are read through this shape instead.
type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};
const tags = (siteConfig as { analyticsTags?: AnalyticsTags }).analyticsTags;

type WindowWithAnalytics = Window & {
  dataLayer: unknown[];
  gtag: (...args: unknown[]) => void;
  clarity: { (...args: unknown[]): void; q?: unknown[][] };
};

export default function Analytics() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    if (!tags || typeof tags !== "object") return;
    const w = window as unknown as WindowWithAnalytics;
    const head = document.head;
    const add = (src: string, attrs: Record<string, string> = {}) => {
      // Never the same tag twice (a route change remounts this effect).
      if (head.querySelector(`script[src="${src}"]`)) return;
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
      head.appendChild(s);
    };

    const ga4 = tags.ga4;
    if (typeof ga4 === "string" && ga4.trim() && !document.head.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]')) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function (this: WindowWithAnalytics) { w.dataLayer.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("config", ga4);
      add(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`);
    }

    const clarity = tags.clarity;
    if (typeof clarity === "string" && clarity.trim()) {
      w.clarity = w.clarity || function (...args: unknown[]) { (w.clarity.q = w.clarity.q || []).push(args); };
      add(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`);
    }

    const gtm = tags.gtm;
    if (typeof gtm === "string" && gtm.trim()) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      add(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`);
    }

    const cloudflare = tags.cloudflare;
    if (typeof cloudflare === "string" && cloudflare.trim()) {
      add("https://static.cloudflareinsights.com/beacon.min.js", { "data-cf-beacon": JSON.stringify({ token: cloudflare }) });
    }

    const plausible = tags.plausible;
    const src = plausible && typeof plausible === "object" && typeof plausible.src === "string" ? plausible.src : "";
    if (src) {
      try {
        if (new URL(src).protocol === "https:") add(src, { "data-domain": String(plausible?.domain ?? "") });
      } catch { /* an invalid URL loads nothing */ }
    }
  }, []);
  return null;
}
