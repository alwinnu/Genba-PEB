# e-Genba PEB — Product Requirements Document
**Version:** 1.0 | **Date:** 2026-09-18 | **Author:** Alwin (PEB Coordinator, PT Astra Honda Motor) | **Status:** Draft

---

## 1. Executive Summary

e-Genba PEB adalah aplikasi web (mobile-first, PWA) untuk mengelola siklus penuh aktivitas genba bulanan yang dilakukan pimpinan kerja 4-up Divisi PEB: dari capture temuan di lapangan menggunakan kamera smartphone, penugasan PIC dan due date, monitoring progress perbaikan, verifikasi closing dengan bukti foto, sampai generate laporan bulanan dan rekap akumulasi berjalan.

Saat ini prosesnya berjalan via Google Form → Google Sheets → deck PowerPoint yang disusun manual. Akibatnya: status temuan tidak terlihat real-time, tidak ada mekanisme pengingat due date, dan pembuatan laporan bulanan memakan waktu manual yang signifikan.

Sukses = 100% temuan genba tercatat digital dengan PIC dan due date yang jelas, closure rate ≥ 90% dalam SLA, dan laporan bulanan tergenerate otomatis dalam < 5 menit.

**Target QCDSM:** Safety (primary), Quality, Morale, Delivery (via waktu administrasi yang dihemat).

---

## 2. Problem Statement

### Kondisi Saat Ini
- Temuan genba diinput lewat Google Form, tersimpan di Google Sheets, dan direkap manual menjadi deck laporan bulanan.
- Tidak ada status tracking per temuan — setelah laporan dibuat, tidak ada yang tahu temuan mana yang sudah selesai dan mana yang menggantung.
- Tidak ada penugasan PIC formal di dalam sistem; follow-up dilakukan lewat WA grup atau lisan.
- Tidak ada bukti perbaikan (foto after) yang tersimpan terstruktur.
- Tidak ada deteksi temuan berulang di area/mesin yang sama.
- Rekap akumulasi lintas bulan harus disusun manual dari beberapa sheet.

### Siapa yang Terdampak
- **Primary:** Pimpinan kerja 4-up PEB (auditor genba) — beban administrasi tinggi, visibilitas rendah.
- **Secondary:** PIC line/section — tidak punya daftar tugas yang jelas dan terukur.
- **Tertiary:** Management PEB — tidak punya dashboard status real-time untuk review bulanan.

### Dampak Jika Tidak Diselesaikan
- Temuan safety (30% dari total temuan pada genba 8 September 2026) berisiko tidak ditutup dalam SLA 1x24 jam → potensi accident.
- Temuan berulang tidak terdeteksi → akar masalah tidak pernah naik menjadi kaizen permanen.
- Waktu engineer terbuang untuk rekap manual, bukan untuk problem solving.

### Why Now
- Volume temuan sudah cukup stabil dan terstruktur (kategori & area sudah baku) sehingga siap didigitalisasi.
- Sejalan dengan inisiatif digital transformation / Industri 4.0 di lingkungan PEB.

---

## 3. Goals & Non-Goals

### Goals
1. 100% temuan genba tercatat di sistem dengan foto, kategori, area, PIC, dan due date pada hari pelaksanaan genba.
2. Closure rate temuan dalam SLA ≥ 90% dalam 3 bulan setelah go-live.
3. Waktu pembuatan laporan bulanan turun dari ±3 jam manual menjadi < 5 menit (auto-generate).
4. Semua closing temuan disertai bukti foto "after" dan verifikasi auditor.
5. Rekap akumulasi berjalan (YTD) tersedia kapan saja tanpa proses manual.

### Non-Goals (batas scope v1.0)
- **TIDAK** menggantikan sistem CAPA/QCC formal perusahaan — ini khusus temuan genba PEB.
- **TIDAK** mencakup pelaporan near-miss oleh seluruh karyawan (v1 hanya 4-up sebagai reporter).
- **TIDAK** ada integrasi ke sistem AHM existing (SAP, MES, sistem K3 korporat) di v1.
- **TIDAK** ada modul budget/cost tracking untuk perbaikan.
- **TIDAK** ada aplikasi native iOS/Android — cukup PWA yang bisa di-install ke home screen.
- **TIDAK** ada modul audit selain genba (misal audit 5S formal, patrol K3 harian) di v1.

---

## 4. User Personas

### Primary Persona: Pimpinan Kerja 4-up (Auditor Genba)
- **Role:** Section Head / Coordinator PEB yang melakukan genba bulanan keliling line.
- **Key pain point:** Harus foto pakai HP, catat di kertas/Form, lalu rekap ulang di kantor. Tidak tahu temuan bulan lalu sudah closed atau belum.
- **Success:** Selesai genba, semua temuan sudah masuk sistem lengkap dengan PIC-nya, tanpa kerja tambahan di kantor.
- **Tech comfort:** Medium — familiar smartphone dan Google Workspace, bukan pengguna teknis.

### Secondary Persona: PIC Line / Section
- **Role:** Penanggung jawab area (Cylinder Comp, Crank Case, Crank Shaft, Cylinder Head, Rotary Milling) atau fungsi (Maintenance).
- **Key pain point:** Instruksi perbaikan datang lewat WA, mudah terlewat, tidak jelas deadline-nya.
- **Success:** Buka aplikasi, lihat daftar tugas sendiri beserta deadline, update progress, upload foto selesai.
- **Tech comfort:** Low–Medium. UI harus sangat sederhana, bahasa Indonesia.

### Tertiary Persona: Management PEB (Department Head)
- **Role:** Review performa genba bulanan.
- **Key pain point:** Hanya melihat snapshot di deck, tidak bisa drill-down.
- **Success:** Buka dashboard, lihat trend, area kritis, dan temuan overdue dalam 30 detik.
- **Tech comfort:** Medium (view-only).

---

## 5. User Stories

| # | User Story | Priority |
|---|-----------|----------|
| 1 | Sebagai auditor, saya ingin memotret temuan langsung dari kamera HP di dalam aplikasi agar tidak perlu pindah-pindah aplikasi. | Must-Have |
| 2 | Sebagai auditor, saya ingin mengisi detail temuan (area, mesin/OP, kategori, deskripsi, risk level) dalam satu form pendek agar cepat selesai di lapangan. | Must-Have |
| 3 | Sebagai auditor, saya ingin menugaskan PIC dan due date saat input agar temuan langsung punya pemilik. | Must-Have |
| 4 | Sebagai auditor, saya ingin sistem mengisi due date otomatis berdasarkan kategori (Safety 1x24 jam, dst.) agar konsisten dengan standar. | Must-Have |
| 5 | Sebagai auditor, saya ingin tetap bisa input temuan saat sinyal di dalam plant jelek, lalu tersinkron otomatis saat online. | Should-Have |
| 6 | Sebagai PIC, saya ingin melihat daftar temuan yang ditugaskan ke saya beserta deadline agar tahu prioritas. | Must-Have |
| 7 | Sebagai PIC, saya ingin mengupdate progress (root cause, countermeasure, % progress) dan upload foto hasil perbaikan. | Must-Have |
| 8 | Sebagai auditor, saya ingin memverifikasi/menolak closing yang diajukan PIC agar tidak ada temuan "closed di sistem tapi belum beres di lapangan". | Must-Have |
| 9 | Sebagai pengguna, saya ingin mendapat notifikasi saat temuan ditugaskan, H-1 due date, dan saat overdue. | Must-Have |
| 10 | Sebagai management, saya ingin melihat dashboard status temuan (open/in progress/overdue/closed) per kategori dan per area. | Must-Have |
| 11 | Sebagai auditor, saya ingin men-generate laporan genba bulanan otomatis (PDF/PPT) siap presentasi. | Must-Have |
| 12 | Sebagai auditor, saya ingin melihat rekap akumulasi berjalan (YTD) closure rate dan trend temuan per bulan. | Must-Have |
| 13 | Sebagai pengguna, saya ingin men-download data temuan sebagai spreadsheet (.xlsx/.csv) dengan filter yang saya pilih. | Must-Have |
| 14 | Sebagai auditor, saya ingin sistem menandai temuan yang mirip dengan temuan sebelumnya di area/mesin yang sama (repeat finding). | Should-Have |
| 15 | Sebagai auditor, saya ingin scan QR code di mesin agar field area & nomor mesin terisi otomatis. | Could-Have |
| 16 | Sebagai auditor, saya ingin AI membantu menyusun kalimat deskripsi temuan dan fokus perbaikan dari foto + catatan singkat saya. | Should-Have |
| 17 | Sebagai admin, saya ingin mengelola master data (area, mesin, user, PIC, SLA per kategori) tanpa bantuan developer. | Must-Have |
| 18 | Sebagai auditor, saya ingin membuat "sesi genba" bulanan agar semua temuan terkelompok per pelaksanaan. | Must-Have |

---

## 6. Feature Requirements

### Feature 1: Capture Temuan (Camera / Upload)
- **Description:** Form input temuan dengan capture foto langsung dari kamera smartphone atau upload dari galeri.
- **User-facing behavior:** Tombol besar "+ Temuan Baru" → kamera terbuka → ambil 1–5 foto → lanjut ke form detail → simpan. Foto dikompres otomatis di sisi client (max 1920px, ~500KB) sebelum upload.
- **AI component:** Opsional (lihat Feature 9).
- **Acceptance criteria:**
  - User dapat mengambil foto dari kamera belakang HP tanpa meninggalkan aplikasi.
  - User dapat mengunggah hingga 5 foto per temuan; file > 10MB ditolak dengan pesan jelas.
  - Format didukung: JPEG, PNG, HEIC (dikonversi ke JPEG).
  - Foto tersimpan di Supabase Storage dengan referensi ke record temuan.
  - Metadata timestamp otomatis tercatat; lokasi GPS **tidak** diambil.
- **Priority:** Must | **Effort:** M

### Feature 2: Form Detail Temuan
- **Description:** Pengisian informasi terstruktur atas temuan.
- **Field wajib:**
  | Field | Tipe | Keterangan |
  |---|---|---|
  | Sesi Genba | dropdown | Otomatis pilih sesi aktif bulan berjalan |
  | Area | dropdown | Cylinder Comp, Crank Case, Crank Shaft, Cylinder Head, Rotary Milling, (extensible) |
  | Mesin / Proses / OP | dropdown + free text | Contoh: OP100, TU099, TU099C, GO015c |
  | Kategori | dropdown | Safety, 4K+S, Maintenance, Kualitas |
  | Sub-kategori | dropdown | Contoh Safety: interlock, housekeeping hazard, APD, tripping hazard |
  | Deskripsi Temuan | textarea | Kondisi aktual yang ditemukan |
  | Risk Level | radio | High / Medium / Low |
  | Fokus Perbaikan | textarea | Tindakan yang diharapkan |
  | PIC | dropdown user | Penanggung jawab perbaikan |
  | Due Date | date | Auto-terisi dari SLA kategori, dapat di-override |
  | Foto Before | file/camera | 1–5 foto, minimal 1 |
- **Acceptance criteria:**
  - Due date terisi otomatis: Safety = +1 hari kerja, Maintenance = +2 hari kerja, 4K+S = +3 hari kerja, Kualitas = +3 hari kerja (nilai SLA dapat diubah admin).
  - Form tidak dapat disimpan jika field wajib kosong; error ditampilkan per field dalam bahasa Indonesia.
  - Nomor temuan ter-generate otomatis dengan format `GNB-YYMM-NNN` (contoh: GNB-2609-001).
- **Priority:** Must | **Effort:** M

### Feature 3: Workflow Status & Verifikasi Closing
- **Description:** Alur status temuan dari terbit sampai diverifikasi tutup.
- **Status flow:** `Open` → `In Progress` → `Waiting Verification` → `Closed` / kembali ke `In Progress` (jika ditolak).
- **User-facing behavior:** PIC mengisi root cause, countermeasure, % progress, dan upload foto "after" → ajukan closing → auditor menerima notifikasi → approve atau reject dengan alasan.
- **Acceptance criteria:**
  - PIC tidak dapat mengubah status langsung menjadi `Closed`.
  - Pengajuan closing wajib menyertakan minimal 1 foto after dan isian countermeasure.
  - Auditor yang menolak wajib mengisi alasan penolakan; temuan kembali ke `In Progress` dan due date dapat diperpanjang dengan catatan.
  - Setiap perubahan status tercatat di activity log (siapa, kapan, dari status apa ke apa).
  - Temuan lewat due date dan belum `Closed` otomatis ditandai `Overdue` (flag, bukan status).
- **Priority:** Must | **Effort:** M

### Feature 4: Dashboard Monitoring
- **Description:** Halaman ringkasan status temuan dan progress perbaikan.
- **Komponen:**
  - KPI card: Total temuan (bulan berjalan), Open, In Progress, Overdue, Closed, Closure Rate (%).
  - Donut chart: distribusi per kategori (Safety / 4K+S / Maintenance / Kualitas).
  - Bar chart: temuan per area.
  - Bar chart: temuan per status per PIC.
  - Line chart: trend temuan & closure rate 12 bulan terakhir.
  - Tabel "Perlu Perhatian": temuan overdue + temuan Safety yang belum closed, diurutkan due date terdekat.
  - Filter global: periode, area, kategori, PIC, status.
- **Acceptance criteria:**
  - Dashboard load < 3 detik dengan 1.000 record temuan.
  - Setiap chart dapat di-klik untuk drill-down ke daftar temuan terkait.
  - Temuan overdue ditandai warna merah; Safety belum closed ditandai badge khusus.
  - PIC melihat dashboard versi terbatas (hanya temuan miliknya).
- **Priority:** Must | **Effort:** L

### Feature 5: Laporan Bulanan Otomatis
- **Description:** Generate laporan hasil genba bulan berjalan dalam format siap presentasi.
- **User-facing behavior:** Pilih periode → klik "Generate Laporan" → preview HTML → download PDF (v1) / PPTX (v1.1).
- **Isi laporan (mengikuti struktur deck existing):**
  1. Cover: judul, tanggal pelaksanaan, label INTERNAL ENGINEERING USE ONLY
  2. Ringkasan eksekutif: total temuan, breakdown kategori (jumlah + %), breakdown area
  3. Halaman per kategori: daftar temuan + foto + fokus perbaikan
  4. Rencana tindak lanjut: pengelompokan berdasarkan SLA (1x24 jam / 1–2 hari / 3 hari)
  5. Status closing temuan bulan sebelumnya
- **AI component:** Claude API menyusun narasi ringkasan eksekutif dari data agregat (lihat Bagian 7).
- **Acceptance criteria:**
  - Laporan ter-generate dalam < 30 detik untuk 1 bulan data.
  - Foto temuan tertanam di dalam PDF, bukan link.
  - Angka di laporan identik dengan angka di dashboard untuk periode yang sama.
- **Priority:** Must | **Effort:** L

### Feature 6: Rekap Akumulasi Berjalan (YTD)
- **Description:** Rekap kumulatif lintas bulan dalam satu tahun berjalan.
- **Isi:** Tabel per bulan (total temuan, closed, open, overdue, closure rate, rata-rata hari penyelesaian) + total YTD; matriks area × kategori; ranking area dengan temuan terbanyak; daftar temuan berulang.
- **Acceptance criteria:**
  - Dapat memilih tahun; default tahun berjalan.
  - Baris total YTD selalu konsisten dengan penjumlahan baris bulanan.
  - Dapat diekspor ke Excel.
- **Priority:** Must | **Effort:** M

### Feature 7: Export Spreadsheet
- **Description:** Download data temuan sebagai file spreadsheet.
- **User-facing behavior:** Tombol "Download Excel" pada halaman daftar temuan dan halaman rekap; export mengikuti filter yang sedang aktif.
- **Acceptance criteria:**
  - Format .xlsx (utama) dan .csv (opsional).
  - Kolom: no temuan, tanggal, sesi genba, area, mesin/OP, kategori, sub-kategori, deskripsi, risk level, fokus perbaikan, PIC, due date, status, tanggal closing, lama penyelesaian (hari), root cause, countermeasure, link foto before, link foto after, auditor.
  - Export 1.000 baris selesai < 10 detik.
  - Nama file: `Temuan_Genba_PEB_[periode]_[timestamp].xlsx`.
- **Priority:** Must | **Effort:** S

### Feature 8: Notifikasi & Reminder
- **Description:** Pengingat otomatis agar temuan tidak mengendap.
- **Trigger:** (a) temuan baru ditugaskan ke PIC, (b) H-1 sebelum due date, (c) hari-H overdue, (d) pengajuan closing menunggu verifikasi auditor, (e) closing ditolak, (f) rekap mingguan temuan open ke seluruh 4-up setiap Senin pagi.
- **Channel:** Email (v1, via Supabase + Resend) + in-app notification. WhatsApp (v1.1, via WA Business API — perlu approval IT).
- **Acceptance criteria:**
  - Email terkirim maksimal 5 menit setelah trigger.
  - User dapat mematikan jenis notifikasi tertentu di halaman setting.
  - Temuan kategori Safety yang overdue memicu email eskalasi ke atasan PIC.
- **Priority:** Must | **Effort:** M

### Feature 9: AI Assist — Draft Deskripsi & Klasifikasi Temuan
- **Description:** Membantu auditor menulis temuan cepat di lapangan.
- **User-facing behavior:** Setelah foto diambil, auditor mengetik catatan singkat (contoh: "botol minum di atas panel listrik"). Klik "Bantu Tulis" → AI menghasilkan usulan deskripsi formal, usulan kategori, usulan risk level, dan usulan fokus perbaikan. **Auditor wajib meninjau dan dapat mengedit sebelum simpan.**
- **AI component:** Claude API (model vision) menerima foto + catatan singkat.
- **Acceptance criteria:**
  - Semua field hasil AI dapat diedit; tidak ada yang tersimpan tanpa konfirmasi user.
  - Jika API gagal/timeout > 10 detik, form tetap dapat diisi manual tanpa blocking.
  - Ada penanda `ai_assisted = true` pada record untuk keperluan audit.
- **Priority:** Should | **Effort:** M

### Feature 10: Deteksi Temuan Berulang
- **Description:** Menandai temuan yang serupa dengan temuan sebelumnya pada area/mesin yang sama.
- **Logika:** Saat menyimpan, sistem mencari temuan 12 bulan terakhir dengan area + kategori sama, lalu membandingkan kemiripan deskripsi (embedding similarity, threshold ≥ 0.80). Jika ada, tampilkan banner "Temuan serupa pernah terjadi: GNB-XXXX-XXX (tgl)" dengan opsi tandai sebagai repeat.
- **Acceptance criteria:**
  - Deteksi berjalan < 3 detik dan tidak memblokir penyimpanan.
  - Auditor dapat menerima atau menolak tanda repeat.
  - Temuan repeat muncul di laporan bulanan sebagai kandidat kaizen permanen.
- **Priority:** Should | **Effort:** M

### Feature 11: Mode Offline (PWA)
- **Description:** Aplikasi tetap dapat digunakan saat sinyal di dalam plant buruk.
- **Acceptance criteria:**
  - Aplikasi dapat di-install ke home screen (manifest + service worker).
  - Temuan yang diinput offline (termasuk foto) tersimpan di IndexedDB dan tersinkron otomatis saat koneksi kembali.
  - Indikator jelas: "X temuan menunggu sinkronisasi".
  - Tidak ada data hilang jika aplikasi ditutup sebelum sinkron.
- **Priority:** Should | **Effort:** L

### Feature 12: Manajemen Sesi Genba & Master Data
- **Description:** Admin membuat sesi genba bulanan dan mengelola master data.
- **Acceptance criteria:**
  - Admin dapat membuat sesi: judul, tanggal pelaksanaan, daftar auditor, area yang dikunjungi.
  - Admin dapat CRUD: area, mesin/OP, kategori & sub-kategori, SLA per kategori, user & role.
  - Hanya satu sesi berstatus "aktif" pada satu waktu.
- **Priority:** Must | **Effort:** M

### Feature 13: Autentikasi & Role
- **Description:** Login dan pembatasan akses berbasis role.
- **Role & hak akses:**
  | Role | Hak |
  |---|---|
  | Admin | Semua akses + master data + kelola user |
  | Auditor (4-up) | Buat temuan, assign PIC, verifikasi closing, lihat semua dashboard & laporan, export |
  | PIC | Lihat & update temuan miliknya, ajukan closing, lihat dashboard terbatas |
  | Viewer (Management) | Lihat dashboard, laporan, export. Tidak dapat mengubah data |
- **Acceptance criteria:**
  - Login via email + password (Supabase Auth); Google SSO opsional jika tenant AHM mengizinkan.
  - Row Level Security (RLS) aktif — PIC secara teknis tidak dapat membaca temuan milik orang lain lewat API.
  - Session timeout 12 jam.
- **Priority:** Must | **Effort:** M

### Feature 14: QR Code per Mesin
- **Description:** Scan QR di mesin untuk mengisi area & nomor mesin otomatis.
- **Acceptance criteria:** Admin dapat generate & cetak QR per mesin; scan via kamera langsung membuka form dengan area + mesin terisi.
- **Priority:** Could | **Effort:** M

---

## 7. AI-Specific Requirements

### AI Tools & Stack
| Layer | Tool | Purpose |
|---|---|---|
| Builder | Lovable atau Bolt.new (UI + scaffolding), Claude Code untuk logic kompleks | Generate aplikasi Next.js |
| AI Feature | Claude API (Sonnet, vision) | Draft deskripsi temuan dari foto, narasi ringkasan laporan |
| Embedding | OpenAI `text-embedding-3-small` atau Supabase pgvector | Deteksi temuan berulang |
| Database | Supabase (PostgreSQL + Storage + RLS) | Simpan data & foto |
| Auth | Supabase Auth | Login dan role |
| Deployment | Vercel | Hosting Next.js |
| Email | Resend | Notifikasi & reminder |

### Prompt Architecture
- **System prompt intent (Feature 9):** "Kamu adalah asisten pencatatan temuan genba di plant machining manufaktur sepeda motor. Dari foto dan catatan singkat auditor, hasilkan JSON berisi: deskripsi temuan formal (1–2 kalimat, bahasa Indonesia, faktual), usulan kategori (Safety / 4K+S / Maintenance / Kualitas), usulan risk level (High/Medium/Low), dan usulan fokus perbaikan."
- **Key constraints:**
  - Output wajib JSON valid tanpa markdown fence.
  - Deskripsi hanya menyebut apa yang terlihat di foto dan tertulis di catatan. Dilarang menambahkan detail teknis yang tidak ada buktinya.
  - Bahasa Indonesia, kalimat pasif teknis, tanpa opini atau menyalahkan individu.
- **AI must never:**
  - Menyebut nama orang atau menuduh pihak tertentu.
  - Menetapkan status atau menutup temuan secara otomatis.
  - Menyimpan data tanpa konfirmasi user.
- **Fallback:** Jika API error/timeout, tampilkan pesan "Bantuan AI tidak tersedia, silakan isi manual" dan form tetap berfungsi penuh.

### AI Limitations & Mitigations
| Limitation | Mitigation |
|---|---|
| Halusinasi detail teknis pada foto buram | Output AI selalu berstatus draft; auditor wajib review sebelum simpan; field `ai_assisted` dicatat |
| Salah klasifikasi kategori | Kategori hasil AI hanya pre-select dropdown, bukan final |
| Latency 3–8 detik di jaringan plant | Fitur bersifat opsional, non-blocking, dengan timeout 10 detik |
| Biaya per call | Estimasi ±10–30 temuan/bulan × 2 call ≈ < USD 1/bulan. Rate limit 50 call/user/hari |
| Foto area produksi terkirim ke API pihak ketiga | **Perlu konfirmasi kebijakan IT/security AHM sebelum fitur ini diaktifkan.** Sediakan toggle global untuk mematikan AI assist |

---

## 8. UX & Design Requirements

- **Layout:** Multi-page, mobile-first. Bottom navigation di mobile (Beranda / Temuan / + / Tugas Saya / Laporan); sidebar di desktop.
- **Key screens:**
  1. Login
  2. Dashboard (beranda)
  3. Daftar Temuan (filter + search)
  4. Form Temuan Baru (kamera → detail)
  5. Detail Temuan (timeline aktivitas, foto before/after, komentar)
  6. Tugas Saya (khusus PIC)
  7. Form Update Progress / Ajukan Closing
  8. Verifikasi Closing (khusus auditor)
  9. Laporan Bulanan (preview + download)
  10. Rekap Akumulasi YTD
  11. Master Data & Setting (admin)
- **Mobile responsiveness:** **Required** — input di lapangan 100% lewat smartphone. Target utama viewport 360–430px.
- **Branding:** Bahasa Indonesia. Warna aksen merah Honda (#E4002B) sebagai primary, netral abu-abu. Warna status: merah (overdue), kuning (in progress), biru (open), hijau (closed). Setiap halaman laporan mencantumkan footer "INTERNAL ENGINEERING USE ONLY".
- **Accessibility:** Basic — kontras teks minimal WCAG AA, target sentuh minimal 44×44px (sarung tangan kerja), font minimal 16px.
- **Prinsip UX kritis:** Input satu temuan di lapangan harus selesai dalam ≤ 60 detik.

---

## 9. Data & Privacy

- **Data yang dikumpulkan:** Nama & email karyawan (user), foto kondisi area produksi/mesin, deskripsi temuan, catatan perbaikan, timestamp aktivitas.
- **Data yang TIDAK dikumpulkan:** Lokasi GPS, foto wajah karyawan (kebijakan: hindari memotret orang; jika tidak terhindarkan, wajah wajib diburamkan), data personal di luar identitas kerja.
- **Penyimpanan:** Supabase (region Singapore, ap-southeast-1) — PostgreSQL untuk data, Supabase Storage bucket private untuk foto. Akses foto hanya via signed URL berumur pendek (15 menit).
- **Akses:** Dibatasi Row Level Security berdasarkan role. Tidak ada akses publik/anonim.
- **Retensi:** Data disimpan minimal 3 tahun; ekspor arsip tahunan ke Google Drive divisi.
- **Compliance:**
  - Foto area produksi adalah informasi internal perusahaan — **wajib approval IT/Security AHM sebelum go-live**, khususnya terkait penyimpanan di cloud pihak ketiga dan pengiriman ke Claude API.
  - UU PDP Indonesia: data pribadi terbatas pada identitas kerja, dengan pemberitahuan penggunaan kepada user saat pertama login.
  - Watermark "INTERNAL — PT AHM" pada foto yang diunduh/masuk laporan.

---

## 10. Success Metrics

| Metric | Target | Cara Ukur |
|---|---|---|
| Adopsi input digital | 100% temuan genba diinput lewat aplikasi (bukan Form/kertas) dalam 2 siklus | Jumlah record per sesi genba vs jumlah temuan aktual |
| Closure rate dalam SLA | ≥ 90% dalam 3 bulan | (Temuan closed ≤ due date) / total temuan |
| Closure rate Safety dalam 1x24 jam | 100% | Query status kategori Safety |
| Rata-rata waktu penyelesaian | Turun ≥ 30% vs baseline 3 bulan pertama | Rata-rata (tgl closed − tgl temuan) |
| Waktu pembuatan laporan bulanan | Dari ±180 menit → < 5 menit | Timestamp generate laporan |
| Temuan overdue di akhir bulan | ≤ 5% dari total | Snapshot akhir bulan |
| Repeat finding rate | Turun bertahap; jadi input prioritas kaizen | Jumlah temuan bertanda repeat / total |
| Kepuasan pengguna PIC | ≥ 4/5 | Survei singkat setelah 2 bulan pemakaian |

---

## 11. User Flow

**Alur utama — siklus genba bulanan:**

1. **Buat Sesi** — Admin/Koordinator membuat sesi genba bulan berjalan (tanggal, auditor, area).
2. **Login di lapangan** — Auditor 4-up membuka PWA di smartphone, sesi aktif otomatis terpilih.
3. **Capture** — Auditor menemukan kondisi tidak standar → tekan "+ Temuan Baru" → ambil foto.
4. **Isi detail** — Pilih area, mesin/OP, kategori, isi deskripsi (opsional: "Bantu Tulis" AI), pilih risk level, isi fokus perbaikan.
5. **Assign** — Pilih PIC; due date terisi otomatis sesuai SLA kategori; simpan. Sistem cek temuan berulang dan menampilkan peringatan bila ada.
6. **Notifikasi** — PIC menerima email + notifikasi in-app.
7. **Kerjakan** — PIC membuka "Tugas Saya", mengisi root cause & countermeasure, update % progress (status → In Progress).
8. **Ajukan closing** — PIC upload foto after → status menjadi Waiting Verification.
9. **Verifikasi** — Auditor menerima notifikasi, membandingkan foto before/after → Approve (status Closed) atau Reject dengan alasan (kembali ke In Progress).
10. **Monitor** — Koordinator & management memantau dashboard; sistem mengirim reminder H-1 dan alert overdue otomatis.
11. **Laporan** — Di akhir bulan, koordinator klik "Generate Laporan" → preview → download PDF untuk meeting bulanan.
12. **Rekap & Export** — Halaman Rekap YTD diperbarui otomatis; data dapat diunduh sebagai .xlsx kapan saja.

---

## 12. System Architecture

```mermaid
sequenceDiagram
    participant Aud as Auditor (PWA/HP)
    participant UI as Next.js Frontend
    participant API as Next.js API Routes
    participant AI as Claude API
    participant DB as Supabase Postgres
    participant ST as Supabase Storage
    participant ML as Resend (Email)
    participant PIC as PIC (PWA/HP)

    Aud->>UI: Ambil foto + catatan singkat
    UI->>UI: Kompres foto (client-side)
    UI->>API: POST /api/ai/draft (foto + catatan)
    API->>AI: Request draft deskripsi & kategori
    AI-->>API: JSON draft
    API-->>UI: Tampilkan draft (editable)
    Aud->>UI: Review, edit, pilih PIC, simpan
    UI->>ST: Upload foto (bucket private)
    ST-->>UI: Path foto
    UI->>API: POST /api/findings
    API->>DB: INSERT finding + photos + activity_log
    API->>DB: Cek similarity (pgvector) untuk repeat finding
    DB-->>API: Hasil + finding_no
    API->>ML: Kirim notifikasi assignment
    ML-->>PIC: Email "Temuan baru ditugaskan"
    API-->>UI: Sukses
    PIC->>UI: Update progress + upload foto after
    UI->>API: PATCH /api/findings/:id (Waiting Verification)
    API->>DB: UPDATE + log
    API->>ML: Notifikasi verifikasi ke auditor
    Aud->>API: POST /api/findings/:id/verify (approve)
    API->>DB: UPDATE status = Closed
```

**Tech stack (spesifik):**
- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui; charts dengan Recharts; PWA via `next-pwa`.
- **Backend:** Next.js API Routes (serverless di Vercel).
- **Database:** Supabase PostgreSQL + pgvector (repeat detection) + Row Level Security.
- **Storage:** Supabase Storage (bucket private, signed URL).
- **Auth:** Supabase Auth (email/password; opsi Google SSO).
- **Export:** `exceljs` untuk .xlsx; `@react-pdf/renderer` atau Puppeteer untuk PDF laporan.
- **Email:** Resend.
- **Hosting:** Vercel (Hobby/Pro), region Singapore.
- **Cron:** Vercel Cron untuk reminder harian (overdue check pukul 07:00 WIB) dan rekap mingguan Senin 08:00 WIB.

---

## 13. Database Schema

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email
        string full_name
        string role
        string department
        uuid supervisor_id FK
        boolean is_active
        datetime created_at
    }
    AREAS {
        int id PK
        string name
        string plant
        boolean is_active
    }
    MACHINES {
        int id PK
        int area_id FK
        string code
        string name
        string qr_token
        boolean is_active
    }
    CATEGORIES {
        int id PK
        string name
        int sla_days
        string color_code
    }
    SUBCATEGORIES {
        int id PK
        int category_id FK
        string name
    }
    GENBA_SESSIONS {
        int id PK
        string title
        date execution_date
        string period
        string status
        uuid created_by FK
        datetime created_at
    }
    FINDINGS {
        int id PK
        string finding_no
        int session_id FK
        int area_id FK
        int machine_id FK
        int category_id FK
        int subcategory_id FK
        text description
        text improvement_focus
        string risk_level
        uuid reported_by FK
        uuid pic_id FK
        date due_date
        string status
        boolean is_overdue
        boolean ai_assisted
        int repeat_of_id FK
        text root_cause
        text countermeasure
        int progress_pct
        datetime closed_at
        uuid verified_by FK
        datetime created_at
        vector description_embedding
    }
    FINDING_PHOTOS {
        int id PK
        int finding_id FK
        string storage_path
        string photo_type
        uuid uploaded_by FK
        datetime created_at
    }
    ACTIVITY_LOGS {
        int id PK
        int finding_id FK
        uuid user_id FK
        string action
        string status_from
        string status_to
        text note
        datetime created_at
    }
    NOTIFICATIONS {
        int id PK
        uuid user_id FK
        int finding_id FK
        string type
        string channel
        boolean is_read
        datetime sent_at
    }

    AREAS ||--o{ MACHINES : "memiliki"
    AREAS ||--o{ FINDINGS : "lokasi"
    MACHINES ||--o{ FINDINGS : "objek"
    CATEGORIES ||--o{ SUBCATEGORIES : "memiliki"
    CATEGORIES ||--o{ FINDINGS : "klasifikasi"
    GENBA_SESSIONS ||--o{ FINDINGS : "berisi"
    USERS ||--o{ FINDINGS : "reporter/PIC"
    FINDINGS ||--o{ FINDING_PHOTOS : "dokumentasi"
    FINDINGS ||--o{ ACTIVITY_LOGS : "riwayat"
    FINDINGS ||--o{ NOTIFICATIONS : "memicu"
    FINDINGS ||--o| FINDINGS : "repeat_of"
```

| Tabel | Deskripsi |
|---|---|
| `users` | Data pengguna + role (admin/auditor/pic/viewer) + atasan untuk eskalasi |
| `areas` | Master area line: Cylinder Comp, Crank Case, Crank Shaft, Cylinder Head, Rotary Milling |
| `machines` | Master mesin/proses/OP (OP100, TU099, TU099C, GO015c) beserta token QR |
| `categories` | Safety, 4K+S, Maintenance, Kualitas — termasuk SLA hari dan warna |
| `subcategories` | Rincian di bawah kategori, mis. interlock, housekeeping, marking area |
| `genba_sessions` | Pelaksanaan genba per bulan (tanggal, periode, status) |
| `findings` | Inti sistem — satu baris per temuan, lengkap status, PIC, due date, root cause, embedding |
| `finding_photos` | Foto before/after, terhubung ke Supabase Storage |
| `activity_logs` | Jejak audit seluruh perubahan status dan update |
| `notifications` | Antrian & riwayat notifikasi per user |

**Catatan enum:**
- `role`: admin / auditor / pic / viewer
- `status`: open / in_progress / waiting_verification / closed / rejected
- `risk_level`: high / medium / low
- `photo_type`: before / after

---

## 14. Timeline & Milestones

| Milestone | Deliverable | Target |
|---|---|---|
| M0 | Approval IT/Security AHM (cloud storage + penggunaan Claude API) | Minggu 1 |
| M1 | Skema database + auth + master data + form capture temuan (MVP input) | Minggu 2–3 |
| M2 | Workflow status, penugasan PIC, verifikasi closing, notifikasi email | Minggu 4 |
| M3 | Dashboard monitoring + export Excel + laporan bulanan PDF | Minggu 5 |
| M4 | Rekap YTD, PWA offline, AI assist, deteksi repeat finding | Minggu 6–7 |
| M5 | Pilot 1 siklus genba dengan 4-up PEB + perbaikan berdasarkan feedback | Minggu 8–9 |
| M6 | Go-live penuh + training PIC + handover dokumentasi | Minggu 10 |

---

## 15. Open Questions

- Apakah IT/Security AHM mengizinkan foto area produksi disimpan di Supabase (cloud pihak ketiga, region Singapore)? — **owner: Alwin — due: sebelum M1**
- Apakah pengiriman foto ke Claude API diizinkan? Jika tidak, Feature 9 (AI Assist) dimatikan dan diganti template deskripsi. — **owner: Alwin — due: sebelum M4**
- Berapa jumlah pengguna total (auditor 4-up + PIC) untuk sizing plan Supabase/Vercel? — **owner: Alwin — due: M1**
- Apakah ada standar penomoran temuan atau kode area/mesin resmi AHM yang harus diikuti? — **owner: Alwin — due: M1**
- Apakah kategori genba tetap 4 (Safety, 4K+S, Maintenance, Kualitas) atau perlu tambahan (mis. Produktivitas, Lingkungan)? — **owner: Alwin — due: M1**
- Format laporan final: cukup PDF, atau wajib PPTX editable seperti deck existing? — **owner: Alwin — due: M3**
- Apakah perlu approval berjenjang (PIC → Section Head → Auditor) atau cukup satu tahap verifikasi? — **owner: Alwin — due: M2**
- Apakah WhatsApp notification diizinkan (perlu WA Business API berbayar) atau cukup email? — **owner: Alwin — due: M2**
- Apakah data historis temuan dari Google Sheets perlu dimigrasi ke sistem baru? — **owner: Alwin — due: M1**
- Siapa yang akan menjadi admin & maintainer aplikasi setelah go-live? — **owner: Alwin — due: M5**

---

## 16. Appendix

### A. Referensi Sumber
- Deck "Laporan Temuan Genba AHMPM PEB — 8 September 2026" (struktur laporan bulanan existing)
- Google Form/Sheets "Input Temuan Genba AHMPM PEB (Responses)" (struktur field existing)

### B. Baseline Data (Genba 8 September 2026)
| Kategori | Jumlah | % |
|---|---|---|
| 4K+S | 4 | 40% |
| Safety | 3 | 30% |
| Maintenance | 2 | 20% |
| Kualitas | 1 | 10% |
| **Total** | **10** | **100%** |

| Area | Jumlah Temuan |
|---|---|
| Cylinder Comp | 3 |
| Crank Case | 2 |
| Crank Shaft | 2 |
| Cylinder Head | 2 |
| Rotary Milling | 1 |

SLA existing: Safety 1x24 jam | Maintenance 1–2 hari | 4K+S 3 hari.

### C. Referensi Produk Sejenis
- SafetyCulture (iAuditor) — benchmark UX capture temuan berbasis foto
- Gemba Walk apps (Tulip, L2L) — benchmark workflow tindak lanjut
- Catatan: solusi komersial tersedia, namun tidak sesuai dengan struktur kategori dan format laporan internal PEB, serta menimbulkan biaya lisensi per user.

### D. Catatan untuk AI Builder
Saat membangun dengan Lovable/Bolt/Claude Code, bangun bertahap sesuai milestone. Jangan minta seluruh aplikasi dalam satu prompt. Urutan yang disarankan:
1. Skema database + RLS policy (jalankan langsung di Supabase SQL editor)
2. Auth + layout + navigasi
3. CRUD master data
4. Form capture temuan + upload foto
5. Workflow status + verifikasi
6. Dashboard + charts
7. Export & laporan
8. Notifikasi + cron
9. PWA offline + AI assist
