"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth";
import { dbErrorMessage } from "@/lib/db-errors";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/supabase/types";

export type FormState = { error?: string; ok?: boolean } | undefined;

const ROLES: UserRole[] = ["admin", "auditor", "pic", "viewer"];
const NOT_FOUND = "Data tidak ditemukan atau Anda tidak punya izin.";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function optionalText(formData: FormData, key: string) {
  return text(formData, key) || null;
}

function intOrNull(formData: FormData, key: string) {
  const raw = text(formData, key);
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isInteger(n) ? n : NaN;
}

function idOf(formData: FormData) {
  const raw = text(formData, "id");
  return raw ? Number(raw) : null;
}

// Checkbox is only rendered when editing; new records default to active.
function isActive(formData: FormData) {
  return formData.has("is_active_present") ? formData.get("is_active") === "on" : true;
}

async function adminClient() {
  const profile = await requireRole(["admin"]);
  return { supabase: createClient(), profile };
}

function done(): FormState {
  revalidatePath("/master");
  return { ok: true };
}

export async function saveArea(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await adminClient();
  const id = idOf(formData);
  const values = {
    name: text(formData, "name"),
    plant: optionalText(formData, "plant"),
    is_active: isActive(formData),
  };
  if (!values.name) return { error: "Nama area wajib diisi." };

  const { data, error } = id
    ? await supabase.from("areas").update(values).eq("id", id).select("id")
    : await supabase.from("areas").insert(values).select("id");
  if (error) return { error: dbErrorMessage(error, "Nama area sudah dipakai.") };
  if (!data?.length) return { error: NOT_FOUND };
  return done();
}

export async function saveMachine(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await adminClient();
  const id = idOf(formData);
  const areaId = intOrNull(formData, "area_id");
  const code = text(formData, "code");
  if (!areaId) return { error: "Area wajib dipilih." };
  if (!code) return { error: "Kode mesin wajib diisi." };
  const values = {
    area_id: areaId,
    code,
    name: optionalText(formData, "name"),
    is_active: isActive(formData),
  };

  const { data, error } = id
    ? await supabase.from("machines").update(values).eq("id", id).select("id")
    : await supabase.from("machines").insert(values).select("id");
  if (error) return { error: dbErrorMessage(error, "Kode mesin sudah ada di area ini.") };
  if (!data?.length) return { error: NOT_FOUND };
  return done();
}

export async function saveCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await adminClient();
  const id = idOf(formData);
  const name = text(formData, "name");
  const slaDays = intOrNull(formData, "sla_days");
  const sortOrder = intOrNull(formData, "sort_order");
  const color = text(formData, "color_code");
  if (!name) return { error: "Nama kategori wajib diisi." };
  if (slaDays === null || Number.isNaN(slaDays) || slaDays < 1 || slaDays > 365) {
    return { error: "SLA harus angka bulat 1–365 hari." };
  }
  if (Number.isNaN(sortOrder)) return { error: "Urutan harus angka bulat." };
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) return { error: "Warna tidak valid." };
  const values = {
    name,
    sla_days: slaDays,
    color_code: color,
    sort_order: sortOrder ?? 0,
    is_active: isActive(formData),
  };

  const { data, error } = id
    ? await supabase.from("categories").update(values).eq("id", id).select("id")
    : await supabase.from("categories").insert(values).select("id");
  if (error) return { error: dbErrorMessage(error, "Nama kategori sudah dipakai.") };
  if (!data?.length) return { error: NOT_FOUND };
  return done();
}

export async function saveSubcategory(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await adminClient();
  const id = idOf(formData);
  const categoryId = intOrNull(formData, "category_id");
  const name = text(formData, "name");
  if (!categoryId) return { error: "Kategori wajib dipilih." };
  if (!name) return { error: "Nama sub-kategori wajib diisi." };
  const values = { category_id: categoryId, name, is_active: isActive(formData) };

  const { data, error } = id
    ? await supabase.from("subcategories").update(values).eq("id", id).select("id")
    : await supabase.from("subcategories").insert(values).select("id");
  if (error) return { error: dbErrorMessage(error, "Sub-kategori ini sudah ada di kategori tersebut.") };
  if (!data?.length) return { error: NOT_FOUND };
  return done();
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, profile } = await adminClient();
  const id = text(formData, "id");
  const role = text(formData, "role") as UserRole;
  const supervisorId = optionalText(formData, "supervisor_id");
  const values = {
    full_name: text(formData, "full_name"),
    role,
    department: optionalText(formData, "department"),
    supervisor_id: supervisorId,
    is_active: isActive(formData),
  };
  if (!id) return { error: NOT_FOUND };
  if (!values.full_name) return { error: "Nama lengkap wajib diisi." };
  if (!ROLES.includes(role)) return { error: "Role tidak valid." };
  if (supervisorId === id) return { error: "Atasan tidak boleh diri sendiri." };
  // Prevent the only admin from locking themselves out.
  if (id === profile.id && (role !== "admin" || !values.is_active)) {
    return { error: "Anda tidak bisa menurunkan role atau menonaktifkan akun sendiri." };
  }

  const { data, error } = await supabase.from("profiles").update(values).eq("id", id).select("id");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: NOT_FOUND };
  return done();
}

type ToggleTable = "areas" | "machines" | "categories" | "subcategories";

// Soft delete only: master data is never hard-deleted, so old findings keep their references.
export async function setActive(table: ToggleTable, id: number, active: boolean) {
  const { supabase } = await adminClient();
  const { data, error } = await supabase
    .from(table)
    .update({ is_active: active })
    .eq("id", id)
    .select("id");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: NOT_FOUND };
  revalidatePath("/master");
  return { ok: true };
}

export async function setUserActive(id: string, active: boolean) {
  const { supabase, profile } = await adminClient();
  if (id === profile.id && !active) {
    return { error: "Anda tidak bisa menonaktifkan akun sendiri." };
  }
  const { data, error } = await supabase
    .from("profiles")
    .update({ is_active: active })
    .eq("id", id)
    .select("id");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: NOT_FOUND };
  revalidatePath("/master");
  return { ok: true };
}
