# M6 — Export Excel, Laporan Bulanan & Rekap YTD

**Prasyarat:** M5 selesai.

## 1. Export Excel (exceljs)

Tombol **"Download Excel"** di `/temuan` dan `/rekap`. **Mengikuti filter yang aktif.**

Kolom: No Temuan, Tanggal, Sesi Genba, Area, Mesin/OP, Kategori, Sub-kategori,
Deskripsi, Risk Level, Fokus Perbaikan, PIC, Due Date, Status, Overdue (Ya/Tidak),
Tanggal Closing, Lama Penyelesaian (hari), Root Cause, Countermeasure, Auditor.

Format: header bold + background abu-abu, freeze pane baris 1, lebar kolom auto,
tanggal format `DD/MM/YYYY`.
Nama file: `Temuan_Genba_PEB_[periode]_[YYYYMMDD].xlsx`
Target: 1.000 baris < 10 detik.

## 2. `/laporan` — Laporan Bulanan PDF

Pilih periode → **Generate** → preview HTML → **Download PDF**.

Struktur (mengikuti format deck existing PEB):

**Cover**
- "LAPORAN TEMUAN GENBA AHMPM PEB"
- "Monitoring & Evaluasi K3, 5S (4K+S), dan Operasional Mesin"
- Tanggal Pelaksanaan: [execution_date sesi]
- Footer: INTERNAL ENGINEERING USE ONLY

**Ringkasan Eksekutif**
- Total temuan
- Tabel breakdown per kategori: jumlah + persentase
- Tabel breakdown per area

**Per Kategori** (satu halaman tiap kategori)
Daftar temuan: foto before, area + mesin, deskripsi, fokus perbaikan, PIC, status

**Rencana Tindak Lanjut**
Temuan dikelompokkan berdasarkan SLA kategori: 1x24 jam / 1–2 hari / 3 hari

**Status Periode Sebelumnya**
Rekap closing temuan bulan lalu: total, closed, masih open

Teknis: foto **ditanam** di PDF (base64/buffer), bukan link.
Target generate < 30 detik untuk 1 bulan data.

## 3. `/rekap` — Akumulasi Berjalan (YTD)

Pilih tahun, default tahun berjalan.

**Tabel per bulan:** Bulan | Total | Closed | Open | Overdue | Closure Rate % |
Rata-rata Hari Penyelesaian. Baris terakhir **TOTAL YTD**.

**Matriks Area × Kategori** — jumlah temuan, dengan heatmap warna.

**Ranking area** dengan temuan terbanyak.

**Daftar temuan berulang** (`repeat_of_id` tidak null) — kosong dulu sampai M9.

Tombol download Excel untuk seluruh rekap (multi-sheet).

## Acceptance Criteria
- [ ] Angka di PDF identik dengan dashboard untuk periode yang sama
- [ ] Foto tampil di PDF saat dibuka di komputer lain (bukan broken link)
- [ ] Export Excel mengikuti filter, bukan mengekspor semua data
- [ ] Baris TOTAL YTD = penjumlahan baris bulanan
- [ ] PDF terbaca rapi saat dicetak A4
