import Link from "next/link";

import {
  AreaManager,
  CategoryManager,
  MachineManager,
  SubcategoryManager,
  UserManager,
} from "@/components/master/managers";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "area", label: "Area" },
  { key: "mesin", label: "Mesin" },
  { key: "kategori", label: "Kategori" },
  { key: "sub-kategori", label: "Sub-kategori" },
  { key: "pengguna", label: "Pengguna" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export const metadata = { title: "Master Data · e-Genba PEB" };

export default async function MasterPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const profile = await requireRole(["admin"]);
  const tab: TabKey = TABS.some((t) => t.key === searchParams.tab)
    ? (searchParams.tab as TabKey)
    : "area";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <nav aria-label="Tab master data" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <ul className="flex w-max gap-2">
          {TABS.map((t) => (
            <li key={t.key}>
              <Link
                href={`/master?tab=${t.key}`}
                aria-current={tab === t.key ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-full border px-4 text-sm font-medium",
                  tab === t.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background hover:bg-accent"
                )}
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <TabContent tab={tab} currentUserId={profile.id} />
    </div>
  );
}

async function TabContent({ tab, currentUserId }: { tab: TabKey; currentUserId: string }) {
  const supabase = createClient();

  switch (tab) {
    case "area": {
      const { data } = await supabase.from("areas").select("*").order("name");
      return <AreaManager areas={data ?? []} />;
    }
    case "mesin": {
      const [machines, areas] = await Promise.all([
        supabase.from("machines").select("*").order("code"),
        supabase.from("areas").select("*").order("name"),
      ]);
      return <MachineManager machines={machines.data ?? []} areas={areas.data ?? []} />;
    }
    case "kategori": {
      const { data } = await supabase.from("categories").select("*").order("sort_order");
      return <CategoryManager categories={data ?? []} />;
    }
    case "sub-kategori": {
      const [subcategories, categories] = await Promise.all([
        supabase.from("subcategories").select("*").order("name"),
        supabase.from("categories").select("*").order("sort_order"),
      ]);
      return (
        <SubcategoryManager
          subcategories={subcategories.data ?? []}
          categories={categories.data ?? []}
        />
      );
    }
    case "pengguna": {
      const { data } = await supabase.from("profiles").select("*").order("full_name");
      return <UserManager users={data ?? []} currentUserId={currentUserId} />;
    }
  }
}
