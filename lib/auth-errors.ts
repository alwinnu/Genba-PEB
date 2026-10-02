import type { AuthError } from "@supabase/supabase-js";

// Supabase returns English messages; the UI must be Indonesian.
const MESSAGES: Record<string, string> = {
  invalid_credentials: "Email atau password salah.",
  email_not_confirmed: "Email belum dikonfirmasi. Cek kotak masuk email Anda.",
  user_already_exists: "Email ini sudah terdaftar. Silakan masuk.",
  email_exists: "Email ini sudah terdaftar. Silakan masuk.",
  weak_password: "Password terlalu lemah. Gunakan minimal 6 karakter.",
  over_request_rate_limit: "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.",
  over_email_send_rate_limit: "Terlalu banyak email terkirim. Tunggu beberapa menit lalu coba lagi.",
  signup_disabled: "Pendaftaran akun sedang ditutup. Hubungi admin.",
  user_banned: "Akun Anda diblokir. Hubungi admin.",
  validation_failed: "Data yang diisi tidak valid.",
};

export function authErrorMessage(error: AuthError) {
  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code];
  if (error.status === 0 || error.name === "AuthRetryableFetchError") {
    return "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
  }
  return "Terjadi kesalahan. Silakan coba lagi.";
}
