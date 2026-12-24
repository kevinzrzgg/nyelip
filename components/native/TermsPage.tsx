import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { SiteHeaderBar, SiteFooter } from "@/components/site/SiteChrome";
import { PageHeading, PageSections } from "@/components/site/ContentViews";

/** The terms of use, with its sections as a numbered document. */
export default function TermsPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  return (
    <>
      <SiteHeaderBar config={config} currentPath="/terms/" />
      <main id="main" className="ny-legal">
        <PageHeading content={content} />
        <PageSections content={content} config={config} />
      </main>
      <SiteFooter config={config} />
    </>
  );
}
