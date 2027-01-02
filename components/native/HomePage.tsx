import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { HeroTool, Section, ToolFrame, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageClosing, PageFaq, PageSections } from "@/components/site/ContentViews";
import { WordLookup } from "./WordLookup";
import { uiStringsFor } from "@/lib/ui-strings";

export default function HomePage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  // The "nyelip artinya" direct answer renders right under the tool, before
  // the other sections, so the query's answer is visible on the first screens.
  const directAnswer = content.sections.find((section) => section.id === "direct-answer");
  return (
    <>
      <SiteHeader config={config} currentPath="/" />
      <main id="main" className="ny-home">
        <HeroTool id="tool-hero" title={content.h1} intro={content.heroText}>
          <ToolFrame id="tool" label={ui.toolLabel}>
            <WordLookup ui={ui} />
          </ToolFrame>
        </HeroTool>
        {directAnswer ? (
          <Section id="direct-answer" title={directAnswer.title}>
            {inline(directAnswer.body)}
          </Section>
        ) : null}
        <PageSections content={content} config={config} skip={["closing", "direct-answer"]} />
        <PageFaq content={content} showTable={false} />
        <PageClosing content={content} config={config} />
      </main>
      <SiteFooter config={config} />
    </>
  );
}
