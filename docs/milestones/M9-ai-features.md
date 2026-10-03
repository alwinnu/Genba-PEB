# M9 — AI Assist & Deteksi Temuan Berulang (OPSIONAL)

> **JANGAN KERJAKAN** sebelum ada approval IT/Security AHM untuk mengirim foto
> area produksi ke API pihak ketiga. Konfirmasi ke saya dulu.

**Prasyarat:** M8 selesai, `ANTHROPIC_API_KEY` tersedia.

## 1. AI Assist — Draft Deskripsi Temuan

Di form `/temuan/baru` langkah 2, tambahkan:
- Input "Catatan singkat" (contoh: *botol minum di atas panel listrik*)
- Tombol **"Bantu Tulis"**

API route `/api/ai/draft` → Claude API (model vision), kirim foto pertama + catatan.

**System prompt:**
```
Kamu adalah asisten pencatatan temuan genba di plant machining manufaktur sepeda motor.
Dari foto dan catatan singkat auditor, hasilkan JSON valid TANPA markdown fence
dengan key: description, category_suggestion, risk_level_suggestion, improvement_focus.

- description: deskripsi formal 1-2 kalimat bahasa Indonesia, faktual, kalimat pasif teknis
- category_suggestion: salah satu dari Safety, 4K+S, Maintenance, Kualitas
- risk_level_suggestion: high, medium, atau low
- improvement_focus: tindakan perbaikan yang diharapkan

ATURAN:
- Hanya sebutkan yang terlihat di foto dan tertulis di catatan
- JANGAN menambah detail teknis tanpa bukti
- JANGAN menyebut nama orang atau menyalahkan pihak tertentu
- JANGAN menetapkan status atau menutup temuan
```

**Perilaku:**
- Hasil mengisi field form sebagai **draft yang bisa diedit**
- Tidak ada yang tersimpan tanpa user menekan Simpan
- Set `ai_assisted = true` pada temuan tersebut
- Timeout 10 detik. Gagal → "Bantuan AI tidak tersedia, silakan isi manual",
  form tetap berfungsi penuh
- Rate limit 50 panggilan per user per hari
- Toggle global di `/master` untuk mematikan fitur AI seluruh aplikasi

## 2. Deteksi Temuan Berulang

Setelah temuan tersimpan (**jangan memblokir proses simpan**):
1. Buat embedding dari `description` (1536 dimensi), simpan ke `description_embedding`
2. Cari temuan 12 bulan terakhir dengan `area_id` dan `category_id` sama
3. Hitung cosine similarity pakai pgvector. Jika ada yang ≥ 0.80:
   - Tampilkan banner di halaman detail: *"Temuan serupa pernah terjadi:
     [finding_no] ([tanggal]) — Tandai sebagai temuan berulang?"* + tombol Ya/Tidak
   - Jika Ya → isi `repeat_of_id`
4. Daftar temuan berulang muncul di `/rekap` sebagai kandidat kaizen permanen

Buat Supabase RPC function untuk pencarian similarity — jangan tarik semua embedding
ke sisi aplikasi.

## Acceptance Criteria
- [ ] Semua field hasil AI bisa diedit sebelum simpan
- [ ] Matikan `ANTHROPIC_API_KEY` → form tetap bisa dipakai manual
- [ ] Toggle off di master data → tombol "Bantu Tulis" hilang
- [ ] Deteksi repeat tidak memperlambat penyimpanan temuan
- [ ] Temuan yang ditandai repeat muncul di halaman rekap
