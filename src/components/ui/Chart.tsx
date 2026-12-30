/**
 * Token-driven charts (SVG, no chart library). Colors are CSS
 * variables, so charts re-theme automatically between light and dark
 * and there are no hard-coded hex values to maintain. Every chart
 * exposes a text summary via aria-label and visible value labels,
 * so the data is not locked inside the graphic.
 */

export type ChartDatum = { label: string; value: number };

export function BarChart({ data, ariaLabel }: { data: ChartDatum[]; ariaLabel: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const width = 640;
  const height = 260;
  const baseline = 212;
  const top = 24;
  const plotHeight = baseline - top;
  const step = width / data.length;
  const barWidth = Math.min(44, step * 0.55);

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full min-w-[440px]" role="img" aria-label={ariaLabel}>
        {[0.25, 0.5, 0.75, 1].map((fraction) => (
          <line
            key={fraction}
            x1={0}
            x2={width}
            y1={baseline - plotHeight * fraction}
            y2={baseline - plotHeight * fraction}
            stroke="var(--border-subtle)"
            strokeWidth={1}
          />
        ))}
        <line x1={0} x2={width} y1={baseline} y2={baseline} stroke="var(--border-strong)" strokeWidth={1} />
        {data.map((datum, index) => {
          const barHeight = (datum.value / max) * plotHeight;
          const x = step * index + (step - barWidth) / 2;
          const y = baseline - barHeight;
          return (
            <g key={datum.label}>
              <title>{`${datum.label}: ${datum.value}`}</title>
              <rect x={x} y={y} width={barWidth} height={barHeight} fill="var(--brand)" />
              <text x={x + barWidth / 2} y={y - 8} textAnchor="middle" fontSize={12} fill="var(--text-secondary)">
                {datum.value}
              </text>
              <text x={x + barWidth / 2} y={baseline + 22} textAnchor="middle" fontSize={12} fill="var(--text-secondary)">
                {datum.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export type DonutSegment = { label: string; value: number; /** CSS variable color, e.g. 'var(--brand)'. */ color: string };

export function DonutChart({ segments, centerLabel }: { segments: DonutSegment[]; centerLabel: string }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const summary = segments.map((s) => `${s.label}: ${s.value}`).join(', ');

  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 180 180" className="size-44 shrink-0" role="img" aria-label={`Breakdown — ${summary}`}>
        <g transform="rotate(-90 90 90)">
          {segments.map((segment) => {
            const length = (segment.value / total) * circumference;
            const dashOffset = -offset;
            offset += length;
            return (
              <circle
                key={segment.label}
                cx={90}
                cy={90}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={26}
                strokeDasharray={`${Math.max(length - 2, 0)} ${circumference - length + 2}`}
                strokeDashoffset={dashOffset}
              >
                <title>{`${segment.label}: ${segment.value}`}</title>
              </circle>
            );
          })}
        </g>
        <text x={90} y={88} textAnchor="middle" fontSize={26} fill="var(--text-primary)">
          {total}
        </text>
        <text x={90} y={108} textAnchor="middle" fontSize={11} fill="var(--text-secondary)">
          {centerLabel}
        </text>
      </svg>
      <ul className="min-w-40 flex-1 space-y-2 text-sm">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2">
            <span aria-hidden="true" className="size-3 shrink-0" style={{ backgroundColor: segment.color }} />
            <span className="flex-1 text-text-secondary">{segment.label}</span>
            <span className="font-heading font-semibold text-text-primary">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
