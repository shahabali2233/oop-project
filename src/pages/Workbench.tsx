import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SequencePanel from '../components/SequencePanel';
import ComplexityGauge from '../components/ComplexityGauge';
import { ALGORITHMS, algorithmMeta, estimateComplexity, runAnalysis } from '../lib/algorithms';
import { SPECIMENS } from '../lib/specimens';
import { randomSequence, sanitizeSequence } from '../lib/sequence';
import { useAnalysis } from '../context/AnalysisContext';
import type { AlgorithmId } from '../lib/types';
import '../styles/workbench.css';

const MAX_BASES = 600;

interface ScoringFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

function ScoringField({ label, value, onChange }: ScoringFieldProps) {
  return (
    <label className="scoring-field">
      <span className="mono-label">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={-10}
        max={10}
        step={1}
        value={value}
        onChange={(event) => {
          const next = Number(event.target.value);
          onChange(Number.isFinite(next) ? Math.max(-10, Math.min(10, next)) : 0);
        }}
      />
    </label>
  );
}

export default function Workbench() {
  const navigate = useNavigate();
  const { draft, setDraft, setAnalysis } = useAnalysis();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const reference = sanitizeSequence(draft.reference);
  const query = sanitizeSequence(draft.query);
  const meta = algorithmMeta(draft.algorithm);
  const estimate = estimateComplexity(reference.length, query.length, draft.algorithm);
  const isDp = draft.algorithm !== 'kmp';

  const run = () => {
    if (!reference.length) {
      setError('Add a reference sequence — or load a curated specimen below.');
      return;
    }
    if (!query.length) {
      setError('Add a query sequence to compare against the reference.');
      return;
    }
    if (reference.length > MAX_BASES || query.length > MAX_BASES) {
      setError(`Each sequence must be ${MAX_BASES} bases or fewer.`);
      return;
    }

    setError(null);
    setBusy(true);

    window.setTimeout(() => {
      const result = runAnalysis(reference, query, draft.algorithm, draft.scoring);
      setAnalysis({
        reference,
        query,
        algorithm: draft.algorithm,
        scoring: draft.scoring,
        result,
      });
      setBusy(false);
      navigate('/results');
    }, 80);
  };

  const loadSpecimen = (id: string) => {
    const specimen = SPECIMENS.find((item) => item.id === id);
    if (!specimen) return;
    setError(null);
    setDraft({
      reference: specimen.reference,
      query: specimen.query,
      algorithm: specimen.algorithm,
    });
  };

  const loadRandomPair = () => {
    const base = randomSequence(120);
    const mutated = base
      .split('')
      .map((base_) => (Math.random() < 0.08 ? 'ACGT'[Math.floor(Math.random() * 4)] : base_))
      .join('');
    setError(null);
    setDraft({ reference: base, query: mutated, algorithm: 'smith-waterman' });
  };

  return (
    <div className="page workbench">
      <div className="wrap">
        <header className="page-head">
          <span className="eyebrow">Algorithmic workbench</span>
          <h1>Sequence input lab</h1>
          <p className="page-sub">
            Two sequences, one lattice. Choose an algorithm, tune the scoring model, and watch the
            complexity estimate respond before a single cell is computed.
          </p>
        </header>

        <div className="specimen-row">
          <span className="mono-label">Curated specimens</span>
          <div className="specimen-chips">
            {SPECIMENS.map((specimen) => (
              <button
                key={specimen.id}
                type="button"
                className="chip chip--specimen"
                onClick={() => loadSpecimen(specimen.id)}
              >
                <b>{specimen.name}</b>
                <span>{specimen.note}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lab-grid">
          <SequencePanel
            index="01"
            role="Reference"
            title="Reference strand"
            description="The control sequence. It stays fixed while every query position is scored against it."
            value={draft.reference}
            onChange={(value) => setDraft({ reference: value })}
            onCommit={() => setDraft({ reference: sanitizeSequence(draft.reference) })}
            placeholder="ATGGTGCATCTGACTCCTGAGGAGAAGTCT…"
            maxLength={MAX_BASES}
            tone="reference"
          />

          <div className="lab-spine" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <SequencePanel
            index="02"
            role="Query"
            title="Query strand"
            description={
              isDp
                ? 'The variable sequence. Each cell of the lattice pairs one reference base with one query base.'
                : 'The pattern. KMP scans the reference once and reports every exact occurrence.'
            }
            value={draft.query}
            onChange={(value) => setDraft({ query: value })}
            onCommit={() => setDraft({ query: sanitizeSequence(draft.query) })}
            placeholder="ATGGTGCATCTGACTCCTGAGGAGAAGTCT…"
            maxLength={MAX_BASES}
            tone="query"
          />
        </div>

        <div className="config-grid">
          <section className="config-main panel">
            <header className="config-head">
              <span className="mono-label">03 / Algorithm</span>
              <h2>Choose the search</h2>
            </header>

            <div className="algo-options" role="radiogroup" aria-label="Matching algorithm">
              {ALGORITHMS.map((algorithm) => (
                <label
                  key={algorithm.id}
                  className={`algo-option${draft.algorithm === algorithm.id ? ' is-selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="algorithm"
                    value={algorithm.id}
                    checked={draft.algorithm === algorithm.id}
                    onChange={() => setDraft({ algorithm: algorithm.id as AlgorithmId })}
                  />
                  <span className="algo-option-body">
                    <span className="algo-option-name">{algorithm.name}</span>
                    <span className="algo-option-tag">{algorithm.tag}</span>
                  </span>
                  <span className="algo-option-meta">
                    {algorithm.time} · {algorithm.space}
                  </span>
                </label>
              ))}
            </div>

            {isDp ? (
              <div className="scoring">
                <span className="mono-label">04 / Scoring model</span>
                <div className="scoring-fields">
                  <ScoringField
                    label="Match"
                    value={draft.scoring.match}
                    onChange={(match) => setDraft({ scoring: { ...draft.scoring, match } })}
                  />
                  <ScoringField
                    label="Mismatch"
                    value={draft.scoring.mismatch}
                    onChange={(mismatch) => setDraft({ scoring: { ...draft.scoring, mismatch } })}
                  />
                  <ScoringField
                    label="Gap"
                    value={draft.scoring.gap}
                    onChange={(gap) => setDraft({ scoring: { ...draft.scoring, gap } })}
                  />
                </div>
                <p className="config-note">
                  A gap of {draft.scoring.gap} charges every insertion or deletion; a mismatch of{' '}
                  {draft.scoring.mismatch} prices a single-base substitution.
                </p>
              </div>
            ) : (
              <p className="config-note config-note--boxed">
                KMP is an exact search: the query is the pattern and the reference is the text, so
                no scoring model applies.
              </p>
            )}

            <div className="run-bar">
              <button
                type="button"
                className="btn btn--primary btn--mono"
                onClick={run}
                disabled={busy}
              >
                {busy ? 'Computing…' : 'Run analysis_'}
              </button>
              <button type="button" className="btn btn--ghost btn--mono" onClick={loadRandomPair}>
                Random pair
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--mono"
                onClick={() => {
                  setDraft({ reference: '', query: '' });
                  setError(null);
                }}
              >
                Reset
              </button>
            </div>

            {error && (
              <p className="run-error" role="alert">
                {error}
              </p>
            )}
            {!error && !isDp && query.length > reference.length && query.length > 0 && (
              <p className="field-note field-note--warn">
                The pattern is longer than the reference, so no exact occurrence can exist.
              </p>
            )}
          </section>

          <ComplexityGauge estimate={estimate} time={meta.time} space={meta.space} />
        </div>
      </div>
    </div>
  );
}
