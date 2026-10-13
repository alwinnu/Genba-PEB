"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { createFinding } from "@/app/(app)/temuan/baru/actions";
import { Field } from "@/components/master/entity-manager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import {
  MIN_DESCRIPTION,
  validateFinding,
  type FieldErrors,
  type FindingInput,
} from "@/lib/finding-validation";
import { getPhotos, setPhotos, type StoredPhoto } from "@/lib/photo-store";
import { createClient } from "@/lib/supabase/client";
import type { Database, RiskLevel } from "@/lib/supabase/types";
import { uploadPhotos } from "@/lib/upload-photos";
import { cn } from "@/lib/utils";
import { PhotoPicker } from "./photo-picker";

type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];

export type CaptureData = {
  userId: string;
  session: { id: number; title: string };
  areas: Pick<Row<"areas">, "id" | "name">[];
  machines: Pick<Row<"machines">, "id" | "area_id" | "code" | "name">[];
  categories: Pick<Row<"categories">, "id" | "name" | "sla_days" | "color_code">[];
  subcategories: Pick<Row<"subcategories">, "id" | "category_id" | "name">[];
  pics: Pick<Row<"profiles">, "id" | "full_name" | "role" | "department">[];
};

const EMPTY: FindingInput = {
  areaId: "",
  machineId: "",
  machineText: "",
  categoryId: "",
  subcategoryId: "",
  description: "",
  riskLevel: "medium",
  improvementFocus: "",
  picId: "",
  dueDate: "",
};

const RISKS: { value: RiskLevel; label: string; active: string }[] = [
  { value: "high", label: "High", active: "border-red-600 bg-red-600 text-white" },
  { value: "medium", label: "Medium", active: "border-amber-500 bg-amber-500 text-white" },
  { value: "low", label: "Low", active: "border-green-600 bg-green-600 text-white" },
];

// Field order for scrolling to the first error.
const FIELD_ORDER: (keyof FindingInput)[] = [
  "areaId",
  "machineId",
  "machineText",
  "categoryId",
  "subcategoryId",
  "description",
  "riskLevel",
  "picId",
  "dueDate",
];

function addDaysLocal(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

// "TAPPING CENTER (EL) · CRANK CASE L · K81" → "TAPPING CENTER (EL)"
function machineLabel(m: { code: string; name: string | null }) {
  const short = m.name?.split(" · ")[0];
  return short ? `${m.code} — ${short}` : m.code;
}

export function CaptureForm({ data }: { data: CaptureData }) {
  const router = useRouter();
  const draftKey = `egenba:draft:${data.userId}`;

  const [step, setStep] = useState<1 | 2>(1);
  const [photos, setPhotoState] = useState<StoredPhoto[]>([]);
  const [values, setValues] = useState<FindingInput>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [photoError, setPhotoError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [progress, setProgress] = useState<string>();
  const [restored, setRestored] = useState(false);
  const saving = progress !== undefined;
  const formRef = useRef<HTMLFormElement>(null);

  const category = data.categories.find((c) => String(c.id) === values.categoryId);
  const machines = useMemo(
    () => data.machines.filter((m) => String(m.area_id) === values.areaId),
    [data.machines, values.areaId]
  );
  const subcategories = data.subcategories.filter((s) => String(s.category_id) === values.categoryId);

  // Restore draft (fields from localStorage, photos from IndexedDB).
  useEffect(() => {
    (async () => {
      try {
        const raw = localStorage.getItem(draftKey);
        if (raw) {
          const saved = JSON.parse(raw) as { values: FindingInput; step: 1 | 2 };
          setValues({ ...EMPTY, ...saved.values });
          setStep(saved.step === 2 ? 2 : 1);
        }
      } catch {
        // corrupt or unavailable storage: start fresh
      }
      setPhotoState(await getPhotos("draft", draftKey));
      setRestored(true);
    })();
  }, [draftKey]);

  // Persist draft on every change (after restore, so we don't wipe it first).
  useEffect(() => {
    if (!restored || saving) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify({ values, step }));
    } catch {
      // ignore quota / private mode
    }
  }, [restored, saving, values, step, draftKey]);

  function updatePhotos(next: StoredPhoto[]) {
    setPhotoState(next);
    setPhotoError(undefined);
    setPhotos("draft", draftKey, next);
  }

  function set<K extends keyof FindingInput>(key: K, value: FindingInput[K]) {
    setValues((v) => {
      const next = { ...v, [key]: value };
      if (key === "areaId") {
        next.machineId = "";
        next.machineText = "";
      }
      if (key === "machineId" && value !== "other") next.machineText = "";
      if (key === "categoryId") {
        next.subcategoryId = "";
        const cat = data.categories.find((c) => String(c.id) === value);
        if (cat) next.dueDate = addDaysLocal(cat.sla_days);
      }
      return next;
    });
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function goToDetails() {
    if (photos.length === 0) {
      setPhotoError("Minimal 1 foto wajib.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0 });
  }

  function focusFirstError(errs: FieldErrors) {
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setFormError(undefined);

    if (photos.length === 0) {
      setStep(1);
      setPhotoError("Minimal 1 foto wajib.");
      return;
    }
    const clientErrors = validateFinding(values);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      focusFirstError(clientErrors);
      return;
    }

    setProgress("Menyimpan temuan...");
    let result;
    try {
      result = await createFinding(values);
    } catch {
      result = { ok: false as const, error: "Tidak dapat terhubung ke server. Periksa sinyal lalu coba lagi." };
    }
    if (!result.ok) {
      setProgress(undefined);
      if (result.fieldErrors) {
        setErrors(result.fieldErrors);
        focusFirstError(result.fieldErrors);
      }
      setFormError(result.error ?? "Periksa kembali isian yang ditandai.");
      return;
    }

    // The finding exists now. From here on, failures never roll it back.
    const failed = await uploadPhotos(createClient(), result.id, data.userId, photos, (done, total) =>
      setProgress(`Mengunggah foto ${done} dari ${total}`)
    );
    if (failed.length) await setPhotos("pending", String(result.id), failed);

    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
    await setPhotos("draft", draftKey, []);
    router.push(`/temuan/${result.id}?baru=${encodeURIComponent(result.findingNo)}`);
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="mx-auto max-w-lg">
      <ol className="mb-5 grid grid-cols-2 gap-2 text-sm font-medium" aria-label="Langkah">
        {["1. Foto", "2. Detail"].map((label, i) => (
          <li
            key={label}
            aria-current={step === i + 1 ? "step" : undefined}
            className={cn(
              "rounded-full border-b-4 pb-1 text-center",
              step >= i + 1 ? "border-primary text-foreground" : "border-muted text-muted-foreground"
            )}
          >
            {label}
          </li>
        ))}
      </ol>

      {step === 1 ? (
        <>
          <PhotoPicker photos={photos} onChange={updatePhotos} error={photoError} />
          <ActionBar>
            <Button type="button" size="lg" className="w-full" onClick={goToDetails}>
              Lanjut ({photos.length} foto)
            </Button>
          </ActionBar>
        </>
      ) : (
        <div className="space-y-5">
          <div className="rounded-lg bg-muted px-4 py-3 text-sm">
            <span className="text-muted-foreground">Sesi: </span>
            <span className="font-medium">{data.session.title}</span>
            <span className="text-muted-foreground"> · {photos.length} foto</span>
          </div>

          <FieldBox name="areaId" label="Area" error={errors.areaId}>
            <NativeSelect id="areaId" value={values.areaId} onChange={(e) => set("areaId", e.target.value)}>
              <option value="">Pilih area</option>
              {data.areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </NativeSelect>
          </FieldBox>

          <FieldBox name="machineId" label="Mesin / OP" error={errors.machineId}>
            <NativeSelect
              id="machineId"
              value={values.machineId}
              disabled={!values.areaId}
              onChange={(e) => set("machineId", e.target.value)}
            >
              <option value="">{values.areaId ? "Pilih mesin (opsional)" : "Pilih area dulu"}</option>
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {machineLabel(m)}
                </option>
              ))}
              <option value="other">Lainnya (tulis manual)</option>
            </NativeSelect>
          </FieldBox>

          {values.machineId === "other" && (
            <FieldBox name="machineText" label="Nama mesin / OP / lokasi" error={errors.machineText}>
              <Input
                id="machineText"
                value={values.machineText}
                onChange={(e) => set("machineText", e.target.value)}
                placeholder="mis. Area QC, rak part"
              />
            </FieldBox>
          )}

          <FieldBox name="categoryId" label="Kategori" error={errors.categoryId}>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Kategori">
              {data.categories.map((c) => {
                const selected = values.categoryId === String(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => set("categoryId", String(c.id))}
                    className={cn(
                      "flex min-h-12 items-center gap-2 rounded-md border-2 px-3 text-left font-medium",
                      selected ? "border-foreground bg-accent" : "border-input"
                    )}
                  >
                    <span
                      aria-hidden
                      className="h-4 w-4 shrink-0 rounded-full"
                      style={{ backgroundColor: c.color_code ?? "#6B7280" }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </FieldBox>

          {subcategories.length > 0 && (
            <FieldBox name="subcategoryId" label="Sub-kategori" error={errors.subcategoryId}>
              <NativeSelect
                id="subcategoryId"
                value={values.subcategoryId}
                onChange={(e) => set("subcategoryId", e.target.value)}
              >
                <option value="">Pilih sub-kategori (opsional)</option>
                {subcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </NativeSelect>
            </FieldBox>
          )}

          <FieldBox
            name="description"
            label="Deskripsi temuan"
            error={errors.description}
            hint={`${values.description.trim().length} karakter · minimal ${MIN_DESCRIPTION}`}
          >
            <Textarea
              id="description"
              value={values.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Kondisi aktual yang ditemukan"
            />
          </FieldBox>

          <FieldBox name="riskLevel" label="Risk level" error={errors.riskLevel}>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Risk level">
              {RISKS.map((r) => {
                const selected = values.riskLevel === r.value;
                return (
                  <button
                    key={r.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => set("riskLevel", r.value)}
                    className={cn(
                      "min-h-12 rounded-md border-2 font-semibold",
                      selected ? r.active : "border-input"
                    )}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </FieldBox>

          <FieldBox name="improvementFocus" label="Fokus perbaikan" error={errors.improvementFocus}>
            <Textarea
              id="improvementFocus"
              value={values.improvementFocus}
              onChange={(e) => set("improvementFocus", e.target.value)}
              placeholder="Opsional — tindakan yang diharapkan"
            />
          </FieldBox>

          <FieldBox name="picId" label="PIC" error={errors.picId}>
            <NativeSelect id="picId" value={values.picId} onChange={(e) => set("picId", e.target.value)}>
              <option value="">Pilih PIC</option>
              {data.pics.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                  {p.department ? ` (${p.department})` : ""}
                </option>
              ))}
            </NativeSelect>
          </FieldBox>

          <FieldBox
            name="dueDate"
            label="Due date"
            error={errors.dueDate}
            hint={category ? `SLA ${category.name}: ${category.sla_days} hari` : "Terisi otomatis setelah kategori dipilih"}
          >
            <Input
              id="dueDate"
              type="date"
              value={values.dueDate}
              onChange={(e) => set("dueDate", e.target.value)}
            />
          </FieldBox>

          {formError && (
            <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {formError}
            </p>
          )}

          <ActionBar>
            <div className="grid grid-cols-[auto_1fr] gap-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                aria-label="Kembali ke foto"
                disabled={saving}
                onClick={() => setStep(1)}
              >
                <ArrowLeft />
              </Button>
              <Button type="submit" size="lg" disabled={saving}>
                {saving && <Loader2 className="animate-spin" />}
                {progress ?? "Simpan Temuan"}
              </Button>
            </div>
          </ActionBar>
        </div>
      )}
    </form>
  );
}

function FieldBox({
  name,
  label,
  error,
  hint,
  children,
}: {
  name: keyof FindingInput;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div data-field={name}>
      <Field label={label} htmlFor={name} hint={hint}>
        {children}
      </Field>
      {error && (
        <p role="alert" className="mt-1 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// Thumb-reachable action bar pinned to the bottom of the screen.
function ActionBar({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="h-24" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:sticky md:mt-6 md:border-0 md:px-0">
        <div className="mx-auto max-w-lg">{children}</div>
      </div>
    </>
  );
}
