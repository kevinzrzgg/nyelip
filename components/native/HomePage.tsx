import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { HeroTool, ToolFrame } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageClosing, PageFaq, PageSections } from "@/components/site/ContentViews";
import { WordLookup } from "./WordLookup";
import { uiStringsFor } from "@/lib/ui-strings";

export default function HomePage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <SiteHeader config={config} currentPath="/" />
      <main id="main" className="ny-home">
        <HeroTool id="tool-hero" title={content.h1} intro={content.heroText}>
          <ToolFrame id="tool" label={ui.toolLabel}>
            <WordLookup ui={ui} />
          </ToolFrame>
        </HeroTool>
        <PageSections content={content} config={config} skip={["closing"]} />
        <PageFaq content={content} showTable={false} />
        <PageClosing content={content} config={config} />
      </main>
      <SiteFooter config={config} />
    </>
  );
}
