// The site's published entry index: nyelip and the selip-family words, as content/home.json explains them.
export type Entry = {
  word: string;
  meaning: string; // KBBI sense, or for nyelip the note that KBBI has no entry
  english: string;
  source: string;
  anchor: string; // the page section that explains the word
};

export const ENTRIES: Entry[] = [
  { word: "nyelip", meaning: "Casual short form of menyelip. The KBBI has no entry for nyelip itself.", english: "slip or tuck in", source: "KBBI entry for menyelip and Wikikamus", anchor: "meaning" },
  { word: "menyelipkan", meaning: "memasukkan (sesuatu) ke dalam celah atau di antara dua benda", english: "to tuck something in between", source: "KBBI, Wikikamus", anchor: "meaning" },
  { word: "menyelip", meaning: "masuk dengan menyusup; melinap", english: "to slip in", source: "KBBI (menyusup, menyelinap)", anchor: "english" },
  { word: "selip", meaning: "celah di antara dua benda; sisipan", english: "a gap between two things; a slip", source: "KBBI", anchor: "english" },
  { word: "selipan", meaning: "sesuatu yang diselipkan; tempat menyelipkan", english: "something tucked in; a tuck", source: "KBBI", anchor: "english" },
  { word: "terselip", meaning: "sudah dimasukkan ke dalam celah; tersembunyi di antara benda lain", english: "tucked away", source: "KBBI, Wikikamus", anchor: "english" },
];

export type Lookup =
  | { kind: "hit"; entry: Entry }
  | { kind: "miss"; word: string; nearest: Entry[] };

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** Exact match first, then a word that starts with what was typed; otherwise the three closest words. */
export function lookup(raw: string): Lookup | null {
  const q = norm(raw);
  if (!q) return null;
  const exact = ENTRIES.find((e) => e.word === q);
  if (exact) return { kind: "hit", entry: exact };
  const starts = ENTRIES.filter((e) => e.word.startsWith(q));
  if (starts.length >= 1) return { kind: "hit", entry: starts.sort((a, b) => a.word.length - b.word.length)[0] };
  // a typed form that carries a published word (menyelipin for menyelip) resolves when it is unambiguous
  const inside = q.length >= 5 ? ENTRIES.filter((e) => q.startsWith(e.word)) : [];
  if (inside.length === 1) return { kind: "hit", entry: inside[0] };
  const scored = ENTRIES.map((e) => ({ e, d: distance(q, e.word) })).sort((a, b) => a.d - b.d);
  return { kind: "miss", word: q, nearest: scored.slice(0, 3).map((s) => s.e) };
}

/** Damerau–Levenshtein distance, bounded for speed on long input. */
function distance(a: string, b: string): number {
  const m = a.slice(0, 40).length, n = b.length;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => {
    const row = new Array<number>(n + 1).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[m][n];
}

export const kbbiSearch = (word: string) => `https://kbbi.web.id/cari?kata=${encodeURIComponent(word)}`;
