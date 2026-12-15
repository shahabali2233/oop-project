import { useState } from 'react';
import { Link } from 'react-router-dom';
import AlignmentMatrix from '../components/AlignmentMatrix';
import AlignmentView from '../components/AlignmentView';
import StatTile from '../components/StatTile';
import CellInspector from '../components/CellInspector';
import { algorithmMeta } from '../lib/algorithms';
import { useAnalysis } from '../context/AnalysisContext';
import { formatNumber } from '../lib/sequence';
import '../styles/results.css';

export default function Results() {
  const { analysis } = useAnalysis();
  const [hovered, setHovered] = useState<{ i: number; j: number } | null>(null);
  const [staticMode, setStaticMode] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  if (!analysis) {
    return (
      <div className="page results">
        <div className="wrap empty-state">
          <span className="eyebrow">Comparison matrix</span>
          <h1>No analysis yet.</h1>
          <p className="page-sub">
            Run a matching pass in the workbench and the lattice, the traceback path and the full
            mutation ledger will appear here.
          </p>
          <Link className="btn btn--primary btn--mono" to="/workbench">
            Open the workbench
          </Link>
        </div>
      </div>
    );
  }

  const { result, reference, query, algorithm, scoring } = analysis;
  const meta = algorithmMeta(algorithm);

  const pathKeys = new Set(
    result.kind === 'dp' ? result.path.map(([i, j]) => `${i}:${j}`) : [],
  );
  const onPath = hovered ? pathKeys.has(`${hovered.i}:${hovered.j}`) : false;

  const diffs: Array<{ position: number; ref: string; qry: string; type: string }> = [];
  if (result.kind === 'dp') {
    for (let k = 0; k < result.alignedReference.length; k += 1) {
      const refBase = result.alignedReference[k];
      const queryBase = result.alignedQuery[k];
      if (refBase === queryBase) continue;
      const type =
        refBase === '-' ? 'insertion' : queryBase === '-' ? 'deletion' : 'substitution';
      diffs.push({ position: k + 1, ref: refBase, qry: queryBase, type });
    }
  }

  return (
    <div className="page results">
      <div className="wrap">
        <header className="page-head">
          <span className="eyebrow">Comparison matrix</span>
          <h1>Analysis output</h1>
          <p className="page-sub">
            {meta.name} · {meta.tag} · {meta.time} time, {meta.space} space. Reference{' '}
            {reference.length} bp, query {query.length} bp.
          </p>
        </header>

        <div className="metrics">
          {result.kind === 'dp' ? (
            <>
              <StatTile
                label={result.scoreLabel}
                value={String(result.score)}
                tone="cyan"
                hint={algorithm === 'levenshtein' ? 'lower is better' : 'higher is better'}
              />
              <StatTile label="Identity" value={result.stats.identity.toFixed(1)} unit="%" />
              <StatTile
                label="Mutations"
                value={String(result.stats.mutations)}
                tone={result.stats.mutations > 0 ? 'gold' : 'plain'}
                hint={`${result.stats.mismatches} substitutions · ${result.stats.gaps} gaps`}
              />
              <StatTile label="Aligned length" value={String(result.stats.alignedLength)} unit="bp" />
              <StatTile label="Computed in" value={result.elapsedMs.toFixed(2)} unit="ms" />
              <StatTile
                label="Lattice cells"
                value={formatNumber(result.cellsComputed)}
                hint={`${formatNumber(result.operations)} operations`}
              />
            </>
          ) : (
            <>
              <StatTile
                label="Occurrences"
                value={String(result.occurrences.length)}
                tone="cyan"
                hint={result.occurrences.length === 1 ? 'exact match' : 'exact matches'}
              />
              <StatTile label="Coverage" value={result.stats.identity.toFixed(1)} unit="%" />
              <StatTile label="Comparisons" value={formatNumber(result.comparisons)} />
              <StatTile label="Pattern length" value={String(query.length)} unit="bp" />
              <StatTile label="Computed in" value={result.elapsedMs.toFixed(2)} unit="ms" />
              <StatTile label="Scan steps" value={formatNumber(result.operations)} hint={`${meta.time} time`} />
            </>
          )}
        </div>

        {result.kind === 'dp' && (
          <section className="matrix-panel panel">
            <header className="matrix-head">
              <div>
                <span className="mono-label">Dynamic-programming lattice</span>
                <h2>Comparison matrix</h2>
              </div>
              <div className="matrix-tools">
                <span className="legend">
                  <span className="legend-ramp" aria-hidden="true" />
                  <span className="mono-label">
                    {result.matrix.min} → {result.matrix.max}
                  </span>
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--mono"
                  aria-pressed={staticMode}
                  onClick={() => setStaticMode((value) => !value)}
                >
                  {staticMode ? 'Static mode · on' : 'Static mode'}
                </button>
              </div>
            </header>

            <div className={`matrix-body${staticMode ? ' is-static' : ''}`}>
              <div className="matrix-frame">
                <AlignmentMatrix
                  matrix={result.matrix}
                  path={result.path}
                  hovered={hovered}
                  onHover={setHovered}
                  summary={`Dynamic programming matrix, ${result.matrix.rows - 1} by ${
                    result.matrix.cols - 1
                  } cells. Identity ${result.stats.identity.toFixed(1)} percent with ${
                    result.stats.mutations
                  } mutations.`}
                />
                <span className="matrix-scan" aria-hidden="true" />
              </div>

              <CellInspector
                result={result}
                reference={reference}
                query={query}
                scoring={scoring}
                cell={hovered}
                onPath={onPath}
              />
            </div>

            <footer className="matrix-foot">
              <span className="mono-label">x · query position</span>
              <span className="mono-label">y · reference position</span>
              <span className="mono-label">cyan · traceback path</span>
              <span className="mono-label">gold · inspected cell</span>
            </footer>
          </section>
        )}

        {result.kind === 'dp' ? (
          <section className="align-section">
            <header className="section-head section-head--compact">
              <span className="mono-label">Traceback output</span>
              <h2>Alignment</h2>
              <p>
                Reference {result.region.startReference + 1}–{result.region.endReference} · query{' '}
                {result.region.startQuery + 1}–{result.region.endQuery}
              </p>
            </header>

            <div className="identity-bar" role="img" aria-label={`${result.stats.matches} matches, ${result.stats.mismatches} mismatches and ${result.stats.gaps} gaps across the aligned region.`}>
              <span className="identity-bar-match" style={{ flex: Math.max(result.stats.matches, 0.001) }} />
              <span
                className="identity-bar-mismatch"
                style={{ flex: Math.max(result.stats.mismatches, 0.001) }}
              />
              <span className="identity-bar-gap" style={{ flex: Math.max(result.stats.gaps, 0.001) }} />
            </div>

            <AlignmentView
              alignedReference={result.alignedReference}
              alignedQuery={result.alignedQuery}
            />

            <div className="align-legend">
              <span>
                <i className="legend-dot legend-dot--match" /> match
              </span>
              <span>
                <i className="legend-dot legend-dot--mismatch" /> substitution
              </span>
              <span>
                <i className="legend-dot legend-dot--gap" /> gap
              </span>
            </div>

            <div className="ledger">
              <header className="ledger-head">
                <span className="mono-label">Mutation ledger</span>
                <span className="mono-label">
                  {diffs.length} difference{diffs.length === 1 ? '' : 's'}
                </span>
              </header>
              {diffs.length === 0 ? (
                <p className="ledger-empty">
                  No differences — the sequences are identical across the aligned region.
                </p>
              ) : (
                <ul className="ledger-list">
                  {diffs.slice(0, 24).map((diff) => (
                    <li key={`${diff.position}-${diff.type}`}>
                      <span className="mono-label">pos {diff.position}</span>
                      <span className={`ledger-pair ledger-pair--${diff.type}`}>
                        {diff.ref} → {diff.qry}
                      </span>
                      <span className="ledger-type">{diff.type}</span>
                    </li>
                  ))}
                  {diffs.length > 24 && (
                    <li className="ledger-more">and {diffs.length - 24} more…</li>
                  )}
                </ul>
              )}
            </div>
          </section>
        ) : (
          <section className="align-section">
            <header className="section-head section-head--compact">
              <span className="mono-label">Pattern hits</span>
              <h2>Occurrences</h2>
              <p>
                Every exact position where the query appears inside the reference, with the
                surrounding context.
              </p>
            </header>

            {result.occurrences.length === 0 ? (
              <p className="ledger-empty">
                No exact occurrence of the pattern exists in the reference.
              </p>
            ) : (
              <ul className="occurrence-list">
                {result.occurrences.map((start) => (
                  <li key={start}>
                    <span className="mono-label">offset {start}</span>
                    <code className="occurrence">
                      <span className="occurrence-context">
                        {reference.slice(Math.max(0, start - 8), start)}
                      </span>
                      <mark>{reference.slice(start, start + query.length)}</mark>
                      <span className="occurrence-context">
                        {reference.slice(start + query.length, start + query.length + 8)}
                      </span>
                    </code>
                  </li>
                ))}
              </ul>
            )}

            <div className="lps-panel">
              <header className="ledger-head">
                <span className="mono-label">Failure table · lps[]</span>
                <span className="mono-label">length {result.lps.length}</span>
              </header>
              <div className="lps-strip" aria-label="Longest prefix-suffix values for the pattern">
                {result.lps.map((value, index) => (
                  <span key={index} className={value > 0 ? 'is-set' : undefined}>
                    <b>{value}</b>
                    <i>{query[index] ?? '·'}</i>
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="results-actions">
          <Link className="btn btn--primary btn--mono" to="/workbench">
            New run
          </Link>
          <Link className="btn btn--ghost btn--mono" to="/library">
            Read the algorithm notes
          </Link>
        </div>
      </div>
    </div>
  );
}
