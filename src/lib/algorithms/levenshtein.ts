import type { DpResult } from '../types';
import { buildStats, matrixBounds } from './stats';

/**
 * Levenshtein edit distance — the minimum number of single-base
 * insertions, deletions and substitutions that turn one sequence into the
 * other. Unit costs, so the final cell holds the distance itself.
 */
export function levenshtein(reference: string, query: string): DpResult {
  const t0 = performance.now();
  const m = reference.length;
  const n = query.length;
  const width = n + 1;
  const values = new Int32Array((m + 1) * width);

  for (let j = 0; j <= n; j += 1) values[j] = j;
  for (let i = 0; i <= m; i += 1) values[i * width] = i;

  let operations = 0;

  for (let i = 1; i <= m; i += 1) {
    const row = i * width;
    const prevRow = (i - 1) * width;
    const base = reference[i - 1];
    for (let j = 1; j <= n; j += 1) {
      const cost = base === query[j - 1] ? 0 : 1;
      const diag = values[prevRow + j - 1] + cost;
      const up = values[prevRow + j] + 1;
      const left = values[row + j - 1] + 1;
      values[row + j] = Math.min(diag, up, left);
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
    const cost = i > 0 && j > 0 && reference[i - 1] === query[j - 1] ? 0 : 1;

    if (i > 0 && j > 0 && current === values[(i - 1) * width + (j - 1)] + cost) {
      alignedReference = reference[i - 1] + alignedReference;
      alignedQuery = query[j - 1] + alignedQuery;
      i -= 1;
      j -= 1;
    } else if (i > 0 && current === values[(i - 1) * width + j] + 1) {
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
    algorithm: 'levenshtein',
    matrix: { rows: m + 1, cols: n + 1, values, ...bounds },
    path,
    alignedReference,
    alignedQuery,
    region: { startReference: 0, endReference: m, startQuery: 0, endQuery: n },
    stats: buildStats(alignedReference, alignedQuery),
    score: values[m * width + n],
    scoreLabel: 'Edit distance',
    elapsedMs: performance.now() - t0,
    cellsComputed: (m + 1) * (n + 1),
    operations,
  };
}
