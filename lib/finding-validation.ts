// Shared by the capture form (instant feedback) and the server action (authority),
// so both report the same Indonesian messages.

import type { RiskLevel } from "@/lib/supabase/types";

export type FindingInput = {
  areaId: string;
  machineId: string; // "" | machine id | "other"
  machineText: string;
  categoryId: string;
  subcategoryId: string;
  description: string;
  riskLevel: RiskLevel;
  improvementFocus: string;
  picId: string;
  dueDate: string;
};

export type FieldErrors = Partial<Record<keyof FindingInput, string>>;

export const MIN_DESCRIPTION = 10;
const RISKS: RiskLevel[] = ["high", "medium", "low"];

export function validateFinding(input: FindingInput): FieldErrors {
  const e: FieldErrors = {};
  if (!input.areaId) e.areaId = "Area wajib dipilih.";
  if (input.machineId === "other" && !input.machineText.trim()) {
    e.machineText = "Tulis nama mesin/OP.";
  }
  if (!input.categoryId) e.categoryId = "Kategori wajib dipilih.";
  if (input.description.trim().length < MIN_DESCRIPTION) {
    e.description = `Deskripsi minimal ${MIN_DESCRIPTION} karakter.`;
  }
  if (!RISKS.includes(input.riskLevel)) e.riskLevel = "Risk level wajib dipilih.";
  if (!input.picId) e.picId = "PIC wajib dipilih.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) e.dueDate = "Due date wajib diisi.";
  return e;
}
