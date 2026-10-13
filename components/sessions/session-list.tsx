"use client";

import { useEffect, useState, useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Plus } from "lucide-react";

import { activateSession, completeSession, createSession } from "@/app/(app)/sesi/actions";
import { Field } from "@/components/master/entity-manager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Database, SessionStatus } from "@/lib/supabase/types";

type Session = Database["public"]["Tables"]["genba_sessions"]["Row"];

const STATUS: Record<SessionStatus, { label: string; variant: "muted" | "success" | "info" }> = {
  draft: { label: "Draft", variant: "muted" },
  active: { label: "Aktif", variant: "success" },
  completed: { label: "Selesai", variant: "info" },
};

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" });

export function SessionList({
  sessions,
  findingCounts,
}: {
  sessions: Session[];
  findingCounts: Record<number, number>;
}) {
  const [creating, setCreating] = useState(false);
  const [confirming, setConfirming] = useState<{ target: Session; current: Session }>();
  const [error, setError] = useState<string>();
  const [pendingId, setPendingId] = useState<number>();
  const [, startTransition] = useTransition();
  const active = sessions.find((s) => s.status === "active");

  function run(id: number, action: (id: number) => Promise<{ error?: string }>) {
    setError(undefined);
    setPendingId(id);
    startTransition(async () => {
      const result = await action(id);
      if (result.error) setError(result.error);
      setPendingId(undefined);
    });
  }

  function requestActivate(target: Session) {
    if (active && active.id !== target.id) {
      setConfirming({ target, current: active });
    } else {
      run(target.id, activateSession);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {active ? (
            <>
              Sesi aktif: <span className="font-medium text-foreground">{active.title}</span>
            </>
          ) : (
            "Belum ada sesi aktif. Temuan baru hanya bisa dicatat di sesi aktif."
          )}
        </p>
        <Button onClick={() => setCreating(true)}>
          <Plus />
          Buat Sesi Baru
        </Button>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {sessions.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">
          Belum ada sesi genba.
        </p>
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {sessions.map((s) => {
            const status = STATUS[s.status];
            const pending = pendingId === s.id;
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-medium">
                    {s.title}
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {dateFormat.format(new Date(s.execution_date))} · periode {s.period} ·{" "}
                    {findingCounts[s.id] ?? 0} temuan
                  </div>
                  {s.notes && <p className="mt-1 text-sm">{s.notes}</p>}
                </div>
                {s.status === "active" ? (
                  <Button
                    variant="outline"
                    className="w-full sm:w-32"
                    disabled={pending}
                    onClick={() => run(s.id, completeSession)}
                  >
                    {pending ? "..." : "Selesaikan"}
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full sm:w-32"
                    disabled={pending}
                    onClick={() => requestActivate(s)}
                  >
                    {pending ? "..." : "Aktifkan"}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={creating} onClose={() => setCreating(false)} title="Buat Sesi Baru">
        {creating && <CreateSessionForm onDone={() => setCreating(false)} />}
      </Dialog>

      <Dialog
        open={!!confirming}
        onClose={() => setConfirming(undefined)}
        title="Aktifkan sesi?"
      >
        {confirming && (
          <div className="space-y-4">
            <p>
              Sesi <span className="font-semibold">{confirming.current.title}</span> akan ditutup.
              Lanjutkan?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => setConfirming(undefined)}>
                Batal
              </Button>
              <Button
                onClick={() => {
                  run(confirming.target.id, activateSession);
                  setConfirming(undefined);
                }}
              >
                Lanjutkan
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function todayLocal() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function CreateSessionForm({ onDone }: { onDone: () => void }) {
  const [state, formAction] = useFormState(createSession, undefined);

  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Judul" htmlFor="title">
        <Input id="title" name="title" required placeholder="mis. Genba Oktober 2026" autoFocus />
      </Field>
      <Field
        label="Tanggal pelaksanaan"
        htmlFor="execution_date"
        hint="Periode (YYYY-MM) diisi otomatis dari tanggal ini."
      >
        <Input
          id="execution_date"
          name="execution_date"
          type="date"
          defaultValue={todayLocal()}
          required
        />
      </Field>
      <Field label="Catatan" htmlFor="notes">
        <Textarea id="notes" name="notes" />
      </Field>
      <p className="text-sm text-muted-foreground">
        Sesi baru berstatus Draft. Aktifkan dari daftar saat genba dimulai.
      </p>

      {state?.error && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Menyimpan..." : "Simpan"}
    </Button>
  );
}
