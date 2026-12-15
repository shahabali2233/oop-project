import type { DpResult, Scoring } from '../lib/types';

interface CellInspectorProps {
  result: DpResult;
  reference: string;
  query: string;
  scoring: Scoring;
  cell: { i: number; j: number } | null;
  onPath: boolean;
}

export default function CellInspector({
  result,
  reference,
  query,
  scoring,
  cell,
  onPath,
}: CellInspectorProps) {
  const width = result.matrix.cols;
  const at = (i: number, j: number) => result.matrix.values[i * width + j];

  const header = (
    <header className="inspector-head">
      <span className="mono-label">Cell inspector</span>
      <span className="mono-label">{cell ? `S(${cell.i}, ${cell.j})` : 'idle'}</span>
    </header>
  );

  if (!cell) {
    return (
      <aside className="inspector panel" aria-live="polite">
        {header}
        <p className="inspector-hint">
          Hover any lattice cell — or focus the matrix and use the arrow keys — to read how its
          score was derived.
        </p>
      </aside>
    );
  }

  const { i, j } = cell;
  const value = at(i, j);

  if (i === 0 || j === 0) {
    return (
      <aside className="inspector panel" aria-live="polite">
        {header}
        <p className="inspector-hint">
          Boundary cell: aligning an empty prefix against {Math.max(i, j)} base
          {Math.max(i, j) === 1 ? '' : 's'} costs {value}.
        </p>
        <div className="inspector-total">
          <span className="mono-label">Score</span>
          <b>{value}</b>
        </div>
      </aside>
    );
  }

  const refBase = reference[i - 1] ?? '-';
  const queryBase = query[j - 1] ?? '-';
  const isMatch = refBase === queryBase;
  const unit = result.algorithm === 'levenshtein';
  const substitution = unit ? (isMatch ? 0 : 1) : isMatch ? scoring.match : scoring.mismatch;
  const gapCost = unit ? 1 : scoring.gap;

  const diagonal = at(i - 1, j - 1) + substitution;
  const up = at(i - 1, j) + gapCost;
  const left = at(i, j - 1) + gapCost;

  let chosen: 'diagonal' | 'up' | 'left' | 'reset';
  if (result.algorithm === 'smith-waterman') {
    chosen = value === diagonal ? 'diagonal' : value === up ? 'up' : value === left ? 'left' : 'reset';
  } else {
    chosen = value === diagonal ? 'diagonal' : value === up ? 'up' : 'left';
  }

  const rows = [
    {
      key: 'diagonal' as const,
      label: `diagonal · ${refBase} ${isMatch ? '=' : '≠'} ${queryBase}`,
      detail: `${at(i - 1, j - 1)} ${substitution >= 0 ? '+' : '−'} ${Math.abs(substitution)}`,
      value: diagonal,
    },
    {
      key: 'up' as const,
      label: `up · gap in query`,
      detail: `${at(i - 1, j)} ${gapCost >= 0 ? '+' : '−'} ${Math.abs(gapCost)}`,
      value: up,
    },
    {
      key: 'left' as const,
      label: `left · gap in reference`,
      detail: `${at(i, j - 1)} ${gapCost >= 0 ? '+' : '−'} ${Math.abs(gapCost)}`,
      value: left,
    },
  ];

  const aggregate = unit ? 'min' : 'max';

  return (
    <aside className="inspector panel" aria-live="polite">
      {header}

      <div className="inspector-pair">
        <span className="base-chip base-chip--ref">{refBase}</span>
        <span className="mono-label">
          reference {i} · query {j}
        </span>
        <span className="base-chip base-chip--query">{queryBase}</span>
      </div>

      <p className="inspector-formula mono-label">
        S({i}, {j}) = {aggregate}(
        {result.algorithm === 'smith-waterman' ? '0, ' : ''}diagonal, up, left)
      </p>

      <ul className="inspector-rows">
        {rows.map((row) => (
          <li key={row.key} className={chosen === row.key ? 'is-chosen' : undefined}>
            <span className="inspector-row-label">{row.label}</span>
            <span className="inspector-row-detail">{row.detail}</span>
            <span className="inspector-row-value">{row.value}</span>
          </li>
        ))}
        {result.algorithm === 'smith-waterman' && (
          <li className={chosen === 'reset' ? 'is-chosen' : undefined}>
            <span className="inspector-row-label">reset · local floor</span>
            <span className="inspector-row-detail">no negative scores</span>
            <span className="inspector-row-value">0</span>
          </li>
        )}
      </ul>

      <div className="inspector-total">
        <span className="mono-label">Score</span>
        <b>{value}</b>
      </div>

      <p className={`inspector-flag${onPath ? ' is-on-path' : ''}`}>
        {onPath ? 'On the traceback path' : 'Not on the optimal path'}
      </p>
    </aside>
  );
}
