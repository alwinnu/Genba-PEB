# M3 — Capture Temuan (FITUR INTI)

**Prasyarat:** M2 selesai, ada minimal 1 sesi berstatus `active`.

Ini fitur terpenting. Dipakai sambil berdiri di lantai produksi, satu tangan
memegang HP. **Target: satu temuan selesai diinput dalam 60 detik.**

## `/temuan/baru` — Alur 2 Langkah

### Langkah 1 — Foto
- Tombol besar (min tinggi 64px) **"Ambil Foto"** → buka kamera belakang langsung:
  `<input type="file" accept="image/*" capture="environment">`
- Tombol sekunder **"Pilih dari Galeri"** (tanpa `capture`)
- 1–5 foto. Minimal 1 wajib.
- **Kompresi di browser sebelum upload:** sisi terpanjang max 1920px, JPEG quality 0.8.
  Pakai `canvas`, jangan library berat.
- Thumbnail grid foto terpilih, masing-masing ada tombol hapus.
- Tolak file > 10MB: "Ukuran file terlalu besar (maks 10MB)."
- HEIC dari iPhone: konversi ke JPEG saat kompresi.

### Langkah 2 — Detail

| Field | Tipe | Aturan |
|---|---|---|
| Sesi Genba | read-only | sesi `active`, tampilkan namanya |
| Area | dropdown | wajib, dari `areas` where is_active |
| Mesin/OP | dropdown + "Lainnya" | difilter by area. "Lainnya" → input teks → simpan ke `machine_text` |
| Kategori | dropdown | wajib, badge warna sesuai `color_code` |
| Sub-kategori | dropdown | opsional, difilter by kategori |
| Deskripsi Temuan | textarea | wajib, min 10 karakter |
| Risk Level | 3 tombol | High / Medium / Low, default Medium |
| Fokus Perbaikan | textarea | opsional |
| PIC | dropdown | wajib, dari `profiles` role pic/auditor & is_active |
| Due Date | date | **auto-isi saat kategori dipilih** = hari ini + sla_days. Bisa diubah. Teks bantuan: "SLA [kategori]: [n] hari" |

### Saat Simpan
1. Insert `findings` (JANGAN kirim `finding_no`, biarkan trigger yang buat)
2. Upload foto ke bucket `finding-photos`, path `{finding_id}/{uuid}.jpg`
3. Insert `finding_photos` dengan `photo_type = 'before'`
4. Insert `activity_logs` action `created`
5. Redirect ke `/temuan/{id}`, tampilkan toast: "Temuan [finding_no] tersimpan"

### Ketahanan
- Simpan draft form ke `localStorage` setiap perubahan; pulihkan saat halaman dibuka lagi.
- Hapus draft setelah berhasil simpan.
- Tombol simpan disabled + spinner selama proses upload. Tampilkan progres
  "Mengunggah foto 2 dari 3".
- Jika upload foto gagal setelah finding tersimpan, JANGAN rollback finding —
  tampilkan tombol "Coba unggah ulang" di halaman detail.

## Acceptance Criteria
- [ ] Kamera belakang terbuka langsung di Android dan iOS
- [ ] Foto 4MB dari kamera HP terkompres jadi < 800KB sebelum upload
- [ ] Due date berubah otomatis saat kategori diganti
- [ ] Form tidak bisa disimpan jika field wajib kosong; error per field, bahasa Indonesia
- [ ] Nomor temuan ter-generate urut: GNB-2609-001, -002, dst.
- [ ] Tutup browser di tengah pengisian → buka lagi → data form masih ada
- [ ] Seluruh alur bisa diselesaikan dengan satu ibu jari di layar 375px
