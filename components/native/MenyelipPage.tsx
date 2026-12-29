import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { Closing, Section, Cards, Points, ToolFrame, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageFaq, PageHeading } from "@/components/site/ContentViews";
import { WordLookup } from "./WordLookup";
import { uiStringsFor } from "@/lib/ui-strings";

/**
 * The "Arti Menyelip" page, in the same family as /nyelip-di-gigi/ (header,
 * page heading, sections, footer). Its working tool is the site's existing
 * lookup, given this page's own input and result: the box arrives set to
 * menyelip. The example gallery uses equal-width cards.
 */
export default function MenyelipPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <SiteHeader config={config} currentPath="/kata/menyelip/" />
      <main id="main" className="ny-legal">
        <PageHeading
          content={content}
          aside={
            <p className="ny-updated">
              Last checked <time dateTime="2026-12-26" className="last-checked">26 December 2026</time>
            </p>
          }
        />
        {content.sections.map((section) => (
          <Section key={section.id} id={section.id} title={section.title} band={section.id === "example-sentences"}>
            {section.id === "lookup" ? null : inline(section.body)}
            {section.id === "lookup" ? (
              <>
                <ToolFrame id="tool" label={ui.toolLabel}>
                  <WordLookup ui={ui} initialWord="menyelip" anchorMap={{ meaning: "meaning", english: "english" }} />
                </ToolFrame>
                {/* The result explanation sits under the tool, not above it: the first
                    screen keeps only the lede and the checked date above the tool. */}
                {inline(section.body)}
              </>
            ) : null}
            {section.id === "example-sentences" && section.items?.length ? (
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
        <Closing
          id="back"
          title={ui.contactBackTitle}
          line={ui.closingLine}
          action={<a className="ss-button-link" href="#tool">{ui.toolStart}</a>}
        />
      </main>
      <SiteFooter config={config} />
    </>
  );
}
