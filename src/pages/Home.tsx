import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HelixCanvas from '../components/HelixCanvas';
import AlignmentMatrix from '../components/AlignmentMatrix';
import AlignmentView from '../components/AlignmentView';
import { ALGORITHMS, runAnalysis } from '../lib/algorithms';
import { SPECIMENS } from '../lib/specimens';
import { DEFAULT_SCORING, useAnalysis } from '../context/AnalysisContext';
import type { Specimen } from '../lib/specimens';
import '../styles/home.css';

export default function Home() {
  const navigate = useNavigate();
  const { setDraft } = useAnalysis();
  const [entry, setEntry] = useState('');
  const [hovered, setHovered] = useState<{ i: number; j: number } | null>(null);

  const demo = useMemo(() => {
    const specimen = SPECIMENS[0];
    return runAnalysis(specimen.reference, specimen.query, 'smith-waterman', DEFAULT_SCORING);
  }, []);

  const loadSpecimen = (specimen: Specimen) => {
    setDraft({
      reference: specimen.reference,
      query: specimen.query,
      algorithm: specimen.algorithm,
    });
    navigate('/workbench');
  };

  const submitEntry = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = entry.trim();
    if (trimmed) {
      setDraft({ reference: trimmed, query: '' });
      navigate('/workbench');
      return;
    }
    loadSpecimen(SPECIMENS[0]);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-canvas">
          <HelixCanvas />
        </div>

        <div className="wrap hero-inner">
          <span className="eyebrow reveal">Analysis of algorithms · sequence intelligence</span>
          <h1 className="reveal">
            Trace the code of life,
            <br />
            <em>base by base.</em>
          </h1>
          <p className="hero-sub reveal">
            Helix Lab is a precision workbench for advanced DNA sequence matching. Run
            Smith–Waterman, Needleman–Wunsch, Levenshtein and KMP side by side — then read the
            dynamic-programming lattice cell by cell.
          </p>

          <form className="terminal reveal" onSubmit={submitEntry}>
            <span className="terminal-prompt" aria-hidden="true">
              ▸
            </span>
            <label className="sr-only" htmlFor="hero-entry">
              Paste a reference DNA sequence
            </label>
            <input
              id="hero-entry"
              value={entry}
              onChange={(event) => setEntry(event.target.value)}
              placeholder="ATGGTGCATCTGACTCCTGAGGAGAAGTCT…"
              spellCheck={false}
              autoComplete="off"
            />
            <button type="submit" className="btn btn--primary btn--mono">
              Run analysis_
            </button>
          </form>

          <div className="hero-chips reveal">
            <span className="mono-label">Specimens</span>
            {SPECIMENS.map((specimen) => (
              <button
                key={specimen.id}
                type="button"
                className="chip"
                onClick={() => loadSpecimen(specimen)}
              >
                {specimen.name}
              </button>
            ))}
          </div>
        </div>

        <div className="wrap hero-meta">
          <span>4 algorithms</span>
          <span>O(n·m) lattice</span>
          <span>100% in-browser</span>
          <span>No sequence leaves the device</span>
        </div>
      </section>

      <section className="section wrap">
        <div className="section-head reveal">
          <span className="eyebrow">The helix grid</span>
          <h2>Two tracks. One lattice.</h2>
          <p>
            A matching run is a conversation between a fixed reference and a moving query. The
            interface keeps them apart on screen and joins them in the matrix.
          </p>
        </div>

        <div className="helix-grid">
          <article className="track-card reveal">
            <span className="mono-label">01 / Reference · control</span>
            <h3>The ground truth</h3>
            <p>
              Paste a strand, drop a FASTA file, or load a curated specimen. During a run the
              reference is immutable — it is the axis every query position is measured against.
            </p>
            <ul className="track-list">
              <li>ACGT · N alphabet, validated on entry</li>
              <li>Live base count and GC content</li>
              <li>Up to 600 bases per run</li>
            </ul>
          </article>

          <article className="track-card track-card--offset reveal">
            <span className="mono-label">02 / Query · variable</span>
            <h3>Every cell a hypothesis</h3>
            <p>
              The query slides against the reference. Each lattice cell scores one candidate
              pairing; the traceback returns the best path through the table — the alignment
              itself.
            </p>
            <ul className="track-list">
              <li>Local, global or exact matching</li>
              <li>Tunable match, mismatch and gap model</li>
              <li>Full traceback path visualisation</li>
            </ul>
          </article>
        </div>
      </section>

      <section className="section wrap">
        <div className="demo-grid">
          <div className="demo-copy reveal">
            <span className="eyebrow">Live specimen</span>
            <h2>Watch the lattice settle.</h2>
            <p>
              This matrix is computed in your browser as the page loads — 94 × 94 cells for a
              93 bp β-globin reference against its codon-6 variant. Hover any cell to read its
              score.
            </p>
            <dl className="demo-stats">
              <div>
                <dt>Identity</dt>
                <dd>{demo.stats.identity.toFixed(1)}%</dd>
              </div>
              <div>
                <dt>Mutations</dt>
                <dd>{demo.stats.mutations}</dd>
              </div>
              <div>
                <dt>Score</dt>
                <dd>{demo.score}</dd>
              </div>
              <div>
                <dt>Cells</dt>
                <dd>{demo.kind === 'dp' ? demo.cellsComputed : demo.operations}</dd>
              </div>
            </dl>
            <Link className="btn btn--primary btn--mono" to="/workbench">
              Open the workbench
            </Link>
          </div>

          <div className="demo-panel panel reveal">
            <header className="demo-panel-head">
              <span className="mono-label">Smith–Waterman · local alignment</span>
              <span className="mono-label demo-cell">
                {hovered ? `S(${hovered.i}, ${hovered.j})` : 'traceback in cyan'}
              </span>
            </header>

            {demo.kind === 'dp' && (
              <>
                <AlignmentMatrix
                  matrix={demo.matrix}
                  path={demo.path}
                  hovered={hovered}
                  onHover={setHovered}
                  maxSize={400}
                  summary={`Dynamic programming matrix for a 93 base reference and query. Best local score ${demo.score}.`}
                />
                <div className="demo-align">
                  <AlignmentView
                    alignedReference={demo.alignedReference.slice(0, 50)}
                    alignedQuery={demo.alignedQuery.slice(0, 50)}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="section-head reveal">
          <span className="eyebrow">Algorithm constellation</span>
          <h2>Four ways to measure a match.</h2>
          <p>
            Each algorithm answers a different question about the same two strands — and each pays
            for that answer in time and memory.
          </p>
        </div>

        <div className="algo-grid">
          {ALGORITHMS.map((algorithm) => (
            <Link to="/library" className="algo-card reveal" key={algorithm.id}>
              <span className="mono-label">{algorithm.tag}</span>
              <h3>{algorithm.name}</h3>
              <p>{algorithm.summary}</p>
              <div className="algo-foot">
                <span>{algorithm.time}</span>
                <span>{algorithm.space}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="band">
        <div className="wrap band-inner">
          <div className="reveal">
            <b>O(n·m)</b>
            <span>cells traced per alignment</span>
          </div>
          <div className="reveal">
            <b>4</b>
            <span>algorithms in one workbench</span>
          </div>
          <div className="reveal">
            <b>0</b>
            <span>sequences uploaded to a server</span>
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="cta-panel reveal">
          <div>
            <span className="eyebrow">Begin</span>
            <h2>Start with a sequence.</h2>
            <p>
              Load a specimen or paste your own strand — the first lattice cell is one click away.
            </p>
          </div>
          <div className="cta-actions">
            <Link className="btn btn--primary btn--mono" to="/workbench">
              Run analysis
            </Link>
            <Link className="btn btn--ghost btn--mono" to="/library">
              Read the archive
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
