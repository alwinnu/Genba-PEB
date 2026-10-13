import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { RetryUpload } from "@/components/findings/retry-upload";
import { Badge } from "@/components/ui/badge";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { FindingStatus, RiskLevel } from "@/lib/supabase/types";
import { PHOTO_BUCKET } from "@/lib/upload-photos";

// Minimal detail view for M3 (redirect target after capture).
// Full detail, timeline and status workflow arrive in M4.

const STATUS_LABEL: Record<FindingStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting_verification: "Menunggu Verifikasi",
  closed: "Closed",
};
const RISK_LABEL: Record<RiskLevel, string> = { high: "High", medium: "Medium", low: "Low" };
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" });

export default async function FindingDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { baru?: string };
}) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  const profile = (await getCurrentProfile())!;
  const supabase = createClient();

  // RLS decides visibility: a PIC only gets rows assigned to or reported by them.
  const { data: finding } = await supabase.from("v_findings").select("*").eq("id", id).maybeSingle();
  if (!finding) notFound();

  const [area, machine, category, subcategory, pic, photos] = await Promise.all([
    supabase.from("areas").select("name").eq("id", finding.area_id!).maybeSingle(),
    finding.machine_id
      ? supabase.from("machines").select("code, name").eq("id", finding.machine_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("categories").select("name, color_code").eq("id", finding.category_id!).maybeSingle(),
    finding.subcategory_id
      ? supabase.from("subcategories").select("name").eq("id", finding.subcategory_id).maybeSingle()
      : Promise.resolve({ data: null }),
    finding.pic_id
      ? supabase.from("profiles").select("full_name").eq("id", finding.pic_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("finding_photos").select("storage_path, photo_type").eq("finding_id", id).order("id"),
  ]);

  const paths = (photos.data ?? []).map((p) => p.storage_path);
  const signed = paths.length
    ? (await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, 3600)).data ?? []
    : [];

  const rows: [string, string][] = [
    ["Area", area.data?.name ?? "-"],
    ["Mesin / OP", machine.data ? machine.data.code : finding.machine_text ?? "-"],
    ["Kategori", [category.data?.name, subcategory.data?.name].filter(Boolean).join(" · ") || "-"],
    ["Risk level", finding.risk_level ? RISK_LABEL[finding.risk_level] : "-"],
    ["PIC", pic.data?.full_name ?? "-"],
    ["Due date", finding.due_date ? dateFormat.format(new Date(finding.due_date)) : "-"],
  ];

  return (
    <div className="mx-auto max-w-lg space-y-5">
      {searchParams.baru && (
        <p role="status" className="flex items-center gap-2 rounded-lg bg-green-50 p-4 font-medium text-green-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Temuan {searchParams.baru} tersimpan
        </p>
      )}

      <RetryUpload findingId={id} userId={profile.id} />

      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-2xl font-semibold">{finding.finding_no}</h2>
        {finding.status && <Badge variant="info">{STATUS_LABEL[finding.status]}</Badge>}
        {finding.is_overdue && <Badge className="bg-red-100 text-red-800">Overdue</Badge>}
      </div>

      <p className="whitespace-pre-wrap text-base">{finding.description}</p>
      {finding.improvement_focus && (
        <p className="text-sm">
          <span className="font-medium">Fokus perbaikan: </span>
          {finding.improvement_focus}
        </p>
      )}

      <dl className="divide-y rounded-lg border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {signed.length > 0 && (
        <ul className="grid grid-cols-2 gap-2">
          {signed.map((s, i) =>
            s.signedUrl ? (
              <li key={s.path ?? i} className="aspect-square overflow-hidden rounded-lg border bg-muted">
                <a href={s.signedUrl} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.signedUrl} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
                </a>
              </li>
            ) : null
          )}
        </ul>
      )}
    </div>
  );
}
