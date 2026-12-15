import type { AlignStats } from '../types';

/** Derive match / mismatch / gap statistics from two aligned strings. */
export function buildStats(a: string, b: string): AlignStats {
  let matches = 0;
  let mismatches = 0;
  let gaps = 0;

  for (let k = 0; k < a.length; k += 1) {
    if (a[k] === '-' || b[k] === '-') gaps += 1;
    else if (a[k] === b[k]) matches += 1;
    else mismatches += 1;
  }

  const alignedLength = a.length;
  return {
    matches,
    mismatches,
    gaps,
    alignedLength,
    identity: alignedLength ? (matches / alignedLength) * 100 : 0,
    mutations: mismatches + gaps,
  };
}

export function matrixBounds(values: Int32Array): { min: number; max: number } {
  if (!values.length) return { min: 0, max: 0 };
  let min = Infinity;
  let max = -Infinity;
  for (let k = 0; k < values.length; k += 1) {
    const v = values[k];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return { min, max };
}
