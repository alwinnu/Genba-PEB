"use client";

import { createContext, useContext } from "react";

import type { Profile } from "@/lib/supabase/types";

const ProfileContext = createContext<Profile | null>(null);

export function ProfileProvider({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  return <ProfileContext.Provider value={profile}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const profile = useContext(ProfileContext);
  if (!profile) throw new Error("useProfile must be used inside ProfileProvider");
  return profile;
}
