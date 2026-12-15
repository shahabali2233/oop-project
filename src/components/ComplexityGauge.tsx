import { formatNumber } from '../lib/sequence';
import type { ComplexityEstimate } from '../lib/algorithms';

interface ComplexityGaugeProps {
  estimate: ComplexityEstimate;
  time: string;
  space: string;
}

const CEILING = 400_000;

function fill(value: number): number {
  if (value <= 0) return 0;
  return Math.min(100, (Math.log10(value + 1) / Math.log10(CEILING)) * 100);
}

export default function ComplexityGauge({ estimate, time, space }: ComplexityGaugeProps) {
  return (
    <aside className="gauge panel" aria-live="polite">
      <header className="gauge-head">
        <span className="mono-label">Complexity estimate</span>
        <span className={`gauge-shape gauge-shape--${estimate.shape}`}>
          {estimate.shape === 'linear' ? 'linear' : 'quadratic'}
        </span>
      </header>

      <div className="gauge-metric">
        <div className="gauge-row">
          <span className="mono-label">Lattice cells</span>
          <span className="gauge-value">{formatNumber(estimate.cells)}</span>
        </div>
        <div className="gauge-bar">
          <i style={{ width: `${fill(estimate.cells)}%` }} />
        </div>
      </div>

      <div className="gauge-metric">
        <div className="gauge-row">
          <span className="mono-label">Scoring operations</span>
          <span className="gauge-value">{formatNumber(estimate.operations)}</span>
        </div>
        <div className="gauge-bar">
          <i style={{ width: `${fill(estimate.operations)}%` }} />
        </div>
      </div>

      <div className="gauge-metric">
        <div className="gauge-row">
          <span className="mono-label">Peak memory</span>
          <span className="gauge-value">
            {estimate.memoryKb < 1024
              ? `${estimate.memoryKb.toFixed(1)} KB`
              : `${(estimate.memoryKb / 1024).toFixed(2)} MB`}
          </span>
        </div>
        <div className="gauge-bar">
          <i style={{ width: `${fill(estimate.memoryKb * 1024)}%` }} />
        </div>
      </div>

      <footer className="gauge-foot">
        <div>
          <span className="mono-label">Time</span>
          <b>{time}</b>
        </div>
        <div>
          <span className="mono-label">Space</span>
          <b>{space}</b>
        </div>
      </footer>
    </aside>
  );
}
