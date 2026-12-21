// Découpage des sous-titres v2 : groupes de 3 à 5 mots, 26 caractères max, jamais fini sur un petit mot,
// affichés au moins 0,5 s quand la voix le permet. Fonction pure, testée par outils/test_soustitres.mjs.
export type CWord = { word: string; start: number; end: number; show?: string };
export type CChunk = { words: CWord[]; start: number; end: number };

export const MAX_WORDS = 5;
export const MAX_CHARS = 26;
export const SMALL = new Set(
  ("le la les l' un une des du de d' et à a en au aux ce cette ces que qu' qui ne n' on je tu il elle ta ton tes sa son ses mon ma mes nos leur y si " +
    "pour par sur dans sans avec ou est c'est n'est se s' plus trop très peut mais car parce").split(" "),
);

// Coupure forte (fin de phrase, deux-points, citation) : on ne la traverse jamais, ou presque. La virgule est une coupure douce.
const HARD = /^[\s»]*[:;.?!…»«]/;
const SOFT = /^\s*,/;

/** Un groupage optimal par phrase (programmation dynamique). */
export const chunkSentence = (s: { text: string; words: CWord[] }): CChunk[] => {
  const n = s.words.length;
  let cursor = 0;
  const brk: number[] = [];
  const W = s.words.map((w) => {
    const p = s.text.indexOf(w.word, cursor);
    if (p >= 0) cursor = p + w.word.length;
    const after = p >= 0 ? s.text.slice(cursor, cursor + 4) : "";
    brk.push(HARD.test(after) ? 9 : SOFT.test(after) ? 3 : 0);
    // La virgule, le « ? » et le « ! » restent à l'écran : sans eux, une question se lit comme une affirmation.
    const m = after.match(/^\s*([?!,])/);
    return { ...w, show: m ? `${w.word}${m[1] === "," ? "" : "\u00a0"}${m[1]}` : w.word };
  });
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let j = 1; j <= n; j++) {
    best[j] = { cost: Infinity, from: j - 1 };
    for (let i = Math.max(0, j - MAX_WORDS); i < j; i++) {
      const k = j - i;
      const len = W.slice(i, j).reduce((a, w) => a + w.show.length + 1, -1);
      if (len > MAX_CHARS && k > 1) continue;
      const d = (j < n ? W[j].start : W[j - 1].end + 0.2) - W[i].start;
      let c = 1;
      if (k < 3) c += (3 - k) * 2;
      if (d < 0.7) c += 3 + (8 * (0.7 - d)) / 0.7;
      if (j < n && SMALL.has(W[j - 1].word.toLowerCase())) c += 9;
      if (j < n && brk[j - 1]) c -= 2;
      for (let q = i; q < j - 1; q++) c += brk[q];
      if (best[i].cost + c < best[j].cost) best[j] = { cost: best[i].cost + c, from: i };
    }
  }
  const out: CChunk[] = [];
  for (let j = n; j > 0; j = best[j].from) {
    const words = W.slice(best[j].from, j);
    out.unshift({ words, start: words[0].start, end: words[words.length - 1].end });
  }
  return out;
};
export const makeChunksV2 = (sentences: { text: string; words: CWord[] }[]) => sentences.flatMap(chunkSentence);
