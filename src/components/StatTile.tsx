interface StatTileProps {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  tone?: 'plain' | 'cyan' | 'gold';
}

export default function StatTile({ label, value, unit, hint, tone = 'plain' }: StatTileProps) {
  return (
    <div className={`stat-tile stat-tile--${tone}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">
        {value}
        {unit && <small>{unit}</small>}
      </span>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}
