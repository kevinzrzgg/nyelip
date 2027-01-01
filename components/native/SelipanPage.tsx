import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { Closing, Section, Cards, Points, ToolFrame, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { WordLookup } from "./WordLookup";
import { uiStringsFor } from "@/lib/ui-strings";

/**
 * The "Arti Selipan" page, in the same family as /kata/menyelip/ (header,
 * page heading, sections, footer). Its working tool is the site's existing
 * lookup, given this page's own input and result: the box arrives set to
 * selipan. The hero line sits in the lookup section's lead (main prose, not
 * the header), the example gallery uses equal-width cards, and the page's
 * closing section renders once at the end under its own stable id.
 */
export default function SelipanPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  const closing = content.sections.find((section) => section.id === "look-up");
  return (
    <>
      <SiteHeader config={config} currentPath="/kata/selipan/" />
      <main id="main" className="ny-legal">
        <header className="ss-page-head ss-lines">
          <div className="ss-container">
            <h1>{content.h1}</h1>
            <p className="ny-updated">
              Last checked <time dateTime="2027-01-01" className="last-checked">1 January 2027</time>
            </p>
          </div>
        </header>
        {content.sections
          .filter((section) => section.id !== "look-up")
          .map((section) => (
            <Section
              key={section.id}
              id={section.id}
              title={section.title}
              band={section.id === "examples"}
              lead={section.id === "lookup" ? content.heroText : undefined}
            >
              {section.id === "lookup" ? (
                <>
                  <ToolFrame id="tool" label={ui.toolLabel}>
                    <WordLookup ui={ui} initialWord="selipan" anchorMap={{ meaning: "meaning", english: "english" }} />
                  </ToolFrame>
                  {/* The result explanation sits under the tool, not above it: the first
                      screen keeps only the h1, the checked date and the hero line above the tool. */}
                  {inline(section.body)}
                </>
              ) : (
                inline(section.body)
              )}
              {section.id === "limits" && section.items?.length ? (
                <Points items={section.items.map((item) => ({ title: item.title, text: item.body }))} />
              ) : null}
              {section.id === "examples" && section.items?.length ? (
                <Cards>
                  {section.items.map((item) => (
                    <div key={item.title}>
                      <strong className="ss-point-title">{inline(item.title)}</strong>
                      <p>{inline(item.body)}</p>
                    </div>
                  ))}
                </Cards>
              ) : null}
            </Section>
          ))}
        {closing ? (
          <Closing
            id={closing.id}
            title={closing.title}
            line={inline(closing.body)}
            action={
              <a className="ss-button-link" href="#tool">
                {ui.backToTool}
              </a>
            }
          />
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
