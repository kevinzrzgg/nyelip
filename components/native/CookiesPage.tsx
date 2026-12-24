import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { SiteHeaderBar, SiteFooter } from "@/components/site/SiteChrome";
import { PageHeading, PageSections } from "@/components/site/ContentViews";

/** The cookie policy: what is set, consent, and who to ask. */
export default function CookiesPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  return (
    <>
      <SiteHeaderBar config={config} currentPath="/cookies/" />
      <main id="main" className="ny-legal">
        <PageHeading content={content} />
        <PageSections content={content} config={config} />
      </main>
      <SiteFooter config={config} />
    </>
  );
}
