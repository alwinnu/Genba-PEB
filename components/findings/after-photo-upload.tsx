"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, ImagePlus, Loader2 } from "lucide-react";

import { logAfterPhotos } from "@/app/(app)/temuan/[id]/actions";
import { Button } from "@/components/ui/button";
import { compressPhoto, PhotoError } from "@/lib/image-compress";
import type { StoredPhoto } from "@/lib/photo-store";
import { createClient } from "@/lib/supabase/client";
import { uploadPhotos } from "@/lib/upload-photos";
import { CameraCapture, cameraSupported } from "./camera-capture";

const MAX_AFTER = 5;

// PIC evidence photos: compressed and uploaded right away as photo_type "after".
export function AfterPhotoUpload({
  findingId,
  userId,
  existing,
}: {
  findingId: number;
  userId: string;
  existing: number;
}) {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [cameraOpen, setCameraOpen] = useState(false);
  const room = MAX_AFTER - existing;

  async function handle(files: FileList | File[] | null) {
    if (!files?.length) return;
    setMessage(undefined);
    const list = Array.from(files).slice(0, room);
    const photos: StoredPhoto[] = [];
    const problems: string[] = [];

    setProgress("Memproses foto...");
    for (const file of list) {
      try {
        photos.push({ id: crypto.randomUUID(), blob: await compressPhoto(file) });
      } catch (e) {
        problems.push(e instanceof PhotoError ? e.message : "Foto gagal diproses.");
      }
    }
    if (files.length > room) problems.push(`Maksimal ${MAX_AFTER} foto after.`);

    if (photos.length) {
      const failed = await uploadPhotos(
        createClient(),
        findingId,
        userId,
        photos,
        (done, total) => setProgress(`Mengunggah foto ${done} dari ${total}`),
        "after"
      );
      // The originals are still on the phone, so a retry message is enough here.
      if (failed.length) {
        problems.push(`${failed.length} foto gagal diunggah. Periksa sinyal lalu pilih lagi dari galeri.`);
      }
      const uploaded = photos.length - failed.length;
      if (uploaded > 0) await logAfterPhotos(findingId, uploaded);
    }

    setProgress(undefined);
    setMessage(problems.length ? Array.from(new Set(problems)).join(" ") : undefined);
    router.refresh();
  }

  if (room <= 0) return null;

  return (
    <div className="space-y-2">
      {cameraOpen && (
        <CameraCapture
          maxShots={room}
          onClose={() => setCameraOpen(false)}
          onDone={(blobs) => {
            setCameraOpen(false);
            handle(blobs.map((b, i) => new File([b], `after-${i + 1}.jpg`, { type: "image/jpeg" })));
          }}
          onFallback={() => {
            cameraRef.current?.click();
            setCameraOpen(false);
          }}
        />
      )}
      {[cameraRef, galleryRef].map((ref, i) => (
        <input
          key={i}
          ref={ref}
          type="file"
          accept="image/*"
          {...(i === 0 ? { capture: "environment" as const } : { multiple: true })}
          className="hidden"
          data-testid={i === 0 ? "after-camera-input" : "after-gallery-input"}
          onChange={(e) => {
            handle(e.target.files);
            e.target.value = "";
          }}
        />
      ))}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <Button
          type="button"
          disabled={!!progress}
          onClick={() => (cameraSupported() ? setCameraOpen(true) : cameraRef.current?.click())}
        >
          {progress ? <Loader2 className="animate-spin" /> : <Camera />}
          {progress ?? "Foto After"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Pilih foto after dari galeri"
          disabled={!!progress}
          onClick={() => galleryRef.current?.click()}
        >
          <ImagePlus />
        </Button>
      </div>
      {message && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {message}
        </p>
      )}
    </div>
  );
}
