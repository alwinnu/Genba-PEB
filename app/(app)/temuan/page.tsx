import { FindingFiltersForm } from "@/components/findings/finding-filters";
import { FindingList } from "@/components/findings/finding-list";
import { Pagination } from "@/components/findings/pagination";
import { getCurrentProfile } from "@/lib/auth";
import { loadLookups, loadThumbnails, queryFindings, type FindingFilters } from "@/lib/finding-queries";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Temuan · e-Genba PEB" };

export default async function FindingsPage({ searchParams }: { searchParams: FindingFilters }) {
  const profile = (await getCurrentProfile())!;
  const supabase = createClient();

  // RLS already limits a PIC to findings assigned to or reported by them.
  const [lookups, result] = await Promise.all([loadLookups(supabase), queryFindings(supabase, searchParams)]);
  const thumbs = await loadThumbnails(
    supabase,
    result.rows.map((r) => r.id!).filter(Boolean)
  );
  const filtered = Object.entries(searchParams).some(([k, v]) => v && k !== "page");

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <FindingFiltersForm
        action="/temuan"
        filters={searchParams}
        lookups={lookups}
        showPic={profile.role !== "pic"}
      />
      <p className="text-sm text-muted-foreground">{result.total} temuan</p>
      {result.error && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          Gagal memuat temuan. Muat ulang halaman.
        </p>
      )}
      <FindingList
        rows={result.rows}
        lookups={lookups}
        thumbs={thumbs}
        emptyText={filtered ? "Tidak ada temuan yang cocok dengan filter." : "Belum ada temuan."}
      />
      <Pagination basePath="/temuan" filters={searchParams} page={result.page} total={result.total} />
    </div>
  );
}
