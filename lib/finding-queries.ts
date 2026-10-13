import { isPeriod, periodRange } from "@/lib/finding-labels";
import type { createClient } from "@/lib/supabase/server";
import type { Database, FindingStatus } from "@/lib/supabase/types";
import { PHOTO_BUCKET } from "@/lib/upload-photos";

type Supabase = ReturnType<typeof createClient>;
export type FindingRow = Database["public"]["Views"]["v_findings"]["Row"];

export const PAGE_SIZE = 20;
const STATUSES: FindingStatus[] = ["open", "in_progress", "waiting_verification", "closed"];

export type FindingFilters = {
  q?: string;
  periode?: string; // YYYY-MM, by created_at in WIB (same rule as the dashboard)
  sesi?: string;
  area?: string;
  kategori?: string;
  status?: string;
  pic?: string;
  overdue?: string;
  page?: string;
};

// Lookups are small (areas, categories, ~30 users, ~170 machines), so we load
// them once instead of relying on PostgREST embedding through the view.
export async function loadLookups(supabase: Supabase) {
  const [areas, categories, machines, profiles, sessions] = await Promise.all([
    supabase.from("areas").select("id, name, is_active").order("name"),
    supabase.from("categories").select("id, name, color_code").order("sort_order"),
    supabase.from("machines").select("id, code"),
    // RLS: PIC users only get their own profile back.
    supabase.from("profiles").select("id, full_name, role, is_active").order("full_name"),
    supabase.from("genba_sessions").select("id, title, status").order("execution_date", { ascending: false }),
  ]);
  return {
    areas: areas.data ?? [],
    categories: categories.data ?? [],
    profiles: profiles.data ?? [],
    sessions: sessions.data ?? [],
    areaName: new Map((areas.data ?? []).map((a) => [a.id, a.name])),
    category: new Map((categories.data ?? []).map((c) => [c.id, c])),
    machineCode: new Map((machines.data ?? []).map((m) => [m.id, m.code])),
    userName: new Map((profiles.data ?? []).map((p) => [p.id, p.full_name])),
  };
}
export type Lookups = Awaited<ReturnType<typeof loadLookups>>;

// PostgREST .or() syntax breaks on these characters; strip them from user input.
function cleanSearch(q: string) {
  return q.replace(/[,()*%\\:"]/g, " ").trim();
}

export async function queryFindings(
  supabase: Supabase,
  filters: FindingFilters,
  scope: { picId?: string; excludeClosed?: boolean } = {}
) {
  const page = Math.max(1, Number(filters.page) || 1);
  let query = supabase.from("v_findings").select("*", { count: "exact" });

  if (scope.picId) query = query.eq("pic_id", scope.picId);
  if (scope.excludeClosed) query = query.neq("status", "closed");

  const q = cleanSearch(filters.q ?? "");
  if (q) query = query.or(`description.ilike.*${q}*,finding_no.ilike.*${q}*`);
  if (isPeriod(filters.periode)) {
    const { from, to } = periodRange(filters.periode);
    query = query.gte("created_at", from).lt("created_at", to);
  }
  if (filters.sesi) query = query.eq("session_id", Number(filters.sesi));
  if (filters.area) query = query.eq("area_id", Number(filters.area));
  if (filters.kategori) query = query.eq("category_id", Number(filters.kategori));
  if (filters.status && STATUSES.includes(filters.status as FindingStatus)) {
    query = query.eq("status", filters.status as FindingStatus);
  }
  if (filters.pic) query = query.eq("pic_id", filters.pic);
  if (filters.overdue === "1") query = query.eq("is_overdue", true);

  // Overdue first, then open work by nearest due date, closed ones last
  // (closed_at is null for every finding that isn't closed).
  const { data, count, error } = await query
    .order("is_overdue", { ascending: false })
    .order("closed_at", { ascending: false, nullsFirst: true })
    .order("due_date", { ascending: true })
    .order("id", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  return { rows: data ?? [], total: count ?? 0, page, error };
}

// First "before" photo per finding, as signed URLs.
export async function loadThumbnails(supabase: Supabase, findingIds: number[]) {
  const thumbs = new Map<number, string>();
  if (findingIds.length === 0) return thumbs;

  const { data } = await supabase
    .from("finding_photos")
    .select("finding_id, storage_path")
    .in("finding_id", findingIds)
    .eq("photo_type", "before")
    .order("id");
  const firstPath = new Map<number, string>();
  for (const p of data ?? []) if (!firstPath.has(p.finding_id)) firstPath.set(p.finding_id, p.storage_path);
  if (firstPath.size === 0) return thumbs;

  const { data: signed } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(Array.from(firstPath.values()), 3600);
  const byPath = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
  firstPath.forEach((path, id) => {
    const url = byPath.get(path);
    if (url) thumbs.set(id, url);
  });
  return thumbs;
}
