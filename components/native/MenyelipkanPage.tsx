import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { HeroTool, ToolFrame } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageFaq, PageSections } from "@/components/site/ContentViews";
import { WordLookup } from "./WordLookup";
import { uiStringsFor } from "@/lib/ui-strings";

/**
 * The menyelipkan entry page, in the site's page family (header, hero tool,
 * sections, footer): the lookup box opens already filled with the word and
 * its entry shown, then the entry's own sections follow.
 */
export default function MenyelipkanPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <SiteHeader config={config} currentPath="/kata/menyelipkan/" />
      <main id="main" className="ny-home">
        <HeroTool
          id="tool-hero"
          title={content.h1}
          intro={content.heroText}
          examples={
            <p className="ny-updated">
              Last checked <time dateTime="2026-12-25" className="last-checked">25 December 2026</time>
            </p>
          }
        >
          <ToolFrame id="tool" label={ui.toolLabel}>
            <WordLookup ui={ui} initialWord="menyelipkan" anchorMap={{ meaning: "arti" }} />
          </ToolFrame>
        </HeroTool>
        <PageSections content={content} config={config} />
        <PageFaq content={content} />
      </main>
      <SiteFooter config={config} />
    </>
  );
}
