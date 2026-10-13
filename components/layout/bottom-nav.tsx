"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { activeNavItem, navItemsForRole } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useProfile } from "./profile-provider";

export function BottomNav() {
  const pathname = usePathname();
  const { role } = useProfile();
  const active = activeNavItem(pathname);
  const items = navItemsForRole(role).filter((item) => item.bottom);

  // The capture form pins its own Save bar to the bottom; avoid stray taps on the nav.
  if (pathname === "/temuan/baru") return null;

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-16 items-stretch justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = active?.href === item.href;

          if (item.primary) {
            return (
              <li key={item.href} className="flex flex-1 items-center justify-center">
                <Link
                  href={item.href}
                  aria-label={item.label}
                  className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background active:scale-95"
                >
                  <Icon className="h-7 w-7" />
                </Link>
              </li>
            );
          }

          return (
            <li key={item.href} className="flex flex-1">
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="h-6 w-6" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
