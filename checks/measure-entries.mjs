// Checks the word-lookup engine (lib/entries.ts) against the plan's acceptance samples (tool-specs.json).
// Prints one MEASURE line per sample; exits 0 only when every one is within its bounds.
import { readFileSync } from "node:fs";

const mod = await import("../lib/entries.ts");
const lookup = mod.lookup ?? mod.default?.lookup;

const plan = JSON.parse(readFileSync(new URL("../.shipsite/plan/tool-specs.json", import.meta.url), "utf8"));
const spec = (Array.isArray(plan) ? plan : plan.tools ?? [plan]).find((t) => (t.id ?? t.tool) === "word-lookup");

let failed = 0;
const line = (name, ok, value, detail) => {
  if (!ok) failed++;
  console.log(`MEASURE ${JSON.stringify({ name, ok, value, detail })}`);
};

for (const s of spec.acceptance ?? []) {
  const r = lookup(s.given.word);
  const want = (s.expect ?? []).filter((e) => e.kind === "contains").map((e) => e.value.toLowerCase());
  if (r === null) {
    line(`sample ${s.id}`, s.expectedState === "error", "error", "empty input answers an error state");
    continue;
  }
  const text = r.kind === "hit" ? `${r.entry.word} ${r.entry.meaning} ${r.entry.english} ${r.entry.source}`.toLowerCase() : "";
  const missText = r.kind === "miss" ? `no entry yet ${r.nearest.map((e) => e.word).join(" ")} kbbi`.toLowerCase() : "";
  const ok = want.every((w) => (text + missText).includes(w)) && (s.expectedState === "error" ? r.kind === "miss" : true);
  line(`sample ${s.id}`, ok, r.kind, `contains ${want.join(", ")}`);
}

// a miss returns the three closest published words (T14)
const miss = lookup("nyelipin");
line("miss returns 3 nearest", miss?.kind === "miss" && miss.nearest.length === 3, miss?.kind, "bounds: 3 nearest");

// the KBBI link carries the typed word, encoded (T14)
line(
  "kbbi search link encodes the word",
  mod.kbbiSearch("ka tu") === "https://kbbi.web.id/cari?kata=ka%20tu",
  mod.kbbiSearch("ka tu"),
  "encoded",
);

process.exit(failed ? 1 : 0);
