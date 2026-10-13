import type { createClient } from "@/lib/supabase/server";
import { isPeriod, periodRange } from "@/lib/finding-labels";

type Supabase = ReturnType<typeof createClient>;

export type DashboardFilters = { periode?: string; area?: string; kategori?: string; pic?: string };

export type DashboardStats = {
  kpi: {
    total: number;
    open: number;
    in_progress: number;
    waiting_verification: number;
    closed: number;
    overdue: number;
  };
  by_category: { id: number; count: number }[];
  by_area: { id: number; count: number }[];
  by_pic: { id: string; open: number; in_progress: number; waiting_verification: number; closed: number }[];
  trend: { month: string; total: number; closed: number }[];
};

// Aggregates come from the dashboard_stats() database function (docs/schema-changes.sql, Fix 8),
// so the page never pulls raw rows to count in the browser.
export async function loadDashboardStats(supabase: Supabase, period: string, f: DashboardFilters) {
  const { from, to } = periodRange(period);
  // Cast: the function is not in the generated types until Fix 8 is applied
  // and database.types.ts is regenerated.
  const rpc = supabase.rpc.bind(supabase) as unknown as (
    fn: string,
    args: Record<string, unknown>
  ) => Promise<{ data: DashboardStats | null; error: { code?: string; message: string } | null }>;
  return rpc("dashboard_stats", {
    p_from: from,
    p_to: to,
    p_area: f.area ? Number(f.area) : null,
    p_category: f.kategori ? Number(f.kategori) : null,
    p_pic: f.pic || null,
  });
}

// Query string for /temuan drill-downs, carrying the dashboard filters along.
export function findingsHref(period: string, f: DashboardFilters, extra: Record<string, string | undefined> = {}) {
  const params = new URLSearchParams();
  if (isPeriod(period)) params.set("periode", period);
  if (f.area) params.set("area", f.area);
  if (f.kategori) params.set("kategori", f.kategori);
  if (f.pic) params.set("pic", f.pic);
  Object.entries(extra).forEach(([k, v]) => (v ? params.set(k, v) : params.delete(k)));
  return `/temuan?${params}`;
}
