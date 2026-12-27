import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { HeroTool, ToolFrame, Section, Points, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageFaq } from "@/components/site/ContentViews";
import { WordLookup } from "./WordLookup";
import { uiStringsFor } from "@/lib/ui-strings";

/**
 * The terselip entry page, in the site's page family (header, sections, footer),
 * but as a tool_variant: like the home page it opens on the lookup tool itself,
 * already set to terselip, and the guide sections follow beneath it.
 */
export default function TerselipPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  // The content's "faq" section is only the FAQ's intro line; it becomes the
  // lead of PageFaq's section, so the page keeps one #faq heading/anchor.
  const faqIntro = content.sections.find((s) => s.id === "faq")?.body;
  return (
    <>
      <SiteHeader config={config} currentPath="/kata/terselip/" />
      <main id="main" className="ny-legal">
        <HeroTool
          id="tool-hero"
          title={content.h1}
          intro={
            <>
              <p>{inline(content.heroText)}</p>
              <p className="ny-updated">
                Last checked <time dateTime="2026-12-25" className="last-checked">25 December 2026</time>
              </p>
            </>
          }
        >
          <ToolFrame id="tool" label={ui.toolLabel}>
            {/* The tool_variant's one difference: the box arrives set to terselip,
                and the entry's anchor lands on this page's own English section. */}
            <WordLookup ui={ui} initialWord="terselip" anchorMap={{ meaning: "arti", english: "english" }} />
          </ToolFrame>
        </HeroTool>
        {content.sections.map((section) => (
          // The content's "faq" section is only the FAQ's intro line; PageFaq
          // below renders the one Questions-and-answers section with it as lead,
          // so the page keeps a single #faq heading (its anchor stays live).
          section.id === "faq" ? null : (
          <Section key={section.id} id={section.id} title={section.title} band={section.id === "contoh"}>
            {inline(section.body)}
            {section.id === "arti" ? <NoteFigure /> : null}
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

/** The asset plan's note-tucked-in-book picture, shown where the copy describes it. */
function NoteFigure() {
  return (
    <figure className="ny-note-figure">
      <picture>
        <source
          type="image/avif"
          srcSet="/images/derived/note-tucked-in-book.w480.avif 480w, /images/derived/note-tucked-in-book.w960.avif 960w"
          sizes="(max-width: 640px) 90vw, 340px"
        />
        <source
          type="image/webp"
          srcSet="/images/derived/note-tucked-in-book.w480.webp 480w, /images/derived/note-tucked-in-book.w960.webp 960w"
          sizes="(max-width: 640px) 90vw, 340px"
        />
        <img
          src="/images/note-tucked-in-book.png"
          alt="A folded note tucked between the pages of an open book"
          width={975}
          height={1300}
          loading="lazy"
        />
      </picture>
      <figcaption>
        A note tucked between the pages — the everyday scene terselip reports: the thing sits wedged where it ended up.
      </figcaption>
    </figure>
  );
}
