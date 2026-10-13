"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth";
import { dbErrorMessage } from "@/lib/db-errors";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: boolean } | undefined;

const ROLES = ["admin", "auditor"] as const;
const ANOTHER_ACTIVE = "Masih ada sesi lain yang aktif. Muat ulang halaman lalu coba lagi.";

export async function createSession(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireRole([...ROLES]);
  const title = String(formData.get("title") ?? "").trim();
  const executionDate = String(formData.get("execution_date") ?? "");
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!title) return { error: "Judul sesi wajib diisi." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(executionDate)) {
    return { error: "Tanggal pelaksanaan wajib diisi." };
  }

  const supabase = createClient();
  const { error } = await supabase.from("genba_sessions").insert({
    title,
    execution_date: executionDate,
    period: executionDate.slice(0, 7), // YYYY-MM
    notes,
    created_by: profile.id,
  });
  if (error) return { error: dbErrorMessage(error) };

  revalidatePath("/sesi");
  return { ok: true };
}

// Only one session may be active (unique index idx_one_active_session).
// The current active one is completed first, then the target is activated;
// if activation fails the previous session is restored.
export async function activateSession(id: number) {
  await requireRole([...ROLES]);
  const supabase = createClient();

  const { data: current, error: readError } = await supabase
    .from("genba_sessions")
    .select("id")
    .eq("status", "active")
    .maybeSingle();
  if (readError) return { error: dbErrorMessage(readError) };
  if (current?.id === id) return { ok: true };

  if (current) {
    const { error } = await supabase
      .from("genba_sessions")
      .update({ status: "completed" })
      .eq("id", current.id);
    if (error) return { error: dbErrorMessage(error) };
  }

  const { data, error } = await supabase
    .from("genba_sessions")
    .update({ status: "active" })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) {
    if (current) {
      await supabase.from("genba_sessions").update({ status: "active" }).eq("id", current.id);
    }
    if (error?.code === "23505") return { error: ANOTHER_ACTIVE };
    return { error: error ? dbErrorMessage(error) : "Sesi tidak ditemukan." };
  }

  revalidatePath("/sesi");
  return { ok: true };
}

export async function completeSession(id: number) {
  await requireRole([...ROLES]);
  const supabase = createClient();
  const { data, error } = await supabase
    .from("genba_sessions")
    .update({ status: "completed" })
    .eq("id", id)
    .eq("status", "active")
    .select("id");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: "Sesi sudah tidak aktif. Muat ulang halaman." };

  revalidatePath("/sesi");
  return { ok: true };
}
