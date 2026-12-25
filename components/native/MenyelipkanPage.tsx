import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { Section, Points, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageFaq, PageHeading } from "@/components/site/ContentViews";
import { uiStringsFor } from "@/lib/ui-strings";

/**
 * The menyelipkan entry page, in the site's page family (header, page heading,
 * sections, footer): a guide that teaches the word and hands the reader to the
 * lookup tool, which lives in one place — on the home page's own tool section.
 */
export default function MenyelipkanPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <SiteHeader config={config} currentPath="/kata/menyelipkan/" />
      <main id="main" className="ny-legal">
        <PageHeading
          content={content}
          aside={
            <p className="ny-updated">
              Last checked <time dateTime="2026-12-25" className="last-checked">25 December 2026</time>
            </p>
          }
        />
        {content.sections.map((section) => (
          <Section key={section.id} id={section.id} title={section.title} band={section.id === "examples"}>
            {inline(section.body)}
            {section.items?.length ? (
              <Points items={section.items.map((item) => ({ title: item.title, text: item.body }))} />
            ) : null}
          </Section>
        ))}
        <PageFaq content={content} />
        <Section id="back" title={ui.contactBackTitle} band>
          <p><a className="ss-button-link" href="/#tool">{ui.backToTool}</a></p>
          <p><a href="/tentang/">{ui.aboutEntries}</a></p>
        </Section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
