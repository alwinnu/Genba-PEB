"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { compressPhoto, PhotoError } from "@/lib/image-compress";
import type { StoredPhoto } from "@/lib/photo-store";
import { CameraCapture, cameraSupported } from "./camera-capture";

export const MAX_PHOTOS = 5;

export function PhotoPicker({
  photos,
  onChange,
  error,
}: {
  photos: StoredPhoto[];
  onChange: (photos: StoredPhoto[]) => void;
  error?: string;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState<string>();
  const [cameraOpen, setCameraOpen] = useState(false);
  const urls = useObjectUrls(photos);
  const full = photos.length >= MAX_PHOTOS;

  async function addFiles(fileList: FileList | File[] | null) {
    if (!fileList?.length) return;
    setMessage(undefined);
    setProcessing(true);

    const room = MAX_PHOTOS - photos.length;
    const files = Array.from(fileList);
    const added: StoredPhoto[] = [];
    const problems: string[] = [];

    for (const file of files.slice(0, room)) {
      try {
        added.push({ id: crypto.randomUUID(), blob: await compressPhoto(file) });
      } catch (e) {
        problems.push(e instanceof PhotoError ? e.message : "Foto gagal diproses.");
      }
    }
    if (files.length > room) problems.push(`Maksimal ${MAX_PHOTOS} foto per temuan.`);

    onChange([...photos, ...added]);
    setMessage(problems.length ? Array.from(new Set(problems)).join(" ") : undefined);
    setProcessing(false);
  }

  function openCamera() {
    if (cameraSupported()) setCameraOpen(true);
    else cameraRef.current?.click();
  }

  return (
    <div className="space-y-4">
      {cameraOpen && (
        <CameraCapture
          maxShots={MAX_PHOTOS - photos.length}
          onClose={() => setCameraOpen(false)}
          onDone={(blobs) => {
            setCameraOpen(false);
            addFiles(blobs.map((b, i) => new File([b], `kamera-${i + 1}.jpg`, { type: "image/jpeg" })));
          }}
          onFallback={() => {
            cameraRef.current?.click();
            setCameraOpen(false);
          }}
        />
      )}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        data-testid="camera-input"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        data-testid="gallery-input"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <Button
        type="button"
        className="h-16 w-full text-lg [&_svg]:size-7"
        disabled={full || processing}
        onClick={openCamera}
      >
        {processing ? <Loader2 className="animate-spin" /> : <Camera />}
        {processing ? "Memproses foto..." : "Ambil Foto"}
      </Button>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={full || processing}
        onClick={() => galleryRef.current?.click()}
      >
        <ImagePlus />
        Pilih dari Galeri
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {photos.length} dari {MAX_PHOTOS} foto · minimal 1
      </p>

      {(message || error) && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {message ?? error}
        </p>
      )}

      {photos.length > 0 && (
        <ul className="grid grid-cols-3 gap-2">
          {photos.map((photo, i) => (
            <li key={photo.id} className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
              {urls[photo.id] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urls[photo.id]} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
              )}
              <button
                type="button"
                aria-label={`Hapus foto ${i + 1}`}
                onClick={() => onChange(photos.filter((p) => p.id !== photo.id))}
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white">
                  <X className="h-4 w-4" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Object URLs for thumbnails, revoked when photos go away.
function useObjectUrls(photos: StoredPhoto[]) {
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const p of photos) next[p.id] = URL.createObjectURL(p.blob);
    setUrls(next);
    return () => Object.values(next).forEach((u) => URL.revokeObjectURL(u));
  }, [photos]);

  return urls;
}
