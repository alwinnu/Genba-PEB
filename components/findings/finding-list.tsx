import Link from "next/link";
import { ImageOff } from "lucide-react";

import { formatDate } from "@/lib/finding-labels";
import type { FindingRow, Lookups } from "@/lib/finding-queries";
import { CategoryBadge, StatusBadge } from "./status-badge";

function location(f: FindingRow, lk: Lookups) {
  const area = f.area_id ? lk.areaName.get(f.area_id) : null;
  const machine = f.machine_id ? lk.machineCode.get(f.machine_id) : f.machine_text;
  return [area, machine].filter(Boolean).join(" · ") || "-";
}

function Thumb({ url, className }: { url?: string; className: string }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={`${className} rounded-md object-cover`} loading="lazy" />
  ) : (
    <span className={`${className} flex items-center justify-center rounded-md bg-muted text-muted-foreground`}>
      <ImageOff className="h-5 w-5" />
    </span>
  );
}

export function FindingList({
  rows,
  lookups,
  thumbs,
  emptyText,
}: {
  rows: FindingRow[];
  lookups: Lookups;
  thumbs: Map<number, string>;
  emptyText: string;
}) {
  if (rows.length === 0) {
    return <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">{emptyText}</p>;
  }

  return (
    <>
      {/* Mobile: cards */}
      <ul className="space-y-3 md:hidden">
        {rows.map((f) => {
          const cat = f.category_id ? lookups.category.get(f.category_id) : undefined;
          return (
            <li key={f.id}>
              <Link
                href={`/temuan/${f.id}`}
                className={`flex gap-3 rounded-lg border bg-card p-3 active:bg-accent ${f.is_overdue ? "border-red-300" : ""}`}
              >
                <Thumb url={thumbs.get(f.id!)} className="h-20 w-20 shrink-0" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{f.finding_no}</span>
                    <StatusBadge status={f.status} overdue={f.is_overdue} />
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{location(f, lookups)}</p>
                  <p className="line-clamp-2 text-sm">{f.description}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {cat && <CategoryBadge name={cat.name} color={cat.color_code} />}
                    <span>{f.pic_id ? lookups.userName.get(f.pic_id) ?? "-" : "-"}</span>
                    <span className={f.is_overdue ? "font-semibold text-red-700" : ""}>
                      Due {formatDate(f.due_date)}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-lg border md:block">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Foto</th>
              <th className="p-3 font-medium">No.</th>
              <th className="p-3 font-medium">Lokasi</th>
              <th className="p-3 font-medium">Kategori</th>
              <th className="p-3 font-medium">Deskripsi</th>
              <th className="p-3 font-medium">PIC</th>
              <th className="p-3 font-medium">Due date</th>
              <th className="p-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((f) => {
              const cat = f.category_id ? lookups.category.get(f.category_id) : undefined;
              return (
                <tr key={f.id} className={`hover:bg-accent/50 ${f.is_overdue ? "bg-red-50/60" : ""}`}>
                  <td className="p-2">
                    <Link href={`/temuan/${f.id}`} aria-label={`Buka ${f.finding_no}`}>
                      <Thumb url={thumbs.get(f.id!)} className="h-12 w-12" />
                    </Link>
                  </td>
                  <td className="whitespace-nowrap p-3 font-semibold">
                    <Link href={`/temuan/${f.id}`} className="hover:underline">
                      {f.finding_no}
                    </Link>
                  </td>
                  <td className="p-3">{location(f, lookups)}</td>
                  <td className="p-3">{cat && <CategoryBadge name={cat.name} color={cat.color_code} />}</td>
                  <td className="max-w-xs p-3">
                    <span className="line-clamp-2">{f.description}</span>
                  </td>
                  <td className="p-3">{f.pic_id ? lookups.userName.get(f.pic_id) ?? "-" : "-"}</td>
                  <td className={`whitespace-nowrap p-3 ${f.is_overdue ? "font-semibold text-red-700" : ""}`}>
                    {formatDate(f.due_date)}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={f.status} overdue={f.is_overdue} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
