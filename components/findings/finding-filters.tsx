import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { STATUS_LABEL } from "@/lib/finding-labels";
import type { FindingFilters, Lookups } from "@/lib/finding-queries";

// Plain GET form: filters live in the URL, so they combine, survive reloads
// and can be shared as a link.
export function FindingFiltersForm({
  action,
  filters,
  lookups,
  showPic,
}: {
  action: string;
  filters: FindingFilters;
  lookups: Lookups;
  showPic: boolean;
}) {
  const activeCount = (["periode", "sesi", "area", "kategori", "status", "pic", "overdue"] as const).filter(
    (k) => filters[k]
  ).length;

  return (
    <form action={action} method="get" className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="Cari nomor atau deskripsi"
            className="pl-10"
            aria-label="Cari temuan"
          />
        </div>
        <Button type="submit">Cari</Button>
      </div>

      <details className="group rounded-lg border" open={activeCount > 0}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 font-medium">
          <SlidersHorizontal className="h-5 w-5" />
          Filter
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-2 text-xs text-primary-foreground">{activeCount}</span>
          )}
        </summary>
        <div className="grid gap-3 border-t p-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            type="month"
            name="periode"
            defaultValue={filters.periode ?? ""}
            aria-label="Periode (bulan temuan dibuat)"
          />
          <NativeSelect name="sesi" defaultValue={filters.sesi ?? ""} aria-label="Sesi">
            <option value="">Semua sesi</option>
            {lookups.sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect name="area" defaultValue={filters.area ?? ""} aria-label="Area">
            <option value="">Semua area</option>
            {lookups.areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect name="kategori" defaultValue={filters.kategori ?? ""} aria-label="Kategori">
            <option value="">Semua kategori</option>
            {lookups.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect name="status" defaultValue={filters.status ?? ""} aria-label="Status">
            <option value="">Semua status</option>
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
          {showPic && (
            <NativeSelect name="pic" defaultValue={filters.pic ?? ""} aria-label="PIC">
              <option value="">Semua PIC</option>
              {lookups.profiles
                .filter((p) => p.role === "pic" || p.role === "auditor")
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
            </NativeSelect>
          )}
          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              name="overdue"
              value="1"
              defaultChecked={filters.overdue === "1"}
              className="h-5 w-5 accent-primary"
            />
            Hanya overdue
          </label>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <Button type="submit" className="flex-1">
              Terapkan
            </Button>
            <Button asChild variant="outline">
              <Link href={action}>Reset</Link>
            </Button>
          </div>
        </div>
      </details>
    </form>
  );
}
