import {
  CalendarDays,
  ClipboardList,
  Database,
  FileBarChart,
  Home,
  ListChecks,
  Plus,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { UserRole } from "@/lib/supabase/types";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
  // Shown in the mobile bottom bar (the rest are reachable via header/sidebar).
  bottom: boolean;
  // Rendered as the large centre "+" button.
  primary?: boolean;
};

const ALL: UserRole[] = ["admin", "auditor", "pic", "viewer"];

// Order matters: this is the order in both bottom nav and sidebar.
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Beranda", icon: Home, roles: ALL, bottom: true },
  { href: "/temuan", label: "Temuan", icon: ClipboardList, roles: ["admin", "auditor", "viewer"], bottom: true },
  { href: "/temuan/baru", label: "Temuan Baru", icon: Plus, roles: ["admin", "auditor"], bottom: true, primary: true },
  { href: "/tugas-saya", label: "Tugas Saya", icon: ListChecks, roles: ["admin", "auditor", "pic"], bottom: true },
  { href: "/laporan", label: "Laporan", icon: FileBarChart, roles: ["admin", "auditor", "viewer"], bottom: true },
  { href: "/sesi", label: "Sesi Genba", icon: CalendarDays, roles: ["admin", "auditor"], bottom: false },
  { href: "/master", label: "Master Data", icon: Database, roles: ["admin"], bottom: false },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings, roles: ALL, bottom: false },
];

export function navItemsForRole(role: UserRole) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function canAccess(role: UserRole, href: string) {
  return NAV_ITEMS.some((item) => item.href === href && item.roles.includes(role));
}

// Longest matching prefix wins, so /temuan/baru beats /temuan.
export function activeNavItem(pathname: string) {
  return NAV_ITEMS.filter((item) =>
    item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/")
  ).sort((a, b) => b.href.length - a.href.length)[0];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  auditor: "Auditor",
  pic: "PIC",
  viewer: "Viewer",
};
