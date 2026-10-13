import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { AfterPhotoUpload } from "@/components/findings/after-photo-upload";
import { DetailActions } from "@/components/findings/detail-actions";
import { PhotoGallery } from "@/components/findings/photo-gallery";
import { RetryUpload } from "@/components/findings/retry-upload";
import { CategoryBadge, StatusBadge } from "@/components/findings/status-badge";
import { Timeline } from "@/components/findings/timeline";
import { getCurrentProfile } from "@/lib/auth";
import { dueText, formatDate, formatDateTime, RISK_LABEL } from "@/lib/finding-labels";
import { createClient } from "@/lib/supabase/server";
import { PHOTO_BUCKET } from "@/lib/upload-photos";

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
  const { data: f } = await supabase.from("v_findings").select("*").eq("id", id).maybeSingle();
  if (!f || !f.status) notFound();

  const [area, machine, category, subcategory, session, profiles, photos, logs] = await Promise.all([
    supabase.from("areas").select("name").eq("id", f.area_id!).maybeSingle(),
    f.machine_id
      ? supabase.from("machines").select("code, name").eq("id", f.machine_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("categories").select("name, color_code").eq("id", f.category_id!).maybeSingle(),
    f.subcategory_id
      ? supabase.from("subcategories").select("name").eq("id", f.subcategory_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("genba_sessions").select("title").eq("id", f.session_id!).maybeSingle(),
    // RLS: a PIC only sees their own profile; other names fall back to a placeholder.
    supabase.from("profiles").select("id, full_name, role, is_active").order("full_name"),
    supabase.from("finding_photos").select("storage_path, photo_type").eq("finding_id", id).order("id"),
    supabase.from("activity_logs").select("*").eq("finding_id", id).order("created_at").order("id"),
  ]);

  const userName = new Map((profiles.data ?? []).map((p) => [p.id, p.full_name]));
  const name = (uid: string | null) => (uid ? userName.get(uid) ?? "Pengguna lain" : "-");

  const paths = (photos.data ?? []).map((p) => p.storage_path);
  const signed = paths.length
    ? (await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, 3600)).data ?? []
    : [];
  const urlOf = new Map(signed.map((s) => [s.path, s.signedUrl]));
  const urls = (type: "before" | "after") =>
    (photos.data ?? [])
      .filter((p) => p.photo_type === type)
      .map((p) => urlOf.get(p.storage_path))
      .filter((u): u is string => !!u);
  const before = urls("before");
  const after = urls("after");

  const isVerifier = profile.role === "admin" || profile.role === "auditor";
  const isPic = f.pic_id === profile.id;
  const canActAsPic = isPic || isVerifier;
  const due = dueText(f.due_date, f.status);

  const rows: [string, React.ReactNode][] = [
    ["Sesi", session.data?.title ?? "-"],
    ["Area", area.data?.name ?? "-"],
    ["Mesin / OP", machine.data ? `${machine.data.code}` : f.machine_text ?? "-"],
    ["Sub-kategori", subcategory.data?.name ?? "-"],
    ["Risk level", f.risk_level ? RISK_LABEL[f.risk_level] : "-"],
    ["PIC", name(f.pic_id)],
    ["Dilaporkan", `${name(f.reported_by)} · ${f.created_at ? formatDateTime(f.created_at) : ""}`],
    [
      "Due date",
      <span key="due">
        {formatDate(f.due_date)}
        {due && <span className={`block text-sm ${due.late ? "text-red-700" : "text-muted-foreground"}`}>{due.text}</span>}
      </span>,
    ],
    ["Progress", `${f.progress_pct ?? 0}%`],
  ];
  if (f.status === "closed") {
    rows.push(["Diverifikasi", `${name(f.verified_by)} · ${f.closed_at ? formatDateTime(f.closed_at) : ""}`]);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {searchParams.baru && (
        <p role="status" className="flex items-center gap-2 rounded-lg bg-green-50 p-4 font-medium text-green-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Temuan {searchParams.baru} tersimpan
        </p>
      )}

      <RetryUpload findingId={id} userId={profile.id} />

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold">{f.finding_no}</h2>
          <StatusBadge status={f.status} overdue={f.is_overdue} />
        </div>
        {category.data && <CategoryBadge name={category.data.name} color={category.data.color_code} />}
      </header>

      <p className="whitespace-pre-wrap text-base">{f.description}</p>
      {f.improvement_focus && (
        <p className="text-sm">
          <span className="font-medium">Fokus perbaikan: </span>
          {f.improvement_focus}
        </p>
      )}

      {f.status === "in_progress" && f.reject_reason && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
          <span className="font-semibold">Closing ditolak: </span>
          {f.reject_reason}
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

      {(f.root_cause || f.countermeasure) && (
        <section className="space-y-2 rounded-lg bg-muted/50 p-4 text-sm">
          {f.root_cause && (
            <p>
              <span className="font-semibold">Root cause: </span>
              {f.root_cause}
            </p>
          )}
          {f.countermeasure && (
            <p>
              <span className="font-semibold">Countermeasure: </span>
              {f.countermeasure}
            </p>
          )}
        </section>
      )}

      <PhotoGallery title="Foto Before" urls={before} empty="Belum ada foto." />
      <div className="space-y-2">
        <PhotoGallery title="Foto After" urls={after} empty="Belum ada foto perbaikan." />
        {canActAsPic && (f.status === "open" || f.status === "in_progress") && (
          <AfterPhotoUpload findingId={id} userId={profile.id} existing={after.length} />
        )}
      </div>

      <DetailActions
        findingId={id}
        status={f.status}
        canActAsPic={canActAsPic}
        canVerify={isVerifier}
        rootCause={f.root_cause}
        countermeasure={f.countermeasure}
        progressPct={f.progress_pct ?? 0}
        dueDate={f.due_date ?? ""}
        picId={f.pic_id}
        afterCount={after.length}
        pics={(profiles.data ?? []).filter((p) => p.is_active && (p.role === "pic" || p.role === "auditor"))}
      />

      <Timeline logs={logs.data ?? []} userName={userName} />
    </div>
  );
}
