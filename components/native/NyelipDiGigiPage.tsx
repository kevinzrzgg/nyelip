import { Fragment } from "react";
import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { Section, Closing, Cards, Points, inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { PageFaq, PageHeading, Table } from "@/components/site/ContentViews";
import { uiStringsFor } from "@/lib/ui-strings";

/**
 * The "nyelip di gigi" guide, in the site's page family (header, page heading,
 * sections, footer): the same shape as /tentang/, with the guide's example
 * sentences as equal-width cards.
 */
export default function NyelipDiGigiPage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language || "en");
  return (
    <>
      <SiteHeader config={config} currentPath="/nyelip-di-gigi/" />
      <main id="main" className="ny-legal">
        <PageHeading
          content={content}
          aside={<p className="ny-updated">Last updated <time dateTime="2026-12-25">25 December 2026</time></p>}
        />
        {content.ctas.length ? (
          <Section id="go">
            <p>
              {content.ctas.map((cta, index) => (
                <Fragment key={cta.href}>
                  {index > 0 ? " " : null}
                  <a className="ss-button-link" href={cta.href}>{cta.label}</a>
                </Fragment>
              ))}
            </p>
          </Section>
        ) : null}
        {content.sections.map((section, index) => (
          <Section
            key={section.id}
            id={section.id}
            title={section.title}
            band={index % 2 === 1}
            aside={guideAside(section.id)}
          >
            {inline(section.body)}
            {section.id === "nyelip-artinya" ? (
              <>
                <p><strong>Word card</strong></p>
                <Points
                  items={[
                    { key: "w", title: "Word", text: "nyelip — everyday, colloquial Indonesian" },
                    { key: "m", title: "Meaning", text: "to slip in or squeeze into a narrow gap" },
                    { key: "s", title: "Standard form", text: "menyelip, the KBBI-listed me- word" },
                    { key: "r", title: "Root", text: "selip, also listed" },
                  ]}
                />
              </>
            ) : null}
            {section.table ? <Table section={section} /> : null}
            {(section.id === "examples" || section.id === "contoh-kalimat") && section.items?.length ? (
              <Cards>
                {section.items.map((item) => (
                  <div key={item.title}>
                    <strong className="ss-point-title">{inline(item.title)}</strong>
                    <p>{inline(item.body)}</p>
                  </div>
                ))}
              </Cards>
            ) : section.items?.length ? (
              <Points items={section.items.map((item) => ({ title: item.title, text: item.body }))} />
            ) : null}
          </Section>
        ))}
        <PageFaq content={content} />
        <Closing
          id="back"
          title={ui.contactBackTitle}
          line={ui.closingLineGuide}
          action={<a className="ss-button-link" href="/#tool">{ui.toolStart}</a>}
        />
      </main>
      <SiteFooter config={config} />
    </>
  );
}

/** What each prose section carries beside its column: a definition card, the KBBI status list, the formal-writing status, a one-line summary and the worked run — each restated from its section's own copy, so no reading column sits half empty. */
function guideAside(id: string) {
  switch (id) {
    case "what-it-means":
      return (
        <>
          <p><strong>Spot the pattern</strong></p>
          <Points
          items={[
            { key: "s", title: "Subject", text: "the food — the rice or the fish does the nyelip-ing" },
            { key: "g", title: "Gap", text: "di gigi, between the teeth, stated inside the phrase" },
            { key: "r", title: "Register", text: "informal — chat, captions, comments" },
            { key: "t", title: "Time frame", text: "it happened while you ate, and it is still there" },
          ]}
        />
        </>
      );
    case "kbbi-view":
      return (
        <>
          <p><strong>What KBBI lists</strong></p>
          <Points
          items={[
            { key: "s", title: "selip — the root, listed", text: "open the entry and the headword is there" },
            { key: "m", title: "menyelip — the standard me- form, listed", text: "the word formal writing uses for this act" },
            { key: "n", title: "nyelip — no entry", text: "a colloquial variant of a listed word, so the lookup flags it rather than calling it standard" },
            { key: "t", title: "Check it yourself", text: "the entry pages are linked in this section's text, so the claim can be tested against the source" },
          ]}
        />
        </>
      );
    case "contoh-kalimat":
      return (
        <>
          <p><strong>Reading the examples</strong></p>
          <Points
          items={[
            { key: "c", title: "How to read them", text: "the Indonesian line first, then the English gloss, then what makes the sentence bare nyelip" },
            { key: "s", title: "Status", text: "written examples marked as such — the sourcing rule that governs them is stated once, in Contoh kalimat di gigi below" },
            { key: "u", title: "Upgrade path", text: "when a sourced line is collected, it replaces the matching written example here" },
          ]}
        />
        </>
      );
    case "english-equivalents":
      return (
        <>
          <p><strong>Which rendering to pick</strong></p>
          <Points
          items={[
            { key: "w", title: "Whole phrase", text: "use \"food stuck between the teeth\" — it names the situation" },
            { key: "v", title: "Verb alone", text: "stuck or lodged; wedged when you want the squeeze" },
            { key: "w2", title: "Word order", text: "Indonesian fronts the food; English makes the food the subject of is stuck" },
            { key: "r", title: "Rule of thumb", text: "translate the situation, never the words one by one" },
          ]}
        />
        </>
      );
    case "formal-menyisip":
      return (
        <>
          <p><strong>Formal-writing status</strong></p>
          <Points
          items={[
            { key: "m", title: "menyelip — verified", text: "KBBI-listed, the safe standard choice for the general sense" },
            { key: "y", title: "menyisip — candidate", text: "the form usually offered for the phrase, but not yet verified from a read source" },
            { key: "n", title: "nyelip — colloquial", text: "keep it out of formal writing" },
            { key: "c", title: "Before you send it", text: "check the menyisip entry on KBBI, linked in the text — the swap replaces the ny- form, not the sentence" },
          ]}
        />
        </>
      );
    case "vs-bare":
      return (
        <>
          <p><strong>One-line summary</strong></p>
          <Points
          items={[
            { key: "t", title: "Teeth phrase", text: "the gap rides along inside the phrase" },
            { key: "b", title: "Bare word", text: "the sentence has to supply the gap" },
            { key: "e", title: "Either way", text: "informal register; menyelip is the formal swap" },
            { key: "j", title: "Same word, different job", text: "nyelip di gigi names the gap before you hear the sentence; bare nyelip makes you wait for it, until whatever follows di names it" },
            { key: "c", title: "What stays constant", text: "the squeeze itself — in both, something gets in where it barely fits and the sentence notices it staying there" },
            { key: "k", title: "Swap test", text: "drop the teeth from nyelip di gigi and the sentence collapses; drop it from a bare-nyelip sentence and only the example is lost" },
          ]}
        />
        </>
      );
    case "next-word":
      return (
        <>
          <p><strong>A worked run</strong></p>
          <p>Type sisa makanan nyelip di gigi. The lookup searches for a single word it has an entry for; a whole sentence does not match, so it falls back to nyelip and shows the entry — the colloquial sense, the link to the menyelip entry on KBBI, and the English rendering.</p>
          <p><strong>Try the whole family</strong></p>
          <p>The same box accepts menyelip and selip, and each returns its own entry, so the full word family sits one click away from this page.</p>
        </>
      );
    default:
      return undefined;
  }
}
