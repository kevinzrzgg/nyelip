import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { Section } from "@/components/Layout";
import { SiteHeaderBar, SiteFooter } from "@/components/site/SiteChrome";
import { PageFaq, PageHeading, PageSections } from "@/components/site/ContentViews";
import { ContactForm } from "@/components/site/ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";

export default function ContactPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <SiteHeaderBar config={config} currentPath="/contact/" />
      <main id="main" className="ny-contact">
        <PageHeading content={content} />
        <section className="ss-section ss-lines ss-band" id="write" aria-labelledby="write-title">
          <div className="ss-container">
            <div className="ss-body" data-aside="">
              <div className="ss-flow">
                <h2 id="write-title">{ui.contactTitle}</h2>
                <ContactForm ui={ui} />
              </div>
              <aside className="ss-flow">
                <h2>{ui.contactAsideTitle}</h2>
                <p>{ui.contactAsideBody}</p>
              </aside>
            </div>
          </div>
        </section>
        <PageSections content={content} config={config} />
        <PageFaq content={content} />
        <Section id="back" title={ui.contactBackTitle} band>
          <p><a className="ss-button-link" href="/#tool">{ui.backToTool}</a></p>
        </Section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
