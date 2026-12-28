import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { HeroTool, ToolFrame, Section, Points, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageFaq } from "@/components/site/ContentViews";
import { WordLookup } from "./WordLookup";
import { uiStringsFor } from "@/lib/ui-strings";

/**
 * The selip entry page, in the site's page family (header, sections, footer),
 * but as a tool_variant: like the home page it opens on the lookup tool itself,
 * already set to selip, and the guide sections follow beneath it. The words are
 * the copy agent's approved words in content/kata-selip.json, rendered as they are.
 */
export default function SelipPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  const faqIntro = content.sections.find((s) => s.id === "faq")?.body;
  return (
    <>
      <SiteHeader config={config} currentPath="/kata/selip/" />
      <main id="main" className="ny-legal">
        <HeroTool
          id="tool-hero"
          title={content.h1}
          intro={
            <>
              <p>{inline(content.heroText)}</p>
              <p className="ny-updated">
                Last checked <time dateTime="2026-12-28" className="last-checked">28 December 2026</time>
              </p>
            </>
          }
        >
          <ToolFrame id="tool" label={ui.toolLabel}>
            {/* The tool_variant's one difference: the box arrives set to selip,
                and the entry's anchor lands on this page's own English section. */}
            <WordLookup ui={ui} initialWord="selip" anchorMap={{ meaning: "arti", english: "english" }} />
          </ToolFrame>
        </HeroTool>
        {content.sections.map((section) => (
          // The content's "faq" section is only the FAQ's intro line; PageFaq
          // below renders the one Questions-and-answers section with it as lead,
          // so the page keeps a single #faq heading (its anchor stays live).
          section.id === "faq" ? null : (
          <Section key={section.id} id={section.id} title={section.title} band={section.id === "contoh"}>
            {inline(section.body)}
            {section.items?.length ? (
              <Points items={section.items.map((item) => ({ title: item.title, text: item.body }))} />
            ) : null}
          </Section>
          )
        ))}
        <PageFaq content={content} lead={faqIntro} />
        <Section id="back" title={ui.contactBackTitle} band>
          <p><a className="ss-button-link" href="/#tool">{ui.backToTool}</a></p>
          <p><a href="/tentang/">{ui.aboutEntries}</a></p>
        </Section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
