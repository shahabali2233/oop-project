import type { SearchResult } from '../types';

/**
 * Knuth–Morris–Pratt — linear-time exact pattern search. The failure table
 * (longest proper prefix that is also a suffix) lets the scan skip text it has
 * already matched, so the text pointer never moves backwards.
 */
export function kmp(text: string, pattern: string): SearchResult {
  const t0 = performance.now();
  const occurrences: number[] = [];
  const lps = new Array<number>(pattern.length).fill(0);
  let comparisons = 0;

  if (!pattern.length) {
    return {
      kind: 'search',
      algorithm: 'kmp',
      lps,
      occurrences,
      comparisons,
      elapsedMs: performance.now() - t0,
      operations: 0,
      stats: { matches: 0, mismatches: 0, gaps: 0, alignedLength: text.length, identity: 0, mutations: 0 },
      score: 0,
      scoreLabel: 'Occurrences',
    };
  }

  let len = 0;
  for (let i = 1; i < pattern.length; ) {
    comparisons += 1;
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      i += 1;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i += 1;
    }
  }

  let j = 0;
  for (let i = 0; i < text.length; i += 1) {
    while (j > 0 && text[i] !== pattern[j]) {
      j = lps[j - 1];
      comparisons += 1;
    }
    comparisons += 1;
    if (text[i] === pattern[j]) j += 1;
    if (j === pattern.length) {
      occurrences.push(i - pattern.length + 1);
      j = lps[j - 1];
    }
  }

  const covered = occurrences.length * pattern.length;

  return {
    kind: 'search',
    algorithm: 'kmp',
    lps,
    occurrences,
    comparisons,
    elapsedMs: performance.now() - t0,
    operations: pattern.length + text.length,
    stats: {
      matches: covered,
      mismatches: 0,
      gaps: 0,
      alignedLength: text.length,
      identity: text.length ? (covered / text.length) * 100 : 0,
      mutations: 0,
    },
    score: occurrences.length,
    scoreLabel: 'Occurrences',
  };
}
