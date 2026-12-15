const WIDTH = 680;
const HEIGHT = 330;
const PAD = { left: 62, right: 18, top: 26, bottom: 42 };
const MAX_BASES = 600;
const MAX_LOG = 7; // 10^7 operations

const plotWidth = WIDTH - PAD.left - PAD.right;
const plotHeight = HEIGHT - PAD.top - PAD.bottom;

const x = (bases: number) => PAD.left + (bases / MAX_BASES) * plotWidth;
const y = (operations: number) =>
  PAD.top + plotHeight - (Math.log10(Math.max(operations, 1)) / MAX_LOG) * plotHeight;

function curve(operations: (bases: number) => number): string {
  const points: string[] = [];
  for (let bases = 0; bases <= MAX_BASES; bases += 10) {
    points.push(`${x(bases).toFixed(1)},${y(operations(bases)).toFixed(1)}`);
  }
  return `M${points.join(' L')}`;
}

const dpCurve = curve((n) => 3 * (n + 1) * (n + 1));
const kmpCurve = curve((n) => 2 * n + 2);

const DECADES = [1, 10, 100, 1000, 10_000, 100_000, 1_000_000, 10_000_000];
const X_TICKS = [0, 150, 300, 450, 600];

export default function ComplexityChart() {
  return (
    <figure className="chart">
      <figcaption>
        <span className="mono-label mono-label--dark">Operations vs sequence length</span>
        <h3>Why the lattice costs what it costs</h3>
        <p>
          Every dynamic-programming cell costs three scoring operations. KMP scans the same input in
          a single pass, which is why the linear curve stays flat on a logarithmic axis.
        </p>
      </figcaption>

      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Logarithmic chart comparing the quadratic operations of a dynamic-programming alignment with the linear scan of KMP as sequence length grows from zero to six hundred bases.">
        <defs>
          <linearGradient id="dpFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00F2FF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#00F2FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {DECADES.map((value) => (
          <g key={value}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(value)}
              y2={y(value)}
              stroke="#CBD5E1"
              strokeWidth="1"
              strokeDasharray={value === 1 ? undefined : '3 5'}
            />
            <text x={PAD.left - 10} y={y(value) + 3} textAnchor="end" className="chart-axis">
              {value >= 1000 ? `10^${Math.log10(value)}` : value}
            </text>
          </g>
        ))}

        {X_TICKS.map((value) => (
          <g key={value}>
            <line x1={x(value)} x2={x(value)} y1={PAD.top} y2={PAD.top + plotHeight} stroke="#E2E8F0" strokeWidth="1" />
            <text x={x(value)} y={HEIGHT - 18} textAnchor="middle" className="chart-axis">
              {value}
            </text>
          </g>
        ))}

        <path d={`${dpCurve} L${x(MAX_BASES)},${y(1)} L${x(0)},${y(1)} Z`} fill="url(#dpFill)" />
        <path d={dpCurve} fill="none" stroke="#0E7490" strokeWidth="2.5" strokeLinecap="round" />
        <path d={kmpCurve} fill="none" stroke="#B45309" strokeWidth="2.5" strokeDasharray="7 5" strokeLinecap="round" />

        <text x={x(MAX_BASES) - 4} y={y(3 * 601 * 601) - 12} textAnchor="end" className="chart-label">
          O(n·m) DP lattice
        </text>
        <text x={x(MAX_BASES) - 4} y={y(2 * 601) - 12} textAnchor="end" className="chart-label chart-label--gold">
          O(n+m) KMP scan
        </text>

        <text x={PAD.left + plotWidth / 2} y={HEIGHT - 2} textAnchor="middle" className="chart-axis">
          sequence length (bases)
        </text>
        <text
          x={14}
          y={PAD.top + plotHeight / 2}
          textAnchor="middle"
          transform={`rotate(-90 14 ${PAD.top + plotHeight / 2})`}
          className="chart-axis"
        >
          operations (log scale)
        </text>
      </svg>
    </figure>
  );
}
