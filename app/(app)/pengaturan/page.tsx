import Link from "next/link";
import { ChevronRight, LogOut } from "lucide-react";

import { UserAvatar } from "@/components/layout/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentProfile } from "@/lib/auth";
import { navItemsForRole, ROLE_LABELS } from "@/lib/nav";
import { signOut } from "../signout-action";

export default async function SettingsPage() {
  // Layout already guarantees an active profile.
  const profile = (await getCurrentProfile())!;

  const rows = [
    { label: "Nama", value: profile.full_name },
    { label: "Email", value: profile.email },
    { label: "Role", value: ROLE_LABELS[profile.role] },
    { label: "Departemen", value: profile.department ?? "-" },
  ];

  // Menus that don't fit in the mobile bottom bar (sidebar covers desktop).
  const extraMenus = navItemsForRole(profile.role).filter(
    (item) => !item.bottom && item.href !== "/pengaturan"
  );

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <Card>
        <CardContent className="flex items-center gap-4 p-6">
          <UserAvatar name={profile.full_name} className="h-14 w-14 text-lg" />
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{profile.full_name}</p>
            <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="divide-y p-0">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-6 py-4">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="truncate text-right font-medium">{row.value}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {extraMenus.length > 0 && (
        <Card className="md:hidden">
          <CardContent className="divide-y p-0">
            {extraMenus.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-14 items-center gap-3 px-6 font-medium"
                >
                  <Icon className="h-5 w-5 text-muted-foreground" />
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      )}

      <form action={signOut}>
        <Button type="submit" variant="outline" size="lg" className="w-full text-destructive">
          <LogOut />
          Keluar
        </Button>
      </form>
    </div>
  );
}
