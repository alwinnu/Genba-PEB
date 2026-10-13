import { SessionList } from "@/components/sessions/session-list";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Sesi Genba · e-Genba PEB" };

export default async function SessionsPage() {
  await requireRole(["admin", "auditor"]);
  const supabase = createClient();

  const [sessions, findings] = await Promise.all([
    supabase
      .from("genba_sessions")
      .select("*")
      .order("execution_date", { ascending: false })
      .order("id", { ascending: false }),
    supabase.from("v_findings").select("session_id"),
  ]);

  const findingCounts: Record<number, number> = {};
  for (const f of findings.data ?? []) {
    if (f.session_id !== null) findingCounts[f.session_id] = (findingCounts[f.session_id] ?? 0) + 1;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <SessionList sessions={sessions.data ?? []} findingCounts={findingCounts} />
    </div>
  );
}
