// Client-side photo compression: longest side ≤ 1920px, JPEG output.
// Re-encoding through canvas also drops EXIF (incl. GPS), as the PRD requires.

export const MAX_INPUT_BYTES = 10 * 1024 * 1024;
const MAX_SIDE = 1920;
// Floor for the shrink fallback; still legible for a finding photo.
const MIN_SIDE = 1000;
const TARGET_BYTES = 800 * 1024;
const QUALITIES = [0.8, 0.7, 0.6];

export class PhotoError extends Error {}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  // createImageBitmap respects EXIF orientation, so portrait shots stay upright.
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Fallback (older Safari). Safari can also decode HEIC through <img>.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function toBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/jpeg", quality)
  );
}

export async function compressPhoto(file: File): Promise<Blob> {
  if (file.size > MAX_INPUT_BYTES) {
    throw new PhotoError("Ukuran file terlalu besar (maks 10MB).");
  }

  let source: ImageBitmap | HTMLImageElement;
  try {
    source = await decode(file);
  } catch {
    const isHeic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
    throw new PhotoError(
      isHeic
        ? "Foto HEIC tidak bisa dibuka di browser ini. Ambil ulang lewat tombol Ambil Foto, atau ubah ke JPEG."
        : "File bukan foto yang bisa dibaca."
    );
  }

  // Lower quality first; if a very detailed/noisy shot is still too big,
  // shrink dimensions (1920 → 1536 → 1229 → 983px) until it fits.
  const canvas = document.createElement("canvas");
  let side = Math.min(MAX_SIDE, Math.max(source.width, source.height));
  let blob: Blob;
  try {
    for (;;) {
      const scale = side / Math.max(source.width, source.height);
      canvas.width = Math.round(source.width * scale);
      canvas.height = Math.round(source.height * scale);
      canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);

      blob = await toBlob(canvas, QUALITIES[0]);
      for (const q of QUALITIES.slice(1)) {
        if (blob.size <= TARGET_BYTES) break;
        blob = await toBlob(canvas, q);
      }
      if (blob.size <= TARGET_BYTES || side <= MIN_SIDE) return blob;
      side = Math.round(side * 0.8);
    }
  } finally {
    if ("close" in source) source.close();
  }
}
