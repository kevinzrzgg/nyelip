"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { kbbiSearch, lookup, type Lookup as Result } from "../../lib/entries";
import { fill, type UiStrings as S } from "../../lib/ui-strings";

const SAMPLES = ["nyelip", "menyelipkan", "terselip"];
// Shown before the first lookup, so the page has a working result on load.
const SHOWN = lookup(SAMPLES[0]);
type State = "idle" | "working" | "success" | "error";

function entryFile(entry: { word: string; meaning: string; english: string; source: string }): string {
  return [entry.word, entry.meaning, entry.english, entry.source].filter(Boolean).join("\n") + "\n";
}

export function WordLookup({ ui, initialWord = "", anchorMap }: { ui: S; initialWord?: string; anchorMap?: Record<string, string> }) {
  const preset = initialWord ? lookup(initialWord) : null;
  const [word, setWord] = useState(initialWord);
  const [state, setState] = useState<State>(preset?.kind === "hit" ? "success" : "idle");
  const [result, setResult] = useState<Result | null>(preset);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const box = useRef<HTMLInputElement>(null);

  const run = (value: string) => {
    if (timer.current) clearTimeout(timer.current);
    if (!value.trim() || value.trim().length > 40) {
      setResult(null);
      setState("error");
      return;
    }
    setState("working");
    setResult(null);
    // A short press feedback (about 0.3 s) so the answer lands as its own moment.
    timer.current = setTimeout(() => {
      const found = lookup(value);
      setResult(found);
      setState(found?.kind === "hit" ? "success" : "error");
    }, 300);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(box.current ? box.current.value : word);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      run(word);
    }
  };
  const sample = (s: string) => {
    setWord(s);
    if (box.current) box.current.value = s;
    run(s);
  };

  // A page may remap the entries' home-page anchors onto its own sections.
  const anchorFor = (a: string) => anchorMap?.[a] ?? a;
  // With initialWord the page loads with that word's entry already shown.
  const shown = initialWord ? (lookup(initialWord) ?? SHOWN) : SHOWN;
  const hit = result?.kind === "hit" ? result.entry : null;
  const miss = result?.kind === "miss" ? result : null;
  const busy = state === "working";

  return (
    <form className="lookup" onSubmit={onSubmit} data-capability="word-lookup" data-operation="lookup" data-state={state} data-error={state === "error" ? (word.trim() ? "not_found" : "empty") : undefined}>
      <div className="lookup-row">
        <div className="lookup-field">
          <label className="ss-field-label" htmlFor="word">{ui.wordLabel}</label>
          <input
            id="word"
            ref={box}
            className="ss-word"
            type="text"
            placeholder={ui.wordPlaceholder}
            defaultValue={initialWord || undefined}
            autoComplete="off"
            spellCheck={false}
            data-tool-input="word"
            onChange={(e) => { setWord(e.target.value); if (state !== "idle") setState("idle"); setResult(null); }}
            onKeyDown={onKey}
            aria-controls={result ? "result" : undefined}
          />
        </div>
        <button className="ss-primary primary" type="submit" data-jtbd-action="lookup" aria-controls={result ? "result" : undefined} aria-busy={busy || undefined} disabled={busy}>
          {ui.toolStart}
        </button>
      </div>
      <p className="examples" data-shipsite-sample>
        <span>{ui.tryLabel}</span>
        {SAMPLES.map((s) => (
          <button key={s} type="button" data-shipsite-example onClick={() => sample(s)} aria-disabled={busy || undefined}>{s}</button>
        ))}
        <span className="credit" data-shipsite-example-credit>{ui.exampleCredit}</span>
      </p>
      {state === "idle" && !result && shown?.kind === "hit" ? (
        <div className="result hit" data-tool-example-output="" role="group" aria-label={ui.resultLabel}>
          <p className="src">{ui.exampleResult} “{shown.entry.word}”</p>
          <h3><mark>{shown.entry.word}</mark></h3>
          <p className="id">{shown.entry.meaning}</p>
          <p className="en">{ui.englishPrefix} {shown.entry.english}</p>
          <p className="src">{ui.sourcePrefix} {shown.entry.source} · <a href={`#${anchorFor(shown.entry.anchor)}`}>{ui.readEntry}</a></p>
        </div>
      ) : null}
      {state === "error" && !result ? (
        <p className="err" role="alert">{word.trim() ? ui.toolErrorTooLong : ui.toolErrorEmpty}</p>
      ) : null}
      {busy ? (
        <div className="working-line" role="status">
          <span>{ui.toolWorking}…</span>
          <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={50} />
        </div>
      ) : null}
      {hit ? (
        <div className="result hit" id="result" data-tool-output="" role="group" aria-label={ui.resultLabel} tabIndex={-1}>
          <h3><mark>{hit.word}</mark></h3>
          <p className="id">{hit.meaning}</p>
          <p className="en">{ui.englishPrefix} {hit.english}</p>
          <p className="src">{ui.sourcePrefix} {hit.source} · <a href={`#${anchorFor(hit.anchor)}`}>{ui.readEntry}</a></p>
          <p className="ny-save">
            <a
              className="ss-button-link"
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(entryFile(hit))}`}
              download={`${hit.word}.txt`}
              data-shipsite-export="txt"
              data-tool-download="txt"
            >
              Download this entry
            </a>
          </p>
        </div>
      ) : null}
      {miss ? (
        <div className="result near" id="result" data-tool-output="" role="group" aria-label={ui.resultLabel} tabIndex={-1}>
          <h3>{fill(ui.missTitle, { word: miss.word })}</h3>
          <p>
            {ui.didYouMean} {miss.nearest.map((e, i) => (
              <span key={e.word}>
                {i ? ` ${ui.or} ` : ""}
                <a href="#tool" onClick={(ev) => { ev.preventDefault(); sample(e.word); }}>{e.word}</a>
              </span>
            ))}?{" "}
            <a href={kbbiSearch(miss.word)} target="_blank" rel="noopener noreferrer">{fill(ui.searchKbbi, { word: miss.word })}</a>
          </p>
        </div>
      ) : null}
    </form>
  );
}
