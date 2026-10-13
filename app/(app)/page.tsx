import Link from "next/link";
import { AlertTriangle, ChevronRight } from "lucide-react";

import {
  HBarChart,
  PicStackedChart,
  TrendCharts,
  type BarDatum,
  type PicDatum,
  type TrendDatum,
} from "@/components/dashboard/charts";
import { CategoryBadge } from "@/components/findings/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { getCurrentProfile } from "@/lib/auth";
import { findingsHref, loadDashboardStats, type DashboardFilters } from "@/lib/dashboard";
import {
  currentPeriodWib,
  dueText,
  formatDate,
  formatPeriod,
  isPeriod,
  STATUS_LABEL,
} from "@/lib/finding-labels";
import { loadLookups } from "@/lib/finding-queries";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata = { title: "Beranda · e-Genba PEB" };

export default async function DashboardPage({ searchParams }: { searchParams: DashboardFilters }) {
  const profile = (await getCurrentProfile())!;
  const isPic = profile.role === "pic";
  const supabase = createClient();

  const period = isPeriod(searchParams.periode) ? searchParams.periode : currentPeriodWib();
  // A PIC's numbers are limited by RLS; the PIC filter only exists for the others.
  const filters: DashboardFilters = { ...searchParams, periode: period, pic: isPic ? undefined : searchParams.pic };

  const lookups = await loadLookups(supabase);
  const safety = lookups.categories.find((c) => c.name.toLowerCase() === "safety");

  let attention = supabase
    .from("v_findings")
    .select("id, finding_no, area_id, description, pic_id, due_date, status, is_overdue, category_id", { count: "exact" })
    .or(
      safety
        ? `is_overdue.eq.true,and(category_id.eq.${safety.id},status.neq.closed)`
        : "is_overdue.eq.true"
    );
  if (filters.area) attention = attention.eq("area_id", Number(filters.area));
  if (filters.kategori) attention = attention.eq("category_id", Number(filters.kategori));
  if (filters.pic) attention = attention.eq("pic_id", filters.pic);

  const [stats, urgent] = await Promise.all([
    loadDashboardStats(supabase, period, filters),
    attention.order("due_date", { ascending: true }).limit(10),
  ]);

  const href = (extra: Record<string, string | undefined> = {}) => findingsHref(period, filters, extra);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <DashboardFiltersForm period={period} filters={filters} lookups={lookups} showPic={!isPic} />

      {stats.error || !stats.data ? (
        <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
          {stats.error?.code === "PGRST202"
            ? "Dashboard belum aktif: fungsi database dashboard_stats belum dipasang (lihat docs/schema-changes.sql, Fix 8)."
            : "Gagal memuat dashboard. Muat ulang halaman."}
        </p>
      ) : (
        <Dashboard
          stats={stats.data}
          lookups={lookups}
          isPic={isPic}
          period={period}
          href={href}
          filters={filters}
        />
      )}

      <section className="space-y-3 rounded-lg border p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <AlertTriangle className="h-5 w-5 text-red-600" /> Perlu Perhatian Segera
          </h2>
          <span className="text-sm text-muted-foreground">Overdue + Safety belum closed · semua periode</span>
        </div>
        {(urgent.data ?? []).length === 0 ? (
          <p className="py-4 text-center text-muted-foreground">Tidak ada temuan yang mendesak.</p>
        ) : (
          <div className="-mx-4 overflow-x-auto px-4">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3 font-medium">No.</th>
                  <th className="py-2 pr-3 font-medium">Area</th>
                  <th className="py-2 pr-3 font-medium">Deskripsi</th>
                  <th className="py-2 pr-3 font-medium">PIC</th>
                  <th className="py-2 pr-3 font-medium">Due date</th>
                  <th className="py-2 font-medium">Sisa hari</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(urgent.data ?? []).map((f) => {
                  const due = dueText(f.due_date, f.status);
                  const cat = f.category_id ? lookups.category.get(f.category_id) : undefined;
                  return (
                    <tr key={f.id}>
                      <td className="py-2 pr-3">
                        <Link href={`/temuan/${f.id}`} className="font-semibold hover:underline">
                          {f.finding_no}
                        </Link>
                        {cat && cat.id === safety?.id && (
                          <span className="ml-1 inline-block align-middle">
                            <CategoryBadge name={cat.name} color={cat.color_code} />
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3">{f.area_id ? lookups.areaName.get(f.area_id) : "-"}</td>
                      <td className="max-w-[220px] py-2 pr-3">
                        <span className="line-clamp-1">{f.description}</span>
                      </td>
                      <td className="py-2 pr-3">{f.pic_id ? lookups.userName.get(f.pic_id) ?? "-" : "-"}</td>
                      <td className="whitespace-nowrap py-2 pr-3">{formatDate(f.due_date)}</td>
                      <td className={cn("whitespace-nowrap py-2", due?.late && "font-semibold text-red-700")}>
                        {due?.text ?? "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {(urgent.count ?? 0) > 10 && (
          <Link
            href={findingsHref("", filters, { overdue: "1" })}
            className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline"
          >
            Lihat semua ({urgent.count}) <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </section>
    </div>
  );
}

function Dashboard({
  stats,
  lookups,
  isPic,
  period,
  href,
  filters,
}: {
  stats: NonNullable<Awaited<ReturnType<typeof loadDashboardStats>>["data"]>;
  lookups: Awaited<ReturnType<typeof loadLookups>>;
  isPic: boolean;
  period: string;
  href: (extra?: Record<string, string | undefined>) => string;
  filters: DashboardFilters;
}) {
  const { kpi } = stats;
  const rate = kpi.total ? Math.round((kpi.closed / kpi.total) * 100) : null;
  const pct = (n: number) => (kpi.total ? `(${Math.round((n / kpi.total) * 100)}%)` : "");

  const kpis: { label: string; value: string; href?: string; tone?: "danger" }[] = [
    { label: "Total temuan", value: String(kpi.total), href: href() },
    { label: STATUS_LABEL.open, value: String(kpi.open), href: href({ status: "open" }) },
    { label: STATUS_LABEL.in_progress, value: String(kpi.in_progress), href: href({ status: "in_progress" }) },
    {
      label: STATUS_LABEL.waiting_verification,
      value: String(kpi.waiting_verification),
      href: href({ status: "waiting_verification" }),
    },
    { label: "Overdue", value: String(kpi.overdue), href: href({ overdue: "1" }), tone: "danger" },
    { label: STATUS_LABEL.closed, value: String(kpi.closed), href: href({ status: "closed" }) },
    { label: "Closure rate", value: rate === null ? "-" : `${rate}%` },
  ];

  const categoryData: BarDatum[] = stats.by_category.map((c) => {
    const cat = lookups.category.get(c.id);
    return {
      name: cat?.name ?? "-",
      value: c.count,
      color: cat?.color_code ?? undefined,
      note: pct(c.count),
      href: href({ kategori: String(c.id) }),
    };
  });
  const areaData: BarDatum[] = stats.by_area.map((a) => ({
    name: lookups.areaName.get(a.id) ?? "-",
    value: a.count,
    href: href({ area: String(a.id) }),
  }));
  const picData: PicDatum[] = stats.by_pic.map((p) => ({
    name: lookups.userName.get(p.id) ?? "Pengguna lain",
    open: p.open,
    in_progress: p.in_progress,
    waiting_verification: p.waiting_verification,
    closed: p.closed,
    hrefs: {
      open: href({ pic: p.id, status: "open" }),
      in_progress: href({ pic: p.id, status: "in_progress" }),
      waiting_verification: href({ pic: p.id, status: "waiting_verification" }),
      closed: href({ pic: p.id, status: "closed" }),
    },
  }));
  const trendData: TrendDatum[] = stats.trend.map((t) => ({
    month: t.month,
    label: formatPeriod(t.month).replace(/ (\d{2})(\d{2})$/, " $2"),
    total: t.total,
    rate: t.total ? Math.round((t.closed / t.total) * 100) : null,
    href: findingsHref(t.month, filters, {}),
  }));

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7" aria-label="Ringkasan">
        {kpis.map((k) => {
          const body = (
            <>
              <span className="text-sm text-muted-foreground">{k.label}</span>
              <span className={cn("text-3xl font-semibold", k.tone === "danger" && Number(k.value) > 0 && "text-red-700")}>
                {k.value}
              </span>
            </>
          );
          return (
            <li key={k.label}>
              {k.href ? (
                <Link href={k.href} className="flex min-h-20 flex-col justify-between rounded-lg border bg-card p-3 hover:bg-accent">
                  {body}
                </Link>
              ) : (
                <div className="flex min-h-20 flex-col justify-between rounded-lg border bg-muted/40 p-3">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Per kategori" subtitle={formatPeriod(period)} table={categoryData.map((d) => [d.name, `${d.value} ${d.note ?? ""}`])}>
          <HBarChart data={categoryData} />
        </ChartCard>
        <ChartCard title="Per area" subtitle="Terbanyak di atas" table={areaData.map((d) => [d.name, String(d.value)])}>
          <HBarChart data={areaData} />
        </ChartCard>
        {!isPic && (
          <ChartCard
            title="Status per PIC"
            subtitle={formatPeriod(period)}
            table={picData.map((d) => [
              d.name,
              `Open ${d.open} · In Progress ${d.in_progress} · Verifikasi ${d.waiting_verification} · Closed ${d.closed}`,
            ])}
          >
            <PicStackedChart data={picData} />
          </ChartCard>
        )}
        <ChartCard
          title="Trend 12 bulan"
          subtitle="Klik bulan untuk melihat temuannya"
          table={trendData.map((d) => [d.label, `${d.total} temuan · closure ${d.rate === null ? "-" : `${d.rate}%`}`])}
        >
          <TrendCharts data={trendData} />
        </ChartCard>
      </div>
    </>
  );
}

function ChartCard({
  title,
  subtitle,
  table,
  children,
}: {
  title: string;
  subtitle?: string;
  table: string[][];
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-lg border p-4">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
      {table.length > 0 && (
        <details className="text-sm">
          <summary className="flex min-h-11 cursor-pointer items-center text-muted-foreground">Lihat data</summary>
          <table className="w-full">
            <tbody className="divide-y">
              {table.map(([k, v]) => (
                <tr key={k}>
                  <td className="py-1.5 pr-3">{k}</td>
                  <td className="py-1.5 text-right tabular-nums">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}

function DashboardFiltersForm({
  period,
  filters,
  lookups,
  showPic,
}: {
  period: string;
  filters: DashboardFilters;
  lookups: Awaited<ReturnType<typeof loadLookups>>;
  showPic: boolean;
}) {
  return (
    <form
      method="get"
      action="/"
      className="sticky top-16 z-20 -mx-4 grid grid-cols-2 gap-2 border-b bg-background/95 px-4 py-3 backdrop-blur md:mx-0 md:flex md:flex-wrap md:items-center md:rounded-lg md:border md:px-3"
    >
      <Input type="month" name="periode" defaultValue={period} aria-label="Periode" className="md:w-44" />
      <NativeSelect name="area" defaultValue={filters.area ?? ""} aria-label="Area" className="md:w-44">
        <option value="">Semua area</option>
        {lookups.areas.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect name="kategori" defaultValue={filters.kategori ?? ""} aria-label="Kategori" className="md:w-44">
        <option value="">Semua kategori</option>
        {lookups.categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </NativeSelect>
      {showPic ? (
        <NativeSelect name="pic" defaultValue={filters.pic ?? ""} aria-label="PIC" className="md:w-44">
          <option value="">Semua PIC</option>
          {lookups.profiles
            .filter((p) => p.role === "pic" || p.role === "auditor")
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name}
              </option>
            ))}
        </NativeSelect>
      ) : (
        <span className="hidden md:block" />
      )}
      <Button type="submit" className="col-span-2 md:col-span-1">
        Terapkan
      </Button>
    </form>
  );
}
