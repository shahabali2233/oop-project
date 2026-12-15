import type { AlgorithmId, AlgorithmMeta, AnalysisResult, Scoring } from '../types';
import { needlemanWunsch } from './needlemanWunsch';
import { smithWaterman } from './smithWaterman';
import { levenshtein } from './levenshtein';
import { kmp } from './kmp';

export const ALGORITHMS: AlgorithmMeta[] = [
  {
    id: 'smith-waterman',
    name: 'Smith–Waterman',
    tag: 'Local alignment',
    time: 'O(n·m)',
    space: 'O(n·m)',
    summary:
      'Scores every pair of positions, resets to zero when the score would go negative, and traces back from the highest cell. The result is the best matching region rather than a forced whole-sequence fit.',
    application:
      'Used when two sequences share a conserved domain but differ everywhere else — a regulatory motif inside a longer transcript, or a homologous exon inside an otherwise unrelated genome.',
    pseudo: [
      'S[0][j] = S[i][0] = 0',
      'for i in 1..m, j in 1..n:',
      '  S[i][j] = max(0,',
      '    S[i-1][j-1] + sub(a[i], b[j]),',
      '    S[i-1][j] + gap,',
      '    S[i][j-1] + gap)',
      'traceback from argmax(S) until a zero cell',
    ],
  },
  {
    id: 'needleman-wunsch',
    name: 'Needleman–Wunsch',
    tag: 'Global alignment',
    time: 'O(n·m)',
    space: 'O(n·m)',
    summary:
      'Aligns both sequences end to end. The first row and column are penalised by the gap model, so no position can be skipped for free and the traceback always reaches the origin.',
    application:
      'Used for sequences known to be homologous over their full length — comparing two alleles of the same gene, or a reference exon against a patient amplicon.',
    pseudo: [
      'S[i][0] = i · gap, S[0][j] = j · gap',
      'for i in 1..m, j in 1..n:',
      '  S[i][j] = max(',
      '    S[i-1][j-1] + sub(a[i], b[j]),',
      '    S[i-1][j] + gap,',
      '    S[i][j-1] + gap)',
      'traceback from (m, n) to (0, 0)',
    ],
  },
  {
    id: 'levenshtein',
    name: 'Levenshtein',
    tag: 'Edit distance',
    time: 'O(n·m)',
    space: 'O(n·m)',
    summary:
      'Counts the cheapest sequence of substitutions, insertions and deletions that turns one strand into the other. Unit costs make the final cell the edit distance itself, with no scoring model to tune.',
    application:
      'Used as a mutation budget: a distance of 1 on a 93 bp gene is a single-base variant, while a distance of 60 signals an unrelated sequence. The basis of most approximate string matching.',
    pseudo: [
      'D[i][0] = i, D[0][j] = j',
      'for i in 1..m, j in 1..n:',
      '  cost = (a[i] == b[j]) ? 0 : 1',
      '  D[i][j] = min(',
      '    D[i-1][j-1] + cost,',
      '    D[i-1][j] + 1, D[i][j-1] + 1)',
    ],
  },
  {
    id: 'kmp',
    name: 'Knuth–Morris–Pratt',
    tag: 'Exact search',
    time: 'O(n + m)',
    space: 'O(m)',
    summary:
      'Pre-processes the query into a longest-prefix-suffix table, then scans the reference once. When a mismatch occurs the table says how much of the partial match can be reused, so the text pointer never moves backwards.',
    application:
      'Used to locate exact motifs, primers or restriction sites inside a long reference — the case where quadratic alignment is unnecessary because you only need exact hits.',
    pseudo: [
      'build lps[] for the pattern (O(m))',
      'j = 0',
      'for i in 0..n-1:',
      '  while j > 0 and text[i] != pat[j]:',
      '    j = lps[j-1]',
      '  if text[i] == pat[j]: j += 1',
      '  if j == m: report i-m+1; j = lps[j-1]',
    ],
  },
];

export function algorithmMeta(id: AlgorithmId): AlgorithmMeta {
  return ALGORITHMS.find((meta) => meta.id === id) ?? ALGORITHMS[0];
}

export function runAnalysis(
  reference: string,
  query: string,
  algorithm: AlgorithmId,
  scoring: Scoring,
): AnalysisResult {
  switch (algorithm) {
    case 'needleman-wunsch':
      return needlemanWunsch(reference, query, scoring);
    case 'smith-waterman':
      return smithWaterman(reference, query, scoring);
    case 'levenshtein':
      return levenshtein(reference, query);
    case 'kmp':
      return kmp(reference, query);
    default:
      return smithWaterman(reference, query, scoring);
  }
}

export interface ComplexityEstimate {
  cells: number;
  operations: number;
  memoryKb: number;
  shape: 'quadratic' | 'linear';
}

export function estimateComplexity(
  referenceLength: number,
  queryLength: number,
  algorithm: AlgorithmId,
): ComplexityEstimate {
  if (algorithm === 'kmp') {
    const steps = referenceLength + queryLength;
    return {
      cells: steps,
      operations: steps,
      memoryKb: ((queryLength + 1) * 4) / 1024,
      shape: 'linear',
    };
  }

  const cells = (referenceLength + 1) * (queryLength + 1);
  return {
    cells,
    operations: cells * 3,
    memoryKb: (cells * 4) / 1024,
    shape: 'quadratic',
  };
}
