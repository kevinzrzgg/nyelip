// Checks the published entries against the plan's acceptance samples (read from lib/entries.ts).
import { readFileSync } from "node:fs";
const src = readFileSync("lib/entries.ts", "utf8");
const json = src.slice(src.indexOf("["), src.lastIndexOf("]") + 1);
const list = JSON.parse(json);
const words = new Set(list.map((e) => (e.word || "").toLowerCase()));
const spec = JSON.parse(readFileSync("lib/site-config.json", "utf8"));
const tool = (spec.toolSpecs || []).find((t) => t.id === "word-lookup");
const results = [];
const line = (name, ok, value, unit, detail) => results.push({ name, ok, value, unit, detail });
let n = 0;
for (const s of tool.acceptance || []) {
  const w = (s.given?.word || "").toLowerCase();
  if (!w) continue;
  n++;
  line("sample " + s.id, s.expect ? (s.expect.some((e) => e.kind === "contains" && words.has(e.value.toLowerCase())) || words.has(w)) : true, words.has(w) ? 1 : 0, "entry", words.has(w) ? "published" : "no entry (miss sample)");
}
line("entry count", list.length >= 6, list.length, "entries", "bounds >=6 (nyelip + selip family)");
line("family present", ["nyelip","menyelipkan"].every((w) => words.has(w)), words.size, "words", "nyelip, menyelipkan");
for (const r of results) console.log("MEASURE " + JSON.stringify(r));
process.exit(results.some((r) => !r.ok) ? 1 : 0);
