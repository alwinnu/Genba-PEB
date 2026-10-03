"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { activeNavItem, navItemsForRole } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useProfile } from "./profile-provider";

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useProfile();
  const active = activeNavItem(pathname);

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-muted/40 md:flex">
      <div className="flex h-16 items-center border-b px-5">
        <span className="text-lg font-bold">
          <span className="text-primary">e-Genba</span> PEB
        </span>
      </div>
      <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {navItemsForRole(role).map((item) => {
            const Icon = item.icon;
            const isActive = active?.href === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md px-3 text-base font-medium",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
