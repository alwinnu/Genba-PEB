import { ACTION_LABEL, formatDateTime, STATUS_LABEL } from "@/lib/finding-labels";
import type { Database } from "@/lib/supabase/types";

type Log = Database["public"]["Tables"]["activity_logs"]["Row"];

type Entry = Log & { statusChange?: Pick<Log, "status_from" | "status_to"> };

// Which status each app action moves a finding to.
const ACTION_STATUS: Record<string, Log["status_to"]> = {
  progress_update: "in_progress",
  closing_submitted: "waiting_verification",
  closing_approved: "closed",
  closing_rejected: "in_progress",
};

// The DB trigger writes a "status_change" row next to the app's own action row
// (e.g. closing_submitted). Fold each into the matching action — same user,
// same target status, within a few seconds — so the timeline reads naturally.
function merge(logs: Log[]): Entry[] {
  const entries: Entry[] = [];
  const close = (a: Log, b: Log) =>
    a.user_id === b.user_id &&
    Math.abs(new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) < 10_000;

  for (const log of logs) {
    if (log.action === "status_change") {
      const partner = entries.find(
        (e) => !e.statusChange && ACTION_STATUS[e.action] === log.status_to && close(e, log)
      );
      if (partner) {
        partner.statusChange = log;
        continue;
      }
    } else if (ACTION_STATUS[log.action]) {
      const partner = entries.find(
        (e) => e.action === "status_change" && e.status_to === ACTION_STATUS[log.action] && close(e, log)
      );
      if (partner) {
        entries.splice(entries.indexOf(partner), 1, { ...log, statusChange: partner });
        continue;
      }
    }
    entries.push(log);
  }
  return entries;
}

export function Timeline({ logs, userName }: { logs: Log[]; userName: Map<string, string> }) {
  // logs arrive oldest-first (needed for merging); show newest first.
  const entries = merge(logs).reverse();
  if (entries.length === 0) return null;

  return (
    <section className="space-y-3">
      <h3 className="font-semibold">Riwayat</h3>
      <ol className="relative space-y-4 border-l-2 border-muted pl-5">
        {entries.map((e) => {
          const change = e.statusChange ?? (e.status_to ? e : undefined);
          return (
            <li key={e.id} className="relative">
              <span
                aria-hidden
                className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-background ${
                  e.action === "closing_rejected" ? "bg-red-600" : e.action === "closing_approved" ? "bg-green-600" : "bg-primary"
                }`}
              />
              <p className="font-medium">{ACTION_LABEL[e.action] ?? e.action}</p>
              <p className="text-sm text-muted-foreground">
                {(e.user_id && userName.get(e.user_id)) || "Pengguna lain"} · {formatDateTime(e.created_at)}
              </p>
              {change?.status_to && (
                <p className="text-sm">
                  {change.status_from ? `${STATUS_LABEL[change.status_from]} → ` : ""}
                  {STATUS_LABEL[change.status_to]}
                </p>
              )}
              {e.note && (
                <p
                  className={`mt-1 whitespace-pre-wrap rounded-md p-2 text-sm ${
                    e.action === "closing_rejected" ? "bg-red-50 text-red-900" : "bg-muted"
                  }`}
                >
                  {e.note}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
