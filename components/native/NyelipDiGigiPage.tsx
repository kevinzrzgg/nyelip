import { Fragment } from "react";
import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { Section, Cards, Points, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageFaq, PageHeading } from "@/components/site/ContentViews";
import { uiStringsFor } from "@/lib/ui-strings";

/**
 * The "nyelip di gigi" guide, in the site's page family (header, page heading,
 * sections, footer): the same shape as /tentang/, with the guide's example
 * sentences as equal-width cards.
 */
export default function NyelipDiGigiPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <SiteHeader config={config} currentPath="/nyelip-di-gigi/" />
      <main id="main" className="ny-legal">
        <PageHeading
          content={content}
          aside={<p className="ny-updated">Last updated <time dateTime="2026-12-25">25 December 2026</time></p>}
        />
        {content.ctas.length ? (
          <Section id="go">
            <p>
              {content.ctas.map((cta, index) => (
                <Fragment key={cta.href}>
                  {index > 0 ? " " : null}
                  <a className="ss-button-link" href={cta.href}>{cta.label}</a>
                </Fragment>
              ))}
            </p>
          </Section>
        ) : null}
        {content.sections.map((section, index) => (
          <Section key={section.id} id={section.id} title={section.title} band={index % 2 === 1}>
            {inline(section.body)}
            {section.id === "examples" && section.items?.length ? (
              <Cards>
                {section.items.map((item) => (
                  <div key={item.title}>
                    <strong className="ss-point-title">{inline(item.title)}</strong>
                    <p>{inline(item.body)}</p>
                  </div>
                ))}
              </Cards>
            ) : section.items?.length ? (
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
