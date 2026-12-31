import type { PageContent, PageSection, SiteConfig } from "@/lib/content";
import { Closing, Faq, Section } from "@/components/Layout";
import { Points } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import type { ReactNode } from "react";

export function Table({ section }: { section: Pick<PageSection, "table"> }) {
  const t = section.table;
  if (!t) return null;
  return (
    <div className="ss-scroll"><table>
      {t.caption ? <caption>{t.caption}</caption> : null}
      <thead><tr>{t.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
      <tbody>
        {t.rows.map((row, i) => (
          <tr key={i}>{row.cells.map((cell, j) => (j === 0 ? <th scope="row" key={j}>{cell}</th> : <td key={j}>{cell}</td>))}</tr>
        ))}
      </tbody>
    </table></div>
  );
}

/** A page's sections in their approved order: prose, points, a table, an image. */
export function PageSections({ content, config, skip = [] as string[] }: { content: PageContent; config: SiteConfig; skip?: string[] }) {
  return (
    <>
      {content.sections.filter((s) => !skip.includes(s.id)).map((section) => (
        <Section key={section.id} id={section.id} title={section.title} band={section.id === "examples"}>
          {section.body}
          {section.steps?.length ? <Points ordered items={section.steps.map((s) => ({ title: s.title, text: s.body }))} /> : null}
          {section.items?.length ? <Points items={section.items.map((s) => ({ title: s.title, text: s.body }))} /> : null}
          <Table section={section} />
          {section.image ? (
            <figure>
              <img src={section.image.src} alt={section.image.alt} loading="lazy" />
              {section.image.caption ? <figcaption>{section.image.caption}</figcaption> : null}
            </figure>
          ) : null}
        </Section>
      ))}
    </>
  );
}

export function PageFaq({ content, className, showTable = true, lead }: { content: PageContent; className?: string; showTable?: boolean; lead?: string }) {
  if (!content.faq?.length) return null;
  return (
    <Section id="faq" title="Questions and answers" lead={lead} className={className}>
      {showTable && content.faqTable ? <Table section={{ table: content.faqTable }} /> : null}
      <Faq items={content.faq.map((f) => ({ question: f.question, answer: f.answer }))} />
    </Section>
  );
}

export function PageClosing({ content, config, toolId = "tool" }: { content: PageContent; config: SiteConfig; toolId?: string }) {
  const section = content.sections.find((s) => s.id === "closing");
  if (!section) return null;
  const ui = uiStringsFor(config.language || "en");
  return (
    <Closing
      id="closing"
      title={section.title}
      line={section.body}
      action={<a className="ss-button-link" href={`#${toolId}`}>{ui.backToTool}</a>}
    />
  );
}

export function PageHeading({ content, aside, displayTitle }: { content: PageContent; aside?: ReactNode; displayTitle?: boolean }) {
  return (
    <header className="ss-page-head ss-lines">
      <div className="ss-container">
        <h1 className={displayTitle ? "ny-display-title" : undefined}>{content.h1}</h1>
        <p className="lead">{content.heroText}</p>
        {aside}
      </div>
    </header>
  );
}
