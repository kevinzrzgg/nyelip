// Recomputes the lookup engine for unseen words and checks each answer's shape.
import { lookup, ENTRIES, kbbiSearch } from "../lib/entries.ts";

let allOk = true;
const line = (name, ok, value, detail) => {
  if (!ok) allOk = false;
  console.log(`MEASURE {"name":"${name}","ok":${ok},"value":"${value}","detail":"${detail}"}`);
};

const hit = lookup("  NYELIP ");
line("exact hit normalises case and spaces", hit?.kind === "hit" && hit.entry.word === "nyelip", hit?.kind, "expect hit nyelip");
const prefix = lookup("menyelipk");
line("prefix resolves to one word", prefix?.kind === "hit" && prefix.entry.word === "menyelipkan", prefix?.entry?.word, "expect menyelipkan");
const miss = lookup("selipanx");
line("miss gives 3 nearest", miss?.kind === "miss" && miss.nearest.length === 3, miss?.nearest?.length, "expect 3");
line("nearest includes the close word", miss?.nearest?.some((e) => e.word === "selipan"), miss?.nearest?.map((e) => e.word).join(","), "expect selipan among them");
line("empty input is no lookup", lookup("   ") === null, "null", "expect null");
for (const e of ENTRIES) {
  const r = lookup(e.word);
  line(`entry ${e.word} complete`, r?.kind === "hit" && e.english.length > 0 && e.meaning.length > 0 && e.source.length > 0, e.english, "meaning, english, source present");
}
line("kbbi search link encodes the word", kbbiSearch("ka tu") === "https://kbbi.web.id/cari?kata=ka%20tu", kbbiSearch("ka tu"), "encoded");
process.exit(allOk ? 0 : 1);
