"use client";

import { useSearchParams } from "next/navigation";

// Shown after requireRole() bounces a user to "/?akses=ditolak".
export function AccessDeniedNotice() {
  const params = useSearchParams();
  if (params.get("akses") !== "ditolak") return null;

  return (
    <p role="alert" className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
      Anda tidak punya akses ke halaman tersebut.
    </p>
  );
}
