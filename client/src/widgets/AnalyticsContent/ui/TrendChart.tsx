import { useEffect, useRef, useState } from "react";

type Point = { date: string; value: number };

type TrendChartProps = {
  points: Point[];
  /** What the numbers are, for the tooltip and screen readers: "views" or "clicks". */
  unit: string;
};

const HEIGHT = 240;
const PAD = { top: 16, right: 12, bottom: 28, left: 36 };
/** Brand orange that passes 3:1 contrast on white (validated). */
const MARK = "#ea580c";

/** A "nice" axis maximum with 4 even steps: 0, 1, 2, 5 or 10 times a power of ten. */
function niceMax(max: number) {
  if (max <= 4) return 4;
  const step = max / 4;
  const power = 10 ** Math.floor(Math.log10(step));
  const nice = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= step) ?? 10 * power;
  return nice * 4;
}

function formatDay(date: string, options: Intl.DateTimeFormatOptions) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, options);
}

/**
 * One series over time: a 2px line with a light area, recessive grid, and a crosshair tooltip
 * that follows the pointer (and the arrow keys when focused).
 */
export function TrendChart({ points, unit }: TrendChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const max = niceMax(Math.max(0, ...points.map((point) => point.value)));
  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (index: number) => PAD.left + (points.length <= 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth);
  const y = (value: number) => PAD.top + plotHeight - (value / max) * plotHeight;

  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${x(index)},${y(point.value)}`).join(" ");
  const area = points.length ? `${line} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z` : "";
  const ticks = [0, 1, 2, 3, 4].map((step) => (max / 4) * step);

  // About 6 date labels, whatever the range.
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));

  function pointerToIndex(clientX: number) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || points.length === 0) return null;
    const ratio = (clientX - rect.left - PAD.left) / Math.max(1, plotWidth);
    return Math.min(points.length - 1, Math.max(0, Math.round(ratio * (points.length - 1))));
  }

  const activePoint = active !== null ? points[active] : null;
  const total = points.reduce((sum, point) => sum + point.value, 0);

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none outline-none focus-visible:ring-4 focus-visible:ring-orange-100"
      style={{ height: HEIGHT }}
      tabIndex={0}
      role="img"
      aria-label={`${total} ${unit} over ${points.length} days. Use the arrow keys to read each day.`}
      onPointerMove={(event) => setActive(pointerToIndex(event.clientX))}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const step = event.key === "ArrowLeft" ? -1 : 1;
        setActive((current) => Math.min(points.length - 1, Math.max(0, (current ?? points.length - 1) + step)));
      }}
    >
      {width > 0 && (
        <svg width={width} height={HEIGHT} className="block overflow-visible">
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={MARK} stopOpacity="0.16" />
              <stop offset="1" stopColor={MARK} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid and y labels */}
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="#f4f4f5" strokeWidth={1} />
              <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-zinc-400 text-[11px] tabular-nums">
                {Math.round(tick)}
              </text>
            </g>
          ))}

          {/* X labels */}
          {points.map((point, index) =>
            index % labelEvery === 0 || index === points.length - 1 ? (
              <text
                key={point.date}
                x={x(index)}
                y={HEIGHT - 8}
                textAnchor={index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"}
                className="fill-zinc-400 text-[11px]"
              >
                {formatDay(point.date, { month: "short", day: "numeric" })}
              </text>
            ) : null
          )}

          <path d={area} fill="url(#trend-fill)" />
          <path d={line} fill="none" stroke={MARK} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

          {/* Crosshair */}
          {activePoint && active !== null && (
            <g>
              <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} stroke="#d4d4d8" strokeWidth={1} />
              <circle cx={x(active)} cy={y(activePoint.value)} r={5} fill={MARK} stroke="#ffffff" strokeWidth={2} />
            </g>
          )}
        </svg>
      )}

      {/* Tooltip */}
      {activePoint && active !== null && (
        <div
          className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-lg"
          style={{ left: Math.min(Math.max(x(active), 70), width - 70) }}
        >
          <p className="whitespace-nowrap text-[11px] font-medium text-zinc-500">
            {formatDay(activePoint.date, { weekday: "short", month: "short", day: "numeric" })}
          </p>
          <p className="whitespace-nowrap text-sm font-bold tabular-nums text-zinc-900">
            {activePoint.value.toLocaleString()} {unit}
          </p>
        </div>
      )}
    </div>
  );
}
