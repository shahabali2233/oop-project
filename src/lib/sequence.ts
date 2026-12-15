const VALID = /[ACGTN]/g;

/** Uppercase a raw string and keep only unambiguous nucleotide symbols. */
export function sanitizeSequence(raw: string): string {
  return raw.toUpperCase().replace(/[^ACGTN]/g, '');
}

/** Read the first FASTA record and return its sequence. */
export function parseFasta(raw: string): string {
  const lines = raw.split(/\r?\n/);
  const body: string[] = [];
  let started = false;
  for (const line of lines) {
    if (line.startsWith('>')) {
      if (started) break;
      started = true;
      continue;
    }
    body.push(line);
  }
  return sanitizeSequence(body.join(''));
}

/** Number of characters that will be dropped by sanitisation (ignoring whitespace). */
export function invalidBaseCount(raw: string): number {
  const withoutSpace = raw.replace(/\s|>.*$/gm, '');
  const kept = withoutSpace.toUpperCase().match(VALID)?.length ?? 0;
  return Math.max(0, withoutSpace.length - kept);
}

export function gcContent(sequence: string): number {
  if (!sequence.length) return 0;
  const gc = sequence.match(/[GC]/g)?.length ?? 0;
  return (gc / sequence.length) * 100;
}

const BASES = ['A', 'C', 'G', 'T'] as const;

export function randomSequence(length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += BASES[Math.floor(Math.random() * BASES.length)];
  }
  return out;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}
