import { LogOut } from "lucide-react";

import { UserAvatar } from "@/components/layout/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentProfile } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/nav";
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

      <form action={signOut}>
        <Button type="submit" variant="outline" size="lg" className="w-full text-destructive">
          <LogOut />
          Keluar
        </Button>
      </form>
    </div>
  );
}
