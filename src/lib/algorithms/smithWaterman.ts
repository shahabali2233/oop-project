import type { DpResult, Scoring } from '../types';
import { buildStats, matrixBounds } from './stats';

/**
 * Smith–Waterman — local alignment. The lattice never drops below zero, so a
 * mismatch simply restarts the score. The traceback begins at the highest cell
 * in the table and stops when it reaches a zero.
 */
export function smithWaterman(reference: string, query: string, scoring: Scoring): DpResult {
  const t0 = performance.now();
  const m = reference.length;
  const n = query.length;
  const width = n + 1;
  const values = new Int32Array((m + 1) * width);

  let operations = 0;
  let best = 0;
  let bestI = 0;
  let bestJ = 0;

  for (let i = 1; i <= m; i += 1) {
    const row = i * width;
    const prevRow = (i - 1) * width;
    const base = reference[i - 1];
    for (let j = 1; j <= n; j += 1) {
      const diag = values[prevRow + j - 1] + (base === query[j - 1] ? scoring.match : scoring.mismatch);
      const up = values[prevRow + j] + scoring.gap;
      const left = values[row + j - 1] + scoring.gap;
      const score = Math.max(0, diag, up, left);
      values[row + j] = score;
      operations += 3;
      if (score > best) {
        best = score;
        bestI = i;
        bestJ = j;
      }
    }
  }

  const path: Array<[number, number]> = [];
  let alignedReference = '';
  let alignedQuery = '';
  let i = bestI;
  let j = bestJ;
  const endReference = bestI;
  const endQuery = bestJ;

  while (i > 0 && j > 0 && values[i * width + j] > 0) {
    path.push([i, j]);
    const current = values[i * width + j];
    const substitution = reference[i - 1] === query[j - 1] ? scoring.match : scoring.mismatch;

    if (current === values[(i - 1) * width + (j - 1)] + substitution) {
      alignedReference = reference[i - 1] + alignedReference;
      alignedQuery = query[j - 1] + alignedQuery;
      i -= 1;
      j -= 1;
    } else if (current === values[(i - 1) * width + j] + scoring.gap) {
      alignedReference = reference[i - 1] + alignedReference;
      alignedQuery = `-${alignedQuery}`;
      i -= 1;
    } else {
      alignedReference = `-${alignedReference}`;
      alignedQuery = query[j - 1] + alignedQuery;
      j -= 1;
    }
  }

  path.push([i, j]);
  path.reverse();
  const bounds = matrixBounds(values);

  return {
    kind: 'dp',
    algorithm: 'smith-waterman',
    matrix: { rows: m + 1, cols: n + 1, values, ...bounds },
    path,
    alignedReference,
    alignedQuery,
    region: { startReference: i, endReference, startQuery: j, endQuery },
    stats: buildStats(alignedReference, alignedQuery),
    score: best,
    scoreLabel: 'Local score',
    elapsedMs: performance.now() - t0,
    cellsComputed: (m + 1) * (n + 1),
    operations,
  };
}
