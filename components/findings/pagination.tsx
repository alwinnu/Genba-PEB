import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PAGE_SIZE, type FindingFilters } from "@/lib/finding-queries";

export function Pagination({
  basePath,
  filters,
  page,
  total,
}: {
  basePath: string;
  filters: FindingFilters;
  page: number;
  total: number;
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (pages <= 1) return null;

  const href = (p: number) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && k !== "page") params.set(k, v);
    });
    params.set("page", String(p));
    return `${basePath}?${params}`;
  };

  return (
    <nav aria-label="Halaman" className="flex items-center justify-between gap-2">
      {page > 1 ? (
        <Button asChild variant="outline">
          <Link href={href(page - 1)}>
            <ChevronLeft /> Sebelumnya
          </Link>
        </Button>
      ) : (
        <span />
      )}
      <span className="text-sm text-muted-foreground">
        Hal. {page} dari {pages}
      </span>
      {page < pages ? (
        <Button asChild variant="outline">
          <Link href={href(page + 1)}>
            Berikutnya <ChevronRight />
          </Link>
        </Button>
      ) : (
        <span />
      )}
    </nav>
  );
}
