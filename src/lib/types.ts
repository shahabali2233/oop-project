export type AlgorithmId = 'needleman-wunsch' | 'smith-waterman' | 'levenshtein' | 'kmp';

export interface Scoring {
  match: number;
  mismatch: number;
  gap: number;
}

export interface AlignStats {
  matches: number;
  mismatches: number;
  gaps: number;
  alignedLength: number;
  identity: number;
  mutations: number;
}

export interface Matrix {
  /** rows = reference length + 1 (the empty prefix is row 0) */
  rows: number;
  /** cols = query length + 1 (the empty prefix is column 0) */
  cols: number;
  values: Int32Array;
  min: number;
  max: number;
}

export interface DpResult {
  kind: 'dp';
  algorithm: Exclude<AlgorithmId, 'kmp'>;
  matrix: Matrix;
  /** Traceback path as [row, col] cell coordinates, start → end. */
  path: Array<[number, number]>;
  alignedReference: string;
  alignedQuery: string;
  region: {
    startReference: number;
    endReference: number;
    startQuery: number;
    endQuery: number;
  };
  stats: AlignStats;
  score: number;
  scoreLabel: string;
  elapsedMs: number;
  cellsComputed: number;
  operations: number;
}

export interface SearchResult {
  kind: 'search';
  algorithm: 'kmp';
  /** Longest proper prefix-suffix table for the pattern. */
  lps: number[];
  /** 0-based start offsets of every occurrence of the pattern in the text. */
  occurrences: number[];
  comparisons: number;
  elapsedMs: number;
  operations: number;
  stats: AlignStats;
  score: number;
  scoreLabel: string;
}

export type AnalysisResult = DpResult | SearchResult;

export interface AnalysisPayload {
  reference: string;
  query: string;
  algorithm: AlgorithmId;
  scoring: Scoring;
  result: AnalysisResult;
}

export interface AlgorithmMeta {
  id: AlgorithmId;
  name: string;
  tag: string;
  time: string;
  space: string;
  summary: string;
  application: string;
  pseudo: string[];
}
