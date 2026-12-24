import type { SiteConfig } from "@/lib/content";
import { Brand, Footer, Header } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";

function navLinks(config: SiteConfig, currentPath: string, hrefs: string[]) {
  const wanted = new Set(hrefs);
  return config.nav
    .filter((link) => wanted.has(link.href) && link.href !== "/")
    .map((link) => (
      <a key={link.href} href={link.href} aria-current={currentPath === link.href ? "page" : undefined}>
        {link.label}
      </a>
    ));
}

/** The skip link and the header row: brand, the site's links, one menu on a phone. */
export function SiteHeaderBar({ config, currentPath }: { config: SiteConfig; currentPath: string }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <a className="ss-skip-link" href="#main">{ui.skipToContent}</a>
      <Header
        brand={<Brand name={config.brandName} logo={config.brandLogo || undefined} />}
        links={navLinks(config, currentPath, ["/contact/"])}
        menuLabel={ui.menuLabel}
      />
    </>
  );
}

/** The footer: every inner page in its groups, then the small print. */
export function SiteFooter({ config }: { config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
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
      {(config.footerGroups ?? []).map((group) => (
        <nav key={group.title} className="ss-footer-group" aria-label={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.links.map((link) => (
              <li key={link.href}><a href={link.href}>{link.label}</a></li>
            ))}
          </ul>
        </nav>
      ))}
    </Footer>
  );
}
