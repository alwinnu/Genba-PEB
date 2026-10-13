"use client";

import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from "recharts";

// Animations are off: data shows immediately and filter changes don't flash.
// Colors validated with the dataviz palette checker (light surface):
// - categories come from categories.color_code (shown as separate, labelled
//   bars — in a donut Safety red and Kualitas green would touch, ΔE 5 under deutan)
// - single-series charts use one blue; status stack per CLAUDE.md status colors
//   with a darker yellow (#CA8A04) so it clears the lightness band.
export const SERIES_1 = "#2a78d6";
export const STATUS_COLORS = {
  open: "#2563EB",
  in_progress: "#CA8A04",
  waiting_verification: "#7C3AED",
  closed: "#16A34A",
} as const;
const GRID = "#e5e7eb";
const INK_MUTED = "#6b7280";
const ROW = 40;

export type BarDatum = { name: string; value: number; color?: string; href: string; note?: string };

function TipBox({ title, rows }: { title: string; rows: { label: string; value: string; color?: string }[] }) {
  return (
    <div className="rounded-md border bg-background px-3 py-2 text-sm shadow-md">
      <p className="mb-1 text-muted-foreground">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center gap-2">
          {r.color && <span aria-hidden className="h-0.5 w-3 rounded" style={{ background: r.color }} />}
          <span className="font-semibold">{r.value}</span>
          <span className="text-muted-foreground">{r.label}</span>
        </p>
      ))}
    </div>
  );
}

// Horizontal bars, one row per item, value (+ note) at the bar tip.
export function HBarChart({ data, unit = "temuan" }: { data: BarDatum[]; unit?: string }) {
  const router = useRouter();
  if (data.length === 0) return <Empty />;
  const max = Math.max(...data.map((d) => d.value));

  return (
    <ResponsiveContainer width="100%" height={data.length * ROW + 8}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 72, bottom: 4, left: 0 }}>
        <XAxis type="number" hide domain={[0, max]} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          width={112}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 13, fill: "#374151" }}
        />
        <Tooltip
          cursor={{ fill: "rgba(0,0,0,0.04)" }}
          content={(p: TooltipProps<number, string>) =>
            p.active && p.payload?.[0] ? (
              <TipBox
                title={String(p.label)}
                rows={[{ label: unit, value: String(p.payload[0].value), color: p.payload[0].payload.color ?? SERIES_1 }]}
              />
            ) : null
          }
        />
        <Bar
          dataKey="value"
          isAnimationActive={false}
          barSize={20}
          radius={[0, 4, 4, 0]}
          fill={SERIES_1}
          className="cursor-pointer"
          onClick={(d: { payload?: BarDatum }) => d.payload && router.push(d.payload.href)}
        >
          {data.map((d) => (
            <Cell key={d.name} fill={d.color ?? SERIES_1} />
          ))}
          <LabelList
            dataKey="value"
            position="right"
            content={(p) => {
              const { x = 0, y = 0, width = 0, height = 0, index = 0 } = p as {
                x?: number; y?: number; width?: number; height?: number; index?: number;
              };
              const d = data[index];
              return (
                <text x={Number(x) + Number(width) + 6} y={Number(y) + Number(height) / 2} dy={4} fontSize={13} fill="#111827">
                  {d.value}
                  {d.note && <tspan fill={INK_MUTED}> {d.note}</tspan>}
                </text>
              );
            }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export type PicDatum = {
  name: string;
  open: number;
  in_progress: number;
  waiting_verification: number;
  closed: number;
  hrefs: Record<keyof typeof STATUS_COLORS, string>;
};

const STATUS_KEYS = ["open", "in_progress", "waiting_verification", "closed"] as const;
const STATUS_NAME: Record<(typeof STATUS_KEYS)[number], string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting_verification: "Menunggu Verifikasi",
  closed: "Closed",
};

export function PicStackedChart({ data }: { data: PicDatum[] }) {
  const router = useRouter();
  if (data.length === 0) return <Empty />;

  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground" aria-label="Legenda status">
        {STATUS_KEYS.map((k) => (
          <li key={k} className="flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-3 rounded-sm" style={{ background: STATUS_COLORS[k] }} />
            {STATUS_NAME[k]}
          </li>
        ))}
      </ul>
      <ResponsiveContainer width="100%" height={data.length * ROW + 8}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={112} tickLine={false} axisLine={false} tick={{ fontSize: 13, fill: "#374151" }} />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.04)" }}
            content={(p: TooltipProps<number, string>) =>
              p.active && p.payload?.length ? (
                <TipBox
                  title={String(p.label)}
                  rows={STATUS_KEYS.map((k) => ({
                    label: STATUS_NAME[k],
                    value: String((p.payload![0].payload as PicDatum)[k]),
                    color: STATUS_COLORS[k],
                  }))}
                />
              ) : null
            }
          />
          {STATUS_KEYS.map((k, i) => (
            <Bar
              key={k}
              isAnimationActive={false}
              dataKey={k}
              stackId="s"
              barSize={20}
              fill={STATUS_COLORS[k]}
              // 2px surface gap between stacked segments.
              stroke="#ffffff"
              strokeWidth={2}
              radius={i === STATUS_KEYS.length - 1 ? [0, 4, 4, 0] : 0}
              className="cursor-pointer"
              onClick={(d: { payload?: PicDatum }) => d.payload && router.push(d.payload.hrefs[k])}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export type TrendDatum = { month: string; label: string; total: number; rate: number | null; href: string };

// Two small charts sharing the month axis instead of one dual-axis chart:
// counts and percentages on separate scales don't belong on one plot.
export function TrendCharts({ data }: { data: TrendDatum[] }) {
  const router = useRouter();
  const go = (s: { activePayload?: { payload: TrendDatum }[] }) => {
    const d = s?.activePayload?.[0]?.payload;
    if (d) router.push(d.href);
  };
  const axis = { tickLine: false, axisLine: false, tick: { fontSize: 12, fill: INK_MUTED } };

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-1 text-sm font-medium">Jumlah temuan</p>
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }} onClick={go}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={8} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip
              cursor={{ fill: "rgba(0,0,0,0.04)" }}
              content={(p: TooltipProps<number, string>) =>
                p.active && p.payload?.[0] ? (
                  <TipBox title={String(p.label)} rows={[{ label: "temuan", value: String(p.payload[0].value), color: SERIES_1 }]} />
                ) : null
              }
            />
            <Bar dataKey="total" isAnimationActive={false} fill={SERIES_1} barSize={16} radius={[4, 4, 0, 0]} className="cursor-pointer" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div>
        <p className="mb-1 text-sm font-medium">Closure rate (%)</p>
        <ResponsiveContainer width="100%" height={170}>
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }} onClick={go}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={8} />
            <YAxis domain={[0, 100]} ticks={[0, 50, 100]} {...axis} />
            <Tooltip
              content={(p: TooltipProps<number, string>) =>
                p.active && p.payload?.[0] ? (
                  <TipBox
                    title={String(p.label)}
                    rows={[{ label: "closure rate", value: p.payload[0].value == null ? "-" : `${p.payload[0].value}%`, color: SERIES_1 }]}
                  />
                ) : null
              }
            />
            <Line
              dataKey="rate"
              isAnimationActive={false}
              stroke={SERIES_1}
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2, stroke: "#ffffff", fill: SERIES_1 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: "#ffffff" }}
              connectNulls
              className="cursor-pointer"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Empty() {
  return <p className="py-6 text-center text-sm text-muted-foreground">Tidak ada data untuk filter ini.</p>;
}
