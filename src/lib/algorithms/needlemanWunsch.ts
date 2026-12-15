import type { DpResult, Scoring } from '../types';
import { buildStats, matrixBounds } from './stats';

/**
 * Needleman–Wunsch — optimal global alignment of two sequences by dynamic
 * programming. Every cell scores the best alignment of the prefixes ending at
 * that position; the traceback walks from the final cell back to the origin.
 */
export function needlemanWunsch(reference: string, query: string, scoring: Scoring): DpResult {
  const t0 = performance.now();
  const m = reference.length;
  const n = query.length;
  const width = n + 1;
  const values = new Int32Array((m + 1) * width);

  for (let j = 0; j <= n; j += 1) values[j] = scoring.gap * j;
  for (let i = 0; i <= m; i += 1) values[i * width] = scoring.gap * i;

  let operations = 0;

  for (let i = 1; i <= m; i += 1) {
    const row = i * width;
    const prevRow = (i - 1) * width;
    const base = reference[i - 1];
    for (let j = 1; j <= n; j += 1) {
      const diag = values[prevRow + j - 1] + (base === query[j - 1] ? scoring.match : scoring.mismatch);
      const up = values[prevRow + j] + scoring.gap;
      const left = values[row + j - 1] + scoring.gap;
      values[row + j] = Math.max(diag, up, left);
      operations += 3;
    }
  }

  const path: Array<[number, number]> = [];
  let alignedReference = '';
  let alignedQuery = '';
  let i = m;
  let j = n;
  path.push([i, j]);

  while (i > 0 || j > 0) {
    const current = values[i * width + j];
    const substitution = i > 0 && j > 0 && reference[i - 1] === query[j - 1] ? scoring.match : scoring.mismatch;

    if (i > 0 && j > 0 && current === values[(i - 1) * width + (j - 1)] + substitution) {
      alignedReference = reference[i - 1] + alignedReference;
      alignedQuery = query[j - 1] + alignedQuery;
      i -= 1;
      j -= 1;
    } else if (i > 0 && current === values[(i - 1) * width + j] + scoring.gap) {
      alignedReference = reference[i - 1] + alignedReference;
      alignedQuery = `-${alignedQuery}`;
      i -= 1;
    } else {
      alignedReference = `-${alignedReference}`;
      alignedQuery = query[j - 1] + alignedQuery;
      j -= 1;
    }
    path.push([i, j]);
  }

  path.reverse();
  const bounds = matrixBounds(values);

  return {
    kind: 'dp',
    algorithm: 'needleman-wunsch',
    matrix: { rows: m + 1, cols: n + 1, values, ...bounds },
    path,
    alignedReference,
    alignedQuery,
    region: { startReference: 0, endReference: m, startQuery: 0, endQuery: n },
    stats: buildStats(alignedReference, alignedQuery),
    score: values[m * width + n],
    scoreLabel: 'Alignment score',
    elapsedMs: performance.now() - t0,
    cellsComputed: (m + 1) * (n + 1),
    operations,
  };
}
