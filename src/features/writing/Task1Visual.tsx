import type {
  Task1BarVisual,
  Task1LineVisual,
  Task1MapZone,
  Task1MapsVisual,
  Task1PieVisual,
  Task1TableVisual,
  Task1VisualData,
} from '../../types';

const SERIES_COLORS = [
  'var(--c-accent)',
  'var(--c-ok)',
  'var(--c-warn)',
  'var(--c-bad)',
  'var(--c-text-3)',
];

function niceMax(values: number[]): number {
  const max = Math.max(...values, 1);
  if (max <= 100 && max >= 60) return 100;
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)));
  return Math.ceil((max * 1.15) / magnitude) * magnitude;
}

function LineChartView({ visual }: { visual: Task1LineVisual }) {
  const width = 640;
  const height = 270;
  const padL = 52;
  const padR = 24;
  const padT = 18;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allValues = visual.series.flatMap((s) => s.values);
  const yMax = niceMax(allValues);
  const ticks = 4;

  const xPos = (index: number) =>
    visual.labels.length <= 1
      ? padL + plotW / 2
      : padL + (index / (visual.labels.length - 1)) * plotW;

  const yPos = (value: number) => padT + plotH - (value / yMax) * plotH;

  return (
    <div className="space-y-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label={visual.title}
      >
        {Array.from({ length: ticks + 1 }, (_, idx) => {
          const val = Math.round((yMax / ticks) * idx);
          const y = yPos(val);
          return (
            <g key={idx}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="var(--c-border)"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--c-text-4)"
              >
                {val}
                {visual.unit === '%' ? '%' : ''}
              </text>
            </g>
          );
        })}

        {visual.labels.map((label, idx) => (
          <text
            key={label}
            x={xPos(idx)}
            y={height - 14}
            textAnchor="middle"
            fontSize="11.5"
            fill="var(--c-text-3)"
          >
            {label}
          </text>
        ))}

        {visual.series.map((series, sIdx) => {
          const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];
          const points = series.values
            .map((val, idx) => `${xPos(idx)},${yPos(val)}`)
            .join(' ');
          return (
            <g key={series.name}>
              <polyline
                fill="none"
                stroke={color}
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={points}
              />
              {series.values.map((val, idx) => (
                <circle
                  key={idx}
                  cx={xPos(idx)}
                  cy={yPos(val)}
                  r="3.8"
                  fill="var(--c-surface)"
                  stroke={color}
                  strokeWidth="2"
                >
                  <title>
                    {series.name} ({visual.labels[idx]}): {val}
                    {visual.unit}
                  </title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-slate-600">
        {visual.series.map((series, sIdx) => (
          <span key={series.name} className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: SERIES_COLORS[sIdx % SERIES_COLORS.length],
              }}
              aria-hidden="true"
            />
            {series.name}
          </span>
        ))}
        {visual.unit && (
          <span className="ml-auto text-slate-500">
            Unit: {visual.unit.trim()}
          </span>
        )}
      </div>
    </div>
  );
}

function BarChartView({ visual }: { visual: Task1BarVisual }) {
  const width = 640;
  const height = 278;
  const padL = 52;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allValues = visual.series.flatMap((s) => s.values);
  const yMax = niceMax(allValues);
  const ticks = 4;

  const groupW = plotW / Math.max(1, visual.labels.length);
  const barGap = 4;
  const seriesCount = Math.max(1, visual.series.length);
  const barW = Math.min(34, (groupW * 0.68 - barGap * (seriesCount - 1)) / seriesCount);
  const clusterW = seriesCount * barW + (seriesCount - 1) * barGap;

  const yPos = (value: number) => padT + plotH - (value / yMax) * plotH;

  return (
    <div className="space-y-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label={visual.title}
      >
        {Array.from({ length: ticks + 1 }, (_, idx) => {
          const val = Math.round((yMax / ticks) * idx);
          const y = yPos(val);
          return (
            <g key={idx}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="var(--c-border)"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--c-text-4)"
              >
                {val}
                {visual.unit === '%' ? '%' : ''}
              </text>
            </g>
          );
        })}

        {visual.labels.map((label, gIdx) => {
          const groupStart = padL + gIdx * groupW + (groupW - clusterW) / 2;
          return (
            <g key={label}>
              {visual.series.map((series, sIdx) => {
                const val = series.values[gIdx] ?? 0;
                const x = groupStart + sIdx * (barW + barGap);
                const y = yPos(val);
                const h = Math.max(1, padT + plotH - y);
                const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];

                return (
                  <g key={series.name}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      rx="3"
                      fill={color}
                      fillOpacity={sIdx === 0 ? 0.45 : 0.92}
                    >
                      <title>
                        {label} ({series.name}): {val}
                        {visual.unit}
                      </title>
                    </rect>
                    <text
                      x={x + barW / 2}
                      y={y - 5}
                      textAnchor="middle"
                      fontSize="10.5"
                      fill="var(--c-text-2)"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              <text
                x={padL + gIdx * groupW + groupW / 2}
                y={height - 14}
                textAnchor="middle"
                fontSize="11.5"
                fill="var(--c-text-3)"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-slate-600">
        {visual.series.map((series, sIdx) => (
          <span key={series.name} className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-[3px]"
              style={{
                backgroundColor: SERIES_COLORS[sIdx % SERIES_COLORS.length],
                opacity: sIdx === 0 ? 0.45 : 0.92,
              }}
              aria-hidden="true"
            />
            {series.name}
          </span>
        ))}
        {visual.unit && (
          <span className="ml-auto text-slate-500">
            Unit: {visual.unit.trim()}
          </span>
        )}
      </div>
    </div>
  );
}

function TableView({ visual }: { visual: Task1TableVisual }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-100/70 text-[13px] font-medium text-slate-600">
            <th scope="col" className="px-4 py-2.5">
              Category
            </th>
            {visual.columns.map((col) => (
              <th
                key={col}
                scope="col"
                className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-800">
          {visual.rows.map((row) => (
            <tr key={row.label}>
              <td className="px-4 py-2.5 font-medium text-slate-900">
                {row.label}
              </td>
              {row.values.map((val, idx) => (
                <td
                  key={idx}
                  className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums"
                >
                  {val}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {visual.unit && (
        <p className="border-t border-slate-100 px-4 py-2 text-[13px] text-slate-500">
          Values shown in {visual.unit}.
        </p>
      )}
    </div>
  );
}

function buildArcPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + outerR * Math.cos(rad(startAngle));
  const y1 = cy + outerR * Math.sin(rad(startAngle));
  const x2 = cx + outerR * Math.cos(rad(endAngle));
  const y2 = cy + outerR * Math.sin(rad(endAngle));
  const x3 = cx + innerR * Math.cos(rad(endAngle));
  const y3 = cy + innerR * Math.sin(rad(endAngle));
  const x4 = cx + innerR * Math.cos(rad(startAngle));
  const y4 = cy + innerR * Math.sin(rad(startAngle));
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${x1} ${y1}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2}`,
    `L ${x3} ${y3}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4} ${y4}`,
    'Z',
  ].join(' ');
}

function PieChartsView({ visual }: { visual: Task1PieVisual }) {
  const allLabels = Array.from(
    new Set(visual.charts.flatMap((c) => c.slices.map((s) => s.label))),
  );
  const colorByLabel = new Map(
    allLabels.map((lbl, idx) => [lbl, SERIES_COLORS[idx % SERIES_COLORS.length]]),
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {visual.charts.map((chart) => {
          const total =
            chart.slices.reduce((acc, s) => acc + s.value, 0) || 1;
          let angle = 0;

          return (
            <div
              key={chart.label}
              className="flex flex-col items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4"
            >
              <svg viewBox="0 0 180 180" className="h-40 w-40" role="img" aria-label={`${visual.title} ${chart.label}`}>
                {chart.slices.map((slice) => {
                  const sweep = (slice.value / total) * 360;
                  const path = buildArcPath(
                    90,
                    90,
                    78,
                    44,
                    angle,
                    angle + Math.max(0.5, sweep - 0.8),
                  );
                  angle += sweep;
                  return (
                    <path
                      key={slice.label}
                      d={path}
                      fill={colorByLabel.get(slice.label) ?? SERIES_COLORS[0]}
                    >
                      <title>
                        {chart.label} · {slice.label}: {slice.value}
                        {visual.unit}
                      </title>
                    </path>
                  );
                })}
                <text
                  x="90"
                  y="95"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="600"
                  fill="var(--c-text)"
                >
                  {chart.label}
                </text>
              </svg>

              <ul className="w-full space-y-1 text-[13px]">
                {chart.slices.map((slice) => (
                  <li
                    key={slice.label}
                    className="flex items-center justify-between gap-2 text-slate-700"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            colorByLabel.get(slice.label) ?? SERIES_COLORS[0],
                        }}
                        aria-hidden="true"
                      />
                      {slice.label}
                    </span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {slice.value}
                      {visual.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const MAP_ZONE_STYLES: Record<
  Task1MapZone['kind'],
  { fill: string; stroke: string; text: string }
> = {
  water: {
    fill: 'var(--c-accent-soft)',
    stroke: 'var(--c-border-strong)',
    text: 'var(--c-text-2)',
  },
  park: {
    fill: 'var(--c-ok-bg)',
    stroke: 'var(--c-ok-border)',
    text: 'var(--c-ok-strong)',
  },
  building: {
    fill: 'var(--c-surface)',
    stroke: 'var(--c-border-strong)',
    text: 'var(--c-text)',
  },
  plaza: {
    fill: 'var(--c-warn-bg)',
    stroke: 'var(--c-warn-border)',
    text: 'var(--c-warn-strong)',
  },
  road: {
    fill: 'var(--c-surface-2)',
    stroke: 'var(--c-border)',
    text: 'var(--c-text-3)',
  },
};

function MapsView({ visual }: { visual: Task1MapsVisual }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {visual.maps.map((map) => (
          <div
            key={map.label}
            className="space-y-2 rounded-xl border border-slate-200/80 bg-white p-3"
          >
            <div className="flex items-center justify-between px-1 text-[13px] font-medium text-slate-900">
              <span>{map.label}</span>
              <span className="text-slate-500">N ↑</span>
            </div>

            <svg
              viewBox="0 0 320 220"
              className="w-full h-auto rounded-lg border border-slate-200/80 bg-slate-50"
              role="img"
              aria-label={`${visual.title} - ${map.label}`}
            >
              {map.zones.map((zone) => {
                const style = MAP_ZONE_STYLES[zone.kind];
                return (
                  <g key={`${zone.label}-${zone.x}-${zone.y}`}>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx={zone.kind === 'road' ? 0 : 4}
                      fill={style.fill}
                      stroke={style.stroke}
                      strokeWidth="1"
                    />
                    <text
                      x={zone.x + zone.w / 2}
                      y={zone.y + zone.h / 2 + 3.5}
                      textAnchor="middle"
                      fontSize={
                        zone.kind === 'road'
                          ? '9'
                          : zone.label.length > 13
                            ? '8.2'
                            : '9.5'
                      }
                      fontWeight={zone.kind === 'road' ? '500' : '600'}
                      fill={style.text}
                    >
                      {zone.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-600">
        {(['water', 'park', 'building', 'plaza', 'road'] as const).map((kind) => (
          <span key={kind} className="inline-flex items-center gap-1.5 capitalize">
            <span
              className="h-3 w-3 rounded-[3px] border"
              style={{
                backgroundColor: MAP_ZONE_STYLES[kind].fill,
                borderColor: MAP_ZONE_STYLES[kind].stroke,
              }}
              aria-hidden="true"
            />
            {kind}
          </span>
        ))}
      </div>
    </div>
  );
}

export interface Task1VisualProps {
  visual: Task1VisualData;
}

export function Task1Visual({ visual }: Task1VisualProps) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-serif text-[17px] font-medium text-slate-900">
          {visual.title}
        </h3>
        <span className="text-[13px] text-slate-500 capitalize">
          {visual.type === 'maps' ? 'Comparison maps' : `${visual.type} visual`}
        </span>
      </div>

      {visual.type === 'line' && <LineChartView visual={visual} />}
      {visual.type === 'bar' && <BarChartView visual={visual} />}
      {visual.type === 'table' && <TableView visual={visual} />}
      {visual.type === 'pie' && <PieChartsView visual={visual} />}
      {visual.type === 'maps' && <MapsView visual={visual} />}
    </div>
  );
}
