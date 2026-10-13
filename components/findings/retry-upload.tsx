"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getPhotos, setPhotos, type StoredPhoto } from "@/lib/photo-store";
import { createClient } from "@/lib/supabase/client";
import { uploadPhotos } from "@/lib/upload-photos";

// Photos that failed to upload right after saving are kept in IndexedDB on
// this device; this banner lets the user push them again.
export function RetryUpload({ findingId, userId }: { findingId: number; userId: string }) {
  const router = useRouter();
  const key = String(findingId);
  const [pending, setPending] = useState<StoredPhoto[]>([]);
  const [progress, setProgress] = useState<string>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    getPhotos("pending", key).then(setPending);
  }, [key]);

  if (pending.length === 0) return null;

  async function retry() {
    setError(undefined);
    setProgress("Mengunggah...");
    const failed = await uploadPhotos(createClient(), findingId, userId, pending, (done, total) =>
      setProgress(`Mengunggah foto ${done} dari ${total}`)
    );
    await setPhotos("pending", key, failed);
    setPending(failed);
    setProgress(undefined);
    if (failed.length) setError("Masih gagal. Periksa sinyal lalu coba lagi.");
    router.refresh();
  }

  return (
    <div role="alert" className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-4">
      <p className="font-medium text-amber-900">
        {pending.length} foto belum terunggah. Temuan sudah tersimpan.
      </p>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button onClick={retry} disabled={!!progress} className="w-full">
        {progress ? <Loader2 className="animate-spin" /> : <RotateCw />}
        {progress ?? "Coba unggah ulang"}
      </Button>
    </div>
  );
}
