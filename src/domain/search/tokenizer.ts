const ASCII_WORD_RE = /[a-z0-9]+/g;
const HAN_RUN_RE = /\p{Script=Han}+/gu;

/**
 * Bilingual tokenizer for mixed Chinese + English PoE2 queries and documents.
 *
 * When `fieldName` is passed (MiniSearch indexing), emits unigrams + bigrams + short full runs
 * so single-character CJK queries also match. When `fieldName` is omitted (MiniSearch query mode),
 * emits bigrams + short full runs for multi-char CJK sequences to prevent high-frequency single-char
 * false positives.
 */
export function tokenizeBilingual(text: string, fieldName?: string): string[] {
  const lower = text.toLowerCase();
  const tokens: string[] = [];
  const seen = new Set<string>();
  const includeMultiCharUnigrams = typeof fieldName === "string";

  const push = (token: string) => {
    if (token && !seen.has(token)) {
      seen.add(token);
      tokens.push(token);
    }
  };

  for (const match of lower.matchAll(ASCII_WORD_RE)) {
    push(match[0]);
  }

  for (const match of lower.matchAll(HAN_RUN_RE)) {
    const run = match[0];
    const chars = Array.from(run);
    if (chars.length === 1) {
      push(chars[0]!);
      continue;
    }
    if (chars.length <= 6) {
      push(run);
    }
    for (let i = 0; i < chars.length; i++) {
      if (includeMultiCharUnigrams) {
        push(chars[i]!);
      }
      if (i + 1 < chars.length) {
        push(`${chars[i]!}${chars[i + 1]!}`);
      }
    }
  }

  return tokens;
}
