"use client";

import type { SiteConfig } from "@/lib/content";
import siteConfig from "@/lib/site-config.json";
import { usePathname } from "next/navigation";
import { Brand, Footer, Header } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";

const INNER = ["/tentang/", "/contact/", "/privacy/", "/terms/", "/cookies/"];

export function SiteHeader({ config = siteConfig as SiteConfig, locales, currentLocale, currentPath }: { config?: SiteConfig; locales?: unknown[]; currentLocale?: string; currentPath?: string } = {}) {
  const ui = uiStringsFor(config.language || "en");
  const path = usePathname() || currentPath || "/";
  const links = (config.nav ?? [])
    .filter((link) => link.href !== "/")
    .map((link) => (
      <a key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined}>
        {link.label}
      </a>
    ));
  return (
    <>
      <a className="ss-skip-link" href="#main">{ui.skipToContent}</a>
      <Header
        brand={<Brand name={config.brandName} logo={config.brandLogo || undefined} />}
        links={links}
        menuLabel={ui.menuLabel}
      />
    </>
  );
}

/** The footer: every inner page in its groups, then the small print. */
export function SiteFooter({ config = siteConfig as SiteConfig }: { config?: SiteConfig } = {}) {
  const ui = uiStringsFor(config.language || "en");
  const groups = config.footerGroups ?? [];
  const linked = new Set(groups.flatMap((group) => group.links.map((link) => link.href)));
  const pages = INNER.filter((href) => !linked.has(href));
  return (
    <Footer
      smallprint={
        <>
          <p>{config.footerNote}</p>
          <p>
            {ui.footerCredit}{" "}
            <a href="https://shipsite.app" rel="noopener">{ui.footerCreditLink}</a>
          </p>
        </>
      }
    >
      {groups.map((group) => (
        <nav key={group.title} className="ss-footer-group" aria-label={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.links.map((link) => (
              <li key={link.href}><a href={link.href}>{link.label}</a></li>
            ))}
          </ul>
        </nav>
      ))}
      {pages.length ? (
        <nav className="ss-footer-group" aria-label={ui.footerPagesLabel}>
          <h2>{ui.footerPagesLabel}</h2>
          <ul>
            {pages.map((href) => (
              <li key={href}><a href={href}>{href === "/contact/" ? ui.navContact : href === "/tentang/" ? "Tentang" : href === "/privacy/" ? ui.navPrivacy : href === "/terms/" ? ui.navTerms : ui.navCookies}</a></li>
            ))}
          </ul>
        </nav>
      ) : null}
    </Footer>
  );
}
