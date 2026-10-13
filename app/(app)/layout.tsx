import { Suspense } from "react";
import { redirect } from "next/navigation";


import { AccessDeniedNotice } from "@/components/layout/access-denied-notice";
import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { ProfileProvider } from "@/components/layout/profile-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./signout-action";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();

  if (profile === null) {
    // Either no session, or the profile row is missing / unreadable.
    return <AccountProblem message="Profil akun Anda tidak ditemukan. Hubungi admin." />;
  }
  if (!profile.is_active) {
    return <AccountProblem message="Akun Anda dinonaktifkan. Hubungi admin." />;
  }

  return (
    <ProfileProvider profile={profile}>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader />
          {/* pb-24 keeps content clear of the fixed bottom nav on mobile. */}
          <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:pb-6">
            <Suspense>
              <AccessDeniedNotice />
            </Suspense>
            {children}
          </main>
          <div className="pb-20 md:pb-0">
            <AppFooter />
          </div>
        </div>
      </div>
      <BottomNav />
    </ProfileProvider>
  );
}

async function AccountProblem({ message }: { message: string }) {
  // getCurrentProfile returns null without a user too; middleware normally
  // catches that first, but send them to login just in case.
  const {
    data: { user },
  } = await createClient().auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-lg">{message}</p>
      <form action={signOut}>
        <Button type="submit" variant="outline">
          Keluar
        </Button>
      </form>
      <AppFooter />
    </div>
  );
}
