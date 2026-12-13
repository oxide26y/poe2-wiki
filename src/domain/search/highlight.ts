export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

const ASCII_WORD_RE = /[a-z0-9']+/gi;
const HAN_RUN_RE = /\p{Script=Han}+/gu;

/** Collect normalized highlight terms from raw query words and matched bilingual synonyms. */
export function buildHighlightTerms(query: string, matchedSynonyms: readonly string[]): string[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const termsByLower = new Map<string, string>();
  const addTerm = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!termsByLower.has(key)) {
      termsByLower.set(key, clean);
    }
  };

  addTerm(trimmed);

  for (const match of trimmed.matchAll(ASCII_WORD_RE)) {
    if (match[0].length >= 2) {
      addTerm(match[0]);
    }
  }

  for (const match of trimmed.matchAll(HAN_RUN_RE)) {
    const chars = Array.from(match[0]);
    if (chars.length >= 2 || Array.from(trimmed).length === 1) {
      addTerm(match[0]);
    }
  }

  for (const syn of matchedSynonyms) {
    if (Array.from(syn.trim()).length >= 2) {
      addTerm(syn);
    }
  }

  return Array.from(termsByLower.values()).sort((a, b) => b.length - a.length);
}

/** Split text into plain and highlighted segments using escaped case-insensitive matching. */
export function splitHighlightSegments(text: string, terms: readonly string[]): HighlightSegment[] {
  if (!text) {
    return [];
  }

  const validTerms = terms.filter((t) => t.trim().length > 0);
  if (validTerms.length === 0) {
    return [{ text, highlighted: false }];
  }

  const sortedUnique = Array.from(new Set(validTerms)).sort((a, b) => b.length - a.length);
  const pattern = sortedUnique.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const regex = new RegExp(pattern, "gi");

  const segments: HighlightSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(regex)) {
    const matchIndex = match.index ?? 0;
    const matchedText = match[0];
    if (!matchedText) continue;

    if (matchIndex > lastIndex) {
      segments.push({ text: text.slice(lastIndex, matchIndex), highlighted: false });
    }
    segments.push({ text: matchedText, highlighted: true });
    lastIndex = matchIndex + matchedText.length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), highlighted: false });
  }

  return segments.length > 0 ? segments : [{ text, highlighted: false }];
}
