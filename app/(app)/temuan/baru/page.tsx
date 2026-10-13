import Link from "next/link";

import { CaptureForm } from "@/components/findings/capture-form";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Temuan Baru · e-Genba PEB" };

export default async function NewFindingPage() {
  const profile = await requireRole(["admin", "auditor"]);
  const supabase = createClient();

  const [session, areas, machines, categories, subcategories, pics] = await Promise.all([
    supabase.from("genba_sessions").select("id, title").eq("status", "active").maybeSingle(),
    supabase.from("areas").select("id, name").eq("is_active", true).order("name"),
    supabase.from("machines").select("id, area_id, code, name").eq("is_active", true).order("code"),
    supabase
      .from("categories")
      .select("id, name, sla_days, color_code")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("subcategories")
      .select("id, category_id, name")
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("profiles")
      .select("id, full_name, role, department")
      .eq("is_active", true)
      .in("role", ["pic", "auditor"])
      .order("full_name"),
  ]);

  if (!session.data) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-lg border border-dashed p-6 text-center">
        <p className="text-lg font-medium">Belum ada sesi genba aktif</p>
        <p className="text-muted-foreground">Temuan hanya bisa dicatat di sesi yang sedang aktif.</p>
        <Button asChild>
          <Link href="/sesi">Buka Sesi Genba</Link>
        </Button>
      </div>
    );
  }

  return (
    <CaptureForm
      data={{
        userId: profile.id,
        session: session.data,
        areas: areas.data ?? [],
        machines: machines.data ?? [],
        categories: categories.data ?? [],
        subcategories: subcategories.data ?? [],
        pics: pics.data ?? [],
      }}
    />
  );
}
