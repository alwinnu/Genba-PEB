import { STATUS_CLASS, STATUS_LABEL } from "@/lib/finding-labels";
import type { FindingStatus } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold";

export function StatusBadge({ status, overdue }: { status: FindingStatus | null; overdue?: boolean | null }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {status && <span className={cn(base, STATUS_CLASS[status])}>{STATUS_LABEL[status]}</span>}
      {overdue && <span className={cn(base, "bg-red-600 text-white")}>OVERDUE</span>}
    </span>
  );
}

export function CategoryBadge({ name, color }: { name: string; color: string | null }) {
  return (
    <span className={cn(base, "gap-1.5 border bg-background text-foreground")}>
      <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color ?? "#6B7280" }} />
      {name}
    </span>
  );
}
