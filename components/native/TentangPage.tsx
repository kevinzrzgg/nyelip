import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { Section, Points, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageHeading } from "@/components/site/ContentViews";
import { uiStringsFor } from "@/lib/ui-strings";

/** The about page: where the definitions come from and how they are checked. */
export default function TentangPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <SiteHeader config={config} currentPath="/tentang/" />
      <main id="main" className="ny-legal">
        <PageHeading content={content} aside={<p className="ny-updated">Last updated <time dateTime="2026-12-24">24 December 2026</time></p>} />
        {content.sections.map((section, index) => (
          <Section
            key={section.id}
            id={section.id}
            title={section.title}
            band={index % 2 === 1}
            aside={section.id === "coverage" ? (
              <>
                <p><strong>Pages that cleared the bar</strong></p>
                <ul>
                  <li><a href="/">nyelip</a> — the colloquial headword, the home entry</li>
                  <li><a href="/kata/menyelip/">menyelip</a> — the standard me- form</li>
                  <li><a href="/kata/menyelipkan/">menyelipkan</a> — the deliberate act</li>
                  <li><a href="/kata/terselip/">terselip</a> — the result state, derived from the root entries</li>
                  <li><a href="/nyelip-di-gigi/">nyelip di gigi</a> — the one phrase page</li>
                </ul>
              </>
            ) : undefined}
          >
            {inline(section.body)}
            {section.items?.length ? <Points items={section.items.map((item) => ({ title: item.title, text: item.body }))} /> : null}
          </Section>
        ))}
        <Section id="back" title={ui.contactBackTitle} band>
          <p><a className="ss-button-link" href="/#tool">{ui.backToTool}</a></p>
          <p><a href="/contact/">{ui.navContact}</a></p>
          <p><a href="/nyelip-di-gigi/">Nyelip di gigi artinya: makna, bentuk baku, dan bahasa Inggrisnya</a></p>
          <p><a href="/kata/terselip/">Arti terselip: contoh kalimat dan bahasa Inggrisnya</a></p>
        </Section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
