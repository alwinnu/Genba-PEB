"use client";

import { useState, useTransition } from "react";
import { CalendarClock, Check, ClipboardEdit, Send, UserRoundCog, X } from "lucide-react";

import {
  approveClosing,
  changeDueDate,
  changePic,
  rejectClosing,
  submitClosing,
  updateProgress,
  type ActionResult,
} from "@/app/(app)/temuan/[id]/actions";
import { Field } from "@/components/master/entity-manager";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { FindingStatus } from "@/lib/supabase/types";

type Props = {
  findingId: number;
  status: FindingStatus;
  canActAsPic: boolean;
  canVerify: boolean;
  rootCause: string | null;
  countermeasure: string | null;
  progressPct: number;
  dueDate: string;
  picId: string | null;
  afterCount: number;
  pics: { id: string; full_name: string }[];
};

type DialogKind = "progress" | "approve" | "reject" | "pic" | "due";

export function DetailActions(p: Props) {
  const [dialog, setDialog] = useState<DialogKind>();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function run(fn: () => Promise<ActionResult>) {
    setError(undefined);
    startTransition(async () => {
      const res = await fn();
      if (res.error) setError(res.error);
      else setDialog(undefined);
    });
  }

  const editable = p.status === "open" || p.status === "in_progress";
  const closingBlockers = [
    p.status !== "in_progress" && "Isi update progress terlebih dahulu.",
    !p.countermeasure?.trim() && "Countermeasure belum diisi.",
    p.afterCount === 0 && "Unggah minimal 1 foto after.",
  ].filter(Boolean) as string[];

  const picActions = p.canActAsPic && editable;
  const verifyActions = p.canVerify && p.status === "waiting_verification";
  const manageActions = p.canVerify && p.status !== "closed";
  if (!picActions && !verifyActions && !manageActions) return null;

  return (
    <section className="space-y-3 rounded-lg border p-4">
      <h3 className="font-semibold">Tindak lanjut</h3>

      {error && !dialog && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {picActions && (
        <div className="space-y-2">
          <Button className="w-full" variant="outline" onClick={() => setDialog("progress")}>
            <ClipboardEdit /> Update Progress
          </Button>
          <Button
            className="w-full"
            disabled={closingBlockers.length > 0 || pending}
            onClick={() => run(() => submitClosing(p.findingId))}
          >
            <Send /> Ajukan Closing
          </Button>
          {closingBlockers.length > 0 && (
            <ul className="list-inside list-disc text-sm text-muted-foreground" aria-label="Syarat ajukan closing">
              {closingBlockers.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {verifyActions && (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="text-destructive" onClick={() => setDialog("reject")}>
            <X /> Tolak
          </Button>
          <Button className="bg-green-700 hover:bg-green-700/90" onClick={() => setDialog("approve")}>
            <Check /> Setujui
          </Button>
        </div>
      )}

      {manageActions && (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={() => setDialog("pic")}>
            <UserRoundCog /> Ubah PIC
          </Button>
          <Button variant="ghost" onClick={() => setDialog("due")}>
            <CalendarClock /> Ubah Due Date
          </Button>
        </div>
      )}

      <Dialog open={dialog === "progress"} onClose={() => setDialog(undefined)} title="Update Progress">
        {dialog === "progress" && <ProgressForm {...p} pending={pending} error={error} run={run} />}
      </Dialog>

      <Dialog open={dialog === "approve"} onClose={() => setDialog(undefined)} title="Setujui closing?">
        {dialog === "approve" && (
          <div className="space-y-4">
            <p>Temuan akan berstatus Closed dan tercatat diverifikasi oleh Anda.</p>
            <ErrorText error={error} />
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setDialog(undefined)}>
                Batal
              </Button>
              <Button disabled={pending} onClick={() => run(() => approveClosing(p.findingId))}>
                Setujui
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog open={dialog === "reject"} onClose={() => setDialog(undefined)} title="Tolak closing">
        {dialog === "reject" && <RejectForm {...p} pending={pending} error={error} run={run} />}
      </Dialog>

      <Dialog open={dialog === "pic"} onClose={() => setDialog(undefined)} title="Ubah PIC">
        {dialog === "pic" && <PicForm {...p} pending={pending} error={error} run={run} />}
      </Dialog>

      <Dialog open={dialog === "due"} onClose={() => setDialog(undefined)} title="Ubah due date">
        {dialog === "due" && <DueForm {...p} pending={pending} error={error} run={run} />}
      </Dialog>
    </section>
  );
}

type FormProps = Props & {
  pending: boolean;
  error?: string;
  run: (fn: () => Promise<ActionResult>) => void;
};

function ErrorText({ error }: { error?: string }) {
  return error ? (
    <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
      {error}
    </p>
  ) : null;
}

function ProgressForm(p: FormProps) {
  const [rootCause, setRootCause] = useState(p.rootCause ?? "");
  const [countermeasure, setCountermeasure] = useState(p.countermeasure ?? "");
  const [pct, setPct] = useState(p.progressPct);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        p.run(() => updateProgress(p.findingId, { rootCause, countermeasure, progressPct: pct }));
      }}
    >
      <Field label="Root cause" htmlFor="root_cause">
        <Textarea id="root_cause" value={rootCause} onChange={(e) => setRootCause(e.target.value)} />
      </Field>
      <Field label="Countermeasure" htmlFor="countermeasure" hint="Wajib diisi sebelum ajukan closing.">
        <Textarea id="countermeasure" value={countermeasure} onChange={(e) => setCountermeasure(e.target.value)} />
      </Field>
      <Field label={`Progress: ${pct}%`} htmlFor="progress_pct">
        <input
          id="progress_pct"
          type="range"
          min={0}
          max={100}
          step={10}
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
          className="h-11 w-full accent-primary"
        />
      </Field>
      <ErrorText error={p.error} />
      <Button type="submit" size="lg" className="w-full" disabled={p.pending}>
        {p.pending ? "Menyimpan..." : "Simpan"}
      </Button>
    </form>
  );
}

function RejectForm(p: FormProps) {
  const [reason, setReason] = useState("");
  const [newDue, setNewDue] = useState(p.dueDate);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        p.run(() => rejectClosing(p.findingId, { reason, newDueDate: newDue }));
      }}
    >
      <Field label="Alasan penolakan" htmlFor="reject_reason">
        <Textarea id="reject_reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
      </Field>
      <Field label="Due date" htmlFor="reject_due" hint="Ubah jika ingin memperpanjang. Status kembali ke In Progress.">
        <Input id="reject_due" type="date" value={newDue} onChange={(e) => setNewDue(e.target.value)} />
      </Field>
      <ErrorText error={p.error} />
      <Button type="submit" size="lg" variant="destructive" className="w-full" disabled={p.pending}>
        {p.pending ? "Menyimpan..." : "Tolak Closing"}
      </Button>
    </form>
  );
}

function PicForm(p: FormProps) {
  const [picId, setPicId] = useState(p.picId ?? "");
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        p.run(() => changePic(p.findingId, picId));
      }}
    >
      <Field label="PIC baru" htmlFor="new_pic">
        <NativeSelect id="new_pic" value={picId} onChange={(e) => setPicId(e.target.value)}>
          <option value="">Pilih PIC</option>
          {p.pics.map((u) => (
            <option key={u.id} value={u.id}>
              {u.full_name}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <ErrorText error={p.error} />
      <Button type="submit" size="lg" className="w-full" disabled={p.pending}>
        {p.pending ? "Menyimpan..." : "Simpan"}
      </Button>
    </form>
  );
}

function DueForm(p: FormProps) {
  const [dueDate, setDueDate] = useState(p.dueDate);
  const [reason, setReason] = useState("");
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        p.run(() => changeDueDate(p.findingId, { dueDate, reason }));
      }}
    >
      <Field label="Due date baru" htmlFor="new_due">
        <Input id="new_due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </Field>
      <Field label="Alasan" htmlFor="due_reason">
        <Textarea id="due_reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
      </Field>
      <ErrorText error={p.error} />
      <Button type="submit" size="lg" className="w-full" disabled={p.pending}>
        {p.pending ? "Menyimpan..." : "Simpan"}
      </Button>
    </form>
  );
}
