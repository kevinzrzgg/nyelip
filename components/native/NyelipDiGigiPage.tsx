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
          <Section
            key={section.id}
            id={section.id}
            title={section.title}
            band={index % 2 === 1}
            aside={guideAside(section.id)}
          >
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

/** What each prose section carries beside its column: the KBBI status list, the formal-writing status and the worked run — each restated from its section's own copy, so no reading column sits half empty. */
function guideAside(id: string) {
  switch (id) {
    case "kbbi-view":
      return (
        <>
          <p><strong>What KBBI lists</strong></p>
          <ul>
            <li><a href="https://kbbi.kemdikbud.go.id/entri/selip">selip</a> — the root, listed</li>
            <li><a href="https://kbbi.kemdikbud.go.id/entri/menyelip">menyelip</a> — the standard me- form, listed</li>
            <li>nyelip — no entry: a colloquial variant of a listed word</li>
          </ul>
        </>
      );
    case "formal-menyisip":
      return (
        <>
          <p><strong>Formal-writing status</strong></p>
          <ul>
            <li>menyelip — verified: KBBI-listed, the safe standard choice</li>
            <li><a href="https://kbbi.kemdikbud.go.id/entri/menyisip">menyisip</a> — candidate: not yet verified from a read source</li>
            <li>nyelip — colloquial: keep it out of formal writing</li>
          </ul>
        </>
      );
    case "next-word":
      return (
        <>
          <p><strong>A worked run</strong></p>
          <p>Type sisa makanan nyelip di gigi. The lookup searches for a single word it has an entry for; a whole sentence does not match, so it falls back to nyelip and shows the entry — the colloquial sense, the link to the menyelip entry on KBBI, and the English rendering.</p>
        </>
      );
    default:
      return undefined;
  }
}
