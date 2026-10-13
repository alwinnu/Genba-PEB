import { FindingFiltersForm } from "@/components/findings/finding-filters";
import { FindingList } from "@/components/findings/finding-list";
import { Pagination } from "@/components/findings/pagination";
import { getCurrentProfile } from "@/lib/auth";
import { loadLookups, loadThumbnails, queryFindings, type FindingFilters } from "@/lib/finding-queries";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Tugas Saya · e-Genba PEB" };

export default async function MyTasksPage({ searchParams }: { searchParams: FindingFilters }) {
  const profile = (await getCurrentProfile())!;
  const supabase = createClient();
  const scope = { picId: profile.id, excludeClosed: true };

  const [lookups, result, overdue] = await Promise.all([
    loadLookups(supabase),
    queryFindings(supabase, { ...searchParams, pic: undefined }, scope),
    supabase
      .from("v_findings")
      .select("id", { count: "exact", head: true })
      .eq("pic_id", profile.id)
      .neq("status", "closed")
      .eq("is_overdue", true),
  ]);
  const thumbs = await loadThumbnails(
    supabase,
    result.rows.map((r) => r.id!).filter(Boolean)
  );
  const filtered = Object.entries(searchParams).some(([k, v]) => v && k !== "page");
  const lateCount = overdue.count ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {!filtered && (
        <p className="rounded-lg bg-muted px-4 py-3 font-medium">
          {result.total} tugas aktif
          {lateCount > 0 && <span className="text-red-700">, {lateCount} terlambat</span>}
        </p>
      )}
      <FindingFiltersForm action="/tugas-saya" filters={searchParams} lookups={lookups} showPic={false} />
      <FindingList
        rows={result.rows}
        lookups={lookups}
        thumbs={thumbs}
        emptyText={filtered ? "Tidak ada tugas yang cocok dengan filter." : "Tidak ada tugas aktif."}
      />
      <Pagination basePath="/tugas-saya" filters={searchParams} page={result.page} total={result.total} />
    </div>
  );
}
