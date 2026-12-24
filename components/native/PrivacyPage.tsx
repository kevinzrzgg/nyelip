import type { Route } from "@/lib/content";
import { PageContent, SiteConfig } from "@/lib/content";
import { SiteHeaderBar, SiteFooter } from "@/components/site/SiteChrome";
import { PageHeading, PageSections } from "@/components/site/ContentViews";

/** The privacy policy: a document read top to bottom, each policy its own section. */
export default function PrivacyPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  return (
    <>
      <SiteHeaderBar config={config} currentPath="/privacy/" />
      <main id="main" className="ny-legal">
        <PageHeading content={content} />
        <PageSections content={content} config={config} />
      </main>
      <SiteFooter config={config} />
    </>
  );
}
