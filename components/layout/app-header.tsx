"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";

import { activeNavItem } from "@/lib/nav";
import { Button } from "@/components/ui/button";
import { useProfile } from "./profile-provider";
import { UserAvatar } from "./user-avatar";

export function AppHeader() {
  const pathname = usePathname();
  const profile = useProfile();
  const title = activeNavItem(pathname)?.label ?? "e-Genba PEB";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
      <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>
      {/* Notifications arrive in M7; placeholder only. */}
      <Button variant="ghost" size="icon" aria-label="Notifikasi" disabled>
        <Bell />
      </Button>
      <Link href="/pengaturan" aria-label="Profil dan pengaturan" className="rounded-full">
        <UserAvatar name={profile.full_name} />
      </Link>
    </header>
  );
}
