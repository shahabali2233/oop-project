import { Link } from 'react-router-dom';
import AlgorithmFlipCard from '../components/AlgorithmFlipCard';
import ComplexityChart from '../components/ComplexityChart';
import { ALGORITHMS } from '../lib/algorithms';
import '../styles/library.css';

export default function Library() {
  return (
    <div className="page library">
      <header className="library-hero">
        <div className="wrap">
          <span className="eyebrow">Complexity archive</span>
          <h1>The mathematics behind the match.</h1>
          <p className="library-lede">
            Sequence matching is a search problem dressed as biology. Every algorithm in this
            archive answers the same question — where do these two strands agree? — and each pays a
            different price in time and memory for the precision it offers.
          </p>
        </div>
      </header>

      <section className="section wrap">
        <div className="chart-panel">
          <ComplexityChart />
        </div>
      </section>

      <section className="section wrap">
        <div className="section-head section-head--compact">
          <span className="eyebrow eyebrow--dark">Algorithm cards</span>
          <h2>Flip for the pseudo-code.</h2>
          <p>Each card carries its recurrence, its complexity and where it is used in practice.</p>
        </div>

        <div className="flip-grid">
          {ALGORITHMS.map((meta, index) => (
            <AlgorithmFlipCard key={meta.id} meta={meta} index={index} />
          ))}
        </div>
      </section>

      <section className="section wrap">
        <div className="table-panel">
          <table>
            <caption className="sr-only">Complexity comparison of the four algorithms</caption>
            <thead>
              <tr>
                <th scope="col">Algorithm</th>
                <th scope="col">Question answered</th>
                <th scope="col">Time</th>
                <th scope="col">Space</th>
                <th scope="col">Traceback</th>
              </tr>
            </thead>
            <tbody>
              {ALGORITHMS.map((algorithm) => (
                <tr key={algorithm.id}>
                  <th scope="row">{algorithm.name}</th>
                  <td>{algorithm.tag}</td>
                  <td className="mono-cell">{algorithm.time}</td>
                  <td className="mono-cell">{algorithm.space}</td>
                  <td>{algorithm.id === 'kmp' ? 'not applicable' : 'full path'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="library-note">
          <h2>Reading the lattice</h2>
          <p>
            A dynamic-programming alignment fills an (m + 1) × (n + 1) table, one cell per pair of
            prefixes. Cell <code>S(i, j)</code> holds the best score achievable for the first{' '}
            <em>i</em> reference bases against the first <em>j</em> query bases. Because every cell
            depends only on its three neighbours, the table can be filled in a single pass — and
            read backwards to recover the alignment itself.
          </p>
          <p>
            The scoring model is the whole argument. Raise the match reward and the traceback
            prefers long identical runs; deepen the gap penalty and it refuses to open a gap unless
            the surrounding match is worth more than the penalty. Smith–Waterman adds one more
            rule: a cell never drops below zero, which is what turns a global fit into a local one.
          </p>
          <p>
            KMP sits outside that family. It does not score anything — it pre-computes a failure
            table for the pattern so that a mismatch never forces a rescan, which is why its cost
            stays linear in the length of the text.
          </p>
        </div>

        <div className="library-actions">
          <Link className="btn btn--primary btn--mono" to="/workbench">
            Run an analysis
          </Link>
          <Link className="btn btn--outline btn--mono" to="/results">
            See the last matrix
          </Link>
        </div>
      </section>
    </div>
  );
}
