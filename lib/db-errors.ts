import type { PostgrestError } from "@supabase/supabase-js";

// Maps Postgres/PostgREST errors to Indonesian UI messages.
export function dbErrorMessage(error: PostgrestError, uniqueMessage?: string) {
  switch (error.code) {
    case "23505":
      return uniqueMessage ?? "Data dengan nama/kode yang sama sudah ada.";
    case "23503":
      return "Data masih dipakai oleh data lain.";
    case "23514":
      return "Nilai yang diisi di luar batas yang diizinkan.";
    case "42501":
      return "Anda tidak punya izin untuk melakukan aksi ini.";
    case "P0001":
      // Raised by our own triggers; their messages are already Indonesian.
      return error.message;
    default:
      return "Gagal menyimpan data. Silakan coba lagi.";
  }
}
