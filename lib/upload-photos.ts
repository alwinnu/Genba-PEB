import type { SupabaseClient } from "@supabase/supabase-js";

import type { StoredPhoto } from "@/lib/photo-store";
import type { Database, PhotoType } from "@/lib/supabase/types";

export const PHOTO_BUCKET = "finding-photos";

// Uploads straight from the browser to Storage (server actions cap request
// bodies at 1 MB), then records each file in finding_photos.
// Returns the photos that failed so the caller can keep them for a retry.
export async function uploadPhotos(
  supabase: SupabaseClient<Database>,
  findingId: number,
  userId: string,
  photos: StoredPhoto[],
  onProgress?: (done: number, total: number) => void,
  photoType: PhotoType = "before"
): Promise<StoredPhoto[]> {
  const failed: StoredPhoto[] = [];

  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    onProgress?.(i + 1, photos.length);
    const path = `${findingId}/${photo.id}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(path, photo.blob, { contentType: "image/jpeg" });
    // A retry after "file uploaded, row insert failed" hits the existing object;
    // that file is fine, so carry on to the row insert. (No upsert: storage has
    // no UPDATE policy.)
    if (uploadError && !isAlreadyExists(uploadError)) {
      failed.push(photo);
      continue;
    }

    const { error: rowError } = await supabase.from("finding_photos").insert({
      finding_id: findingId,
      storage_path: path,
      photo_type: photoType,
      uploaded_by: userId,
    });
    if (rowError) failed.push(photo);
  }

  return failed;
}

function isAlreadyExists(error: { message?: string; statusCode?: string }) {
  return error.statusCode === "409" || /already exists|duplicate/i.test(error.message ?? "");
}
