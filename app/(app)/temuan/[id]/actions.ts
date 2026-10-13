"use server";

import { revalidatePath } from "next/cache";

import { getCurrentProfile } from "@/lib/auth";
import { dbErrorMessage } from "@/lib/db-errors";
import { formatDate } from "@/lib/finding-labels";
import { createClient } from "@/lib/supabase/server";
import type { Database, FindingStatus } from "@/lib/supabase/types";

export type ActionResult = { ok?: boolean; error?: string };

type Update = Database["public"]["Tables"]["findings"]["Update"];
const STALE = "Status temuan sudah berubah. Muat ulang halaman.";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

async function context(findingId: number) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Sesi login habis. Silakan masuk lagi." } as const;
  const supabase = createClient();
  const { data: finding } = await supabase
    .from("findings")
    .select("id, status, pic_id, countermeasure, due_date")
    .eq("id", findingId)
    .maybeSingle();
  if (!finding) return { error: "Temuan tidak ditemukan." } as const;

  const isVerifier = profile.role === "admin" || profile.role === "auditor";
  const isPic = finding.pic_id === profile.id;
  return { profile, supabase, finding, isVerifier, isPic } as const;
}

// Conditional update: only applies if the status is still what the user saw,
// so two people acting at once can't skip a step.
async function update(
  supabase: ReturnType<typeof createClient>,
  id: number,
  expected: FindingStatus[],
  values: Update
): Promise<ActionResult> {
  const { data, error } = await supabase
    .from("findings")
    .update(values)
    .eq("id", id)
    .in("status", expected)
    .select("id");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: STALE };
  return { ok: true };
}

async function log(
  supabase: ReturnType<typeof createClient>,
  findingId: number,
  userId: string,
  action: string,
  note?: string | null
) {
  // Status transitions are also logged by the DB trigger (status_change);
  // this row carries the human-readable action and note.
  await supabase.from("activity_logs").insert({ finding_id: findingId, user_id: userId, action, note: note ?? null });
}

function done(id: number): ActionResult {
  revalidatePath(`/temuan/${id}`);
  revalidatePath("/temuan");
  revalidatePath("/tugas-saya");
  return { ok: true };
}

export async function updateProgress(
  id: number,
  input: { rootCause: string; countermeasure: string; progressPct: number }
): Promise<ActionResult> {
  const ctx = await context(id);
  if ("error" in ctx) return { error: ctx.error };
  const { supabase, finding, profile } = ctx;
  if (!ctx.isPic && !ctx.isVerifier) return { error: "Hanya PIC temuan ini yang bisa update progress." };
  if (finding.status !== "open" && finding.status !== "in_progress") return { error: STALE };

  const pct = Math.round(input.progressPct);
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) return { error: "Progress harus 0–100%." };
  if (!input.rootCause.trim() && !input.countermeasure.trim()) {
    return { error: "Isi root cause atau countermeasure." };
  }

  const res = await update(supabase, id, ["open", "in_progress"], {
    root_cause: input.rootCause.trim() || null,
    countermeasure: input.countermeasure.trim() || null,
    progress_pct: pct,
    status: "in_progress",
  });
  if (res.error) return res;
  await log(supabase, id, profile.id, "progress_update", `Progress ${pct}%`);
  return done(id);
}

export async function submitClosing(id: number): Promise<ActionResult> {
  const ctx = await context(id);
  if ("error" in ctx) return { error: ctx.error };
  const { supabase, finding, profile } = ctx;
  if (!ctx.isPic && !ctx.isVerifier) return { error: "Hanya PIC temuan ini yang bisa mengajukan closing." };
  if (finding.status !== "in_progress") return { error: "Isi update progress terlebih dahulu." };
  if (!finding.countermeasure?.trim()) return { error: "Countermeasure belum diisi." };

  const { count } = await supabase
    .from("finding_photos")
    .select("id", { count: "exact", head: true })
    .eq("finding_id", id)
    .eq("photo_type", "after");
  if (!count) return { error: "Unggah minimal 1 foto after." };

  const res = await update(supabase, id, ["in_progress"], { status: "waiting_verification" });
  if (res.error) return res;
  await log(supabase, id, profile.id, "closing_submitted");
  return done(id);
}

export async function approveClosing(id: number): Promise<ActionResult> {
  const ctx = await context(id);
  if ("error" in ctx) return { error: ctx.error };
  // A PIC can never close a finding (also enforced by the DB trigger).
  if (!ctx.isVerifier) return { error: "Hanya auditor/admin yang bisa menyetujui closing." };

  const res = await update(ctx.supabase, id, ["waiting_verification"], {
    status: "closed",
    closed_at: new Date().toISOString(),
    verified_by: ctx.profile.id,
  });
  if (res.error) return res;
  await log(ctx.supabase, id, ctx.profile.id, "closing_approved");
  return done(id);
}

export async function rejectClosing(
  id: number,
  input: { reason: string; newDueDate: string }
): Promise<ActionResult> {
  const ctx = await context(id);
  if ("error" in ctx) return { error: ctx.error };
  if (!ctx.isVerifier) return { error: "Hanya auditor/admin yang bisa menolak closing." };
  const reason = input.reason.trim();
  if (!reason) return { error: "Alasan penolakan wajib diisi." };
  if (input.newDueDate && !DATE_RE.test(input.newDueDate)) return { error: "Due date baru tidak valid." };

  const extend = input.newDueDate && input.newDueDate !== ctx.finding.due_date;
  const res = await update(ctx.supabase, id, ["waiting_verification"], {
    status: "in_progress",
    reject_reason: reason,
    ...(extend ? { due_date: input.newDueDate } : {}),
  });
  if (res.error) return res;
  const note = extend ? `${reason} · Due date diperpanjang ke ${formatDate(input.newDueDate)}` : reason;
  await log(ctx.supabase, id, ctx.profile.id, "closing_rejected", note);
  return done(id);
}

export async function changePic(id: number, picId: string): Promise<ActionResult> {
  const ctx = await context(id);
  if ("error" in ctx) return { error: ctx.error };
  if (!ctx.isVerifier) return { error: "Hanya auditor/admin yang bisa mengganti PIC." };
  if (ctx.finding.status === "closed") return { error: "Temuan sudah closed." };
  if (!picId || picId === ctx.finding.pic_id) return { error: "Pilih PIC yang berbeda." };

  const { data: pics } = await ctx.supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", [picId, ctx.finding.pic_id ?? picId]);
  const newPic = pics?.find((p) => p.id === picId);
  if (!newPic) return { error: "PIC tidak ditemukan." };
  const oldName = pics?.find((p) => p.id === ctx.finding.pic_id)?.full_name ?? "-";

  const { error } = await ctx.supabase.from("findings").update({ pic_id: picId }).eq("id", id);
  if (error) return { error: dbErrorMessage(error) };
  await log(ctx.supabase, id, ctx.profile.id, "pic_changed", `${oldName} → ${newPic.full_name}`);
  return done(id);
}

export async function changeDueDate(id: number, input: { dueDate: string; reason: string }): Promise<ActionResult> {
  const ctx = await context(id);
  if ("error" in ctx) return { error: ctx.error };
  if (!ctx.isVerifier) return { error: "Hanya auditor/admin yang bisa mengubah due date." };
  if (ctx.finding.status === "closed") return { error: "Temuan sudah closed." };
  if (!DATE_RE.test(input.dueDate)) return { error: "Due date wajib diisi." };
  if (!input.reason.trim()) return { error: "Alasan perubahan wajib diisi." };
  if (input.dueDate === ctx.finding.due_date) return { error: "Due date tidak berubah." };

  const { error } = await ctx.supabase.from("findings").update({ due_date: input.dueDate }).eq("id", id);
  if (error) return { error: dbErrorMessage(error) };
  await log(
    ctx.supabase,
    id,
    ctx.profile.id,
    "due_date_changed",
    `${formatDate(ctx.finding.due_date)} → ${formatDate(input.dueDate)} · ${input.reason.trim()}`
  );
  return done(id);
}

// Called by the client after after-photos finished uploading.
export async function logAfterPhotos(id: number, count: number): Promise<ActionResult> {
  const ctx = await context(id);
  if ("error" in ctx) return { error: ctx.error };
  await log(ctx.supabase, id, ctx.profile.id, "photo_after_added", `${count} foto`);
  return done(id);
}
