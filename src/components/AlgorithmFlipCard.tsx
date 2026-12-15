import { useState } from 'react';
import type { AlgorithmMeta } from '../lib/types';

interface AlgorithmFlipCardProps {
  meta: AlgorithmMeta;
  index: number;
}

export default function AlgorithmFlipCard({ meta, index }: AlgorithmFlipCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <article className={`flip-card${flipped ? ' is-flipped' : ''}`}>
      <div className="flip-card-inner">
        <div className="flip-face flip-face--front" aria-hidden={flipped}>
          <span className="mono-label">
            {String(index + 1).padStart(2, '0')} · {meta.tag}
          </span>
          <h3>{meta.name}</h3>
          <p>{meta.summary}</p>
          <dl className="flip-metrics">
            <div>
              <dt>Time</dt>
              <dd>{meta.time}</dd>
            </div>
            <div>
              <dt>Space</dt>
              <dd>{meta.space}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="btn btn--outline btn--mono"
            aria-pressed={flipped}
            tabIndex={flipped ? -1 : 0}
            onClick={() => setFlipped(true)}
          >
            View pseudo-code
          </button>
        </div>

        <div className="flip-face flip-face--back" aria-hidden={!flipped}>
          <span className="mono-label">Pseudo-code</span>
          <pre className="pseudo">{meta.pseudo.join('\n')}</pre>
          <p className="flip-note">{meta.application}</p>
          <button
            type="button"
            className="btn btn--outline btn--mono"
            aria-pressed={flipped}
            tabIndex={flipped ? 0 : -1}
            onClick={() => setFlipped(false)}
          >
            Back to overview
          </button>
        </div>
      </div>
    </article>
  );
}
