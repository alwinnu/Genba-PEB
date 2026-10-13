"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Check, Flashlight, FlashlightOff, X } from "lucide-react";

import { Button } from "@/components/ui/button";

// In-page camera via getUserMedia. Unlike <input capture>, the browser never
// hands over to the phone's camera app, so low-memory Android phones can't kill
// the page while a photo is taken; frames are also captured at ≤1920px, so a
// 50MP+ sensor never has to be decoded in full.

const MAX_SIDE = 1920;

export function cameraSupported() {
  return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

export function CameraCapture({
  maxShots,
  onDone,
  onClose,
  onFallback,
}: {
  maxShots: number;
  onDone: (blobs: Blob[]) => void;
  onClose: () => void;
  // Opens the phone's own camera app instead (needs a user tap, so it's a button).
  onFallback: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream>();
  const [shots, setShots] = useState<Blob[]>([]);
  const [error, setError] = useState<string>();
  const [ready, setReady] = useState(false);
  const [torch, setTorch] = useState<boolean>();
  const [flash, setFlash] = useState(false);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = undefined;
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current!;
        video.srcObject = stream;
        await video.play();
        setReady(true);
        // "torch" is not in the TS DOM types yet; Chrome on Android exposes it.
        const caps = stream.getVideoTracks()[0].getCapabilities?.() as { torch?: boolean } | undefined;
        if (caps?.torch) setTorch(false);
      } catch (e) {
        const denied = e instanceof DOMException && e.name === "NotAllowedError";
        setError(
          denied
            ? "Izin kamera ditolak. Izinkan kamera untuk situs ini, atau pakai aplikasi kamera HP."
            : "Kamera tidak bisa dibuka di browser ini."
        );
      }
    })();
    return () => {
      cancelled = true;
      stop();
    };
  }, [stop]);

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || torch === undefined) return;
    try {
      await track.applyConstraints({ advanced: [{ torch: !torch } as MediaTrackConstraintSet] });
      setTorch(!torch);
    } catch {
      setTorch(undefined);
    }
  }

  async function capture() {
    const video = videoRef.current;
    if (!video || !ready || shots.length >= maxShots) return;
    const scale = Math.min(1, MAX_SIDE / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    canvas.width = canvas.height = 0;
    if (!blob) return;

    setFlash(true);
    setTimeout(() => setFlash(false), 120);
    const next = [...shots, blob];
    setShots(next);
    if (next.length >= maxShots) finish(next);
  }

  function finish(result = shots) {
    stop();
    onDone(result);
  }

  function close() {
    stop();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white" role="dialog" aria-label="Kamera">
      <div className="relative flex-1 overflow-hidden">
        <video ref={videoRef} playsInline muted className="h-full w-full object-cover" data-testid="camera-video" />
        {flash && <div className="absolute inset-0 bg-white/70" aria-hidden />}

        {!ready && !error && (
          <p className="absolute inset-0 flex items-center justify-center text-lg">Membuka kamera...</p>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <p role="alert" className="text-lg">
              {error}
            </p>
            <Button
              size="lg"
              onClick={() => {
                stop();
                onFallback();
              }}
            >
              <Camera /> Pakai aplikasi kamera HP
            </Button>
          </div>
        )}

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={close}
            aria-label="Tutup kamera"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-black/50"
          >
            <X className="h-6 w-6" />
          </button>
          {torch !== undefined && (
            <button
              type="button"
              onClick={toggleTorch}
              aria-label={torch ? "Matikan senter" : "Nyalakan senter"}
              aria-pressed={torch}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-black/50"
            >
              {torch ? <Flashlight className="h-6 w-6 text-yellow-300" /> : <FlashlightOff className="h-6 w-6" />}
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 bg-black px-6 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <span className="w-24 text-sm" aria-live="polite">
          {shots.length}/{maxShots} foto
        </span>
        <button
          type="button"
          onClick={capture}
          disabled={!ready || shots.length >= maxShots}
          aria-label="Jepret"
          className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-white/20 active:scale-95 disabled:opacity-40"
        >
          <span className="h-14 w-14 rounded-full bg-white" />
        </button>
        <button
          type="button"
          onClick={() => finish()}
          disabled={shots.length === 0}
          className="flex h-12 w-24 items-center justify-center gap-1 rounded-full bg-primary font-semibold disabled:opacity-40"
        >
          <Check className="h-5 w-5" /> Selesai
        </button>
      </div>
    </div>
  );
}
