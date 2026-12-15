interface SequenceRulerProps {
  length: number;
  tone?: 'dark' | 'light';
}

/** The nucleotide ruler: a base-pair axis with a tick every ten positions. */
export default function SequenceRuler({ length, tone = 'light' }: SequenceRulerProps) {
  const ticks: number[] = [];
  const step = length > 200 ? 50 : length > 80 ? 20 : 10;
  for (let i = 0; i <= length; i += step) ticks.push(i);

  return (
    <div className={`ruler ruler--${tone}`} aria-hidden="true">
      <div className="ruler-line" />
      {ticks.map((tick) => (
        <span key={tick} className="ruler-tick" style={{ left: `${(tick / Math.max(length, 1)) * 100}%` }}>
          {tick}
        </span>
      ))}
    </div>
  );
}
