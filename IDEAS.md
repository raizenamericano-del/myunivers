# Ide Pengembangan — Sinta Universe 🎀

> **STATUS (round 4 selesai):** semua ide di **Batch 1, 2, dan 3 sudah diimplementasikan** —
> segel lilin, toples alasan, kembang api finale, kaset suara (slot `public/audio/voice.mp3`),
> musik adaptif, tangkap bintang, bubble wrap, tiup lilin pakai mikrofon (+ fallback tombol),
> text scramble, tanda tangan "ditulis tangan", transisi kamera, streak/ducking, dan jejak kursor hati.
> **Tidak dipakai:** kunci tengah malam (sesuai keputusan: segel bisa dibuka kapan saja).
> **Round 5 (tambahan):** A4 polaroid → chapter **Kenangan** (ilustrasi chibi, bukan foto),
> A5 kupon cinta → chapter **Kupon**, B-tambahan **Memori** (kartu pasangan), **Kado**
> (5 kotak cinta), **Susun** (menyusun kalimat), dan E4 peta bintang di progress bar. Total 21 bagian.
> **Belum dikerjakan (opsional, butuh bahan dari kamu):** A8 rekap "tahun ini kamu hebat",
> E2 tilt 3D, E5 kartu share OG, foto asli untuk polaroid.
_Hasil riset dari situs digital-gift populer (GiftFeels, repo birthday-surprise), referensi Awwwards/Codrops, dan artikel sound-design/game-feel. Disaring supaya cocok dengan stack kita: Next.js 15.5 + R3F/three 0.170 + framer-motion + audio engine prosedural sendiri._

Kolom: **Dampak** = seberapa besar bikin Sinta terkesan · **Usaha** = kira-kira kerjaannya (S = cepat, M = sedang, L = berat)

---

## A. Ide cerita & emosi (paling "wow", bukan cuma mainan)

| # | Ide | Penjelasan | Dampak | Usaha |
|---|-----|-----------|--------|-------|
| A1 | **Segel lilin + gembok tengah malam** | Sebelum masuk, ada lilin/segel dengan nama "SINTA" yang harus **ditekan & ditahan** sampai retak terbuka (bunyi retak + serpihan lilin). Opsi ekstra: kunci sampai jam 00:00 tanggal 3 Januari dengan hitungan mundur, teks baru bisa dibuka saat itu. | ★★★★★ | M |
| A2 | **Tiup lilin pakai mikrofon** | Di chapter kue: tiup beneran ke HP → apinya menunduk & mati (deteksi volume via AnalyserNode), plus tombol "tahan untuk tiup" kalau mic diblokir. Begitu mati: lampu meredup, confetti, "make a wish", musik di-*duck*. | ★★★★★ | M |
| A3 | **Toples bintang alasan** | Toples kaca berisi bintang kertas. Tap satu → bintangnya **membuka jadi satu alasan** ("caramu ketawa", "kamu sabar sama aku", …) lalu terbang membentuk hati. Bisa 12–20 alasan. | ★★★★★ | M |
| A4 | **Polaroid yang "berkembang"** | Kartu foto ala polaroid: muncul blur/putih dulu lalu **berkembang** pelan dengan caption tulisan tangan. Bisa diisi foto asli Sinta (tinggal taruh di `public/photos/`) atau ilustrasi chibi kalau fotonya belum ada. | ★★★★☆ | M |
| A5 | **Kupon cinta** | 4–6 kartu kupon yang bisa dibalik: "peluk gratis", "aku traktir makan", "dengerin kamu curhat sampai selesai", "valid selamanya". Bisa "diklaim" (ada stempel). | ★★★★☆ | S |
| A6 | **Kembang api + namanya di langit** | Finale diganti: langit kota pastel + kembang api prosedural; tiap ledakan menulis "SINTA" / "20" / hati. Ada versi yang bisa Sinta tap untuk meluncurkan sendiri. | ★★★★★ | M |
| A7 | **Kaset suara** | Kaset player dengan placeholder `public/audio/voice.mp3` — kalau kamu rekam suara ("happy birthday, Sinta…"), tinggal taruh filenya, kasetnya berputar & keluar gelombang audio. Tanpa file, muncul pesan manis. | ★★★★★ | S |
| A8 | **Rekap: "tahun ini kamu hebat"** | Slide kecil berisi 5 kalimat pencapaian/kenangan yang bisa kamu tulis sendiri (config di `lib/texts.ts`), tiap slide ada bunyi halaman. | ★★★★☆ | S |

## B. Mini-game tambahan

| # | Ide | Penjelasan | Dampak | Usaha |
|---|-----|-----------|--------|-------|
| B1 | **Tangkap bintang jatuh** | Bintang jatuh dari atas, digeser jari untuk ditangkap di "keranjang hati". Skor + combo, makin tinggi combo makin tinggi nadanya (streak pitch), 30 detik. | ★★★★★ | M |
| B2 | **Bubble wrap 20** | Grid gelembung 20 baris; tiap gelembung **meletus** dengan bunyi pop yang nadanya naik (super nagih), ada counter "kamu meletuskan 87 gelembung". | ★★★★☆ | S |
| B3 | **Balon: pecahin 4 balon** | Balon melayang, tap = pecah + confetti; setelah semua pecah muncul pesan rahasia. Klasik tapi memuaskan, cocok untuk bagian ringan. | ★★★☆☆ | S |
| B4 | **Hati di labirin** | Geser hati melewati rintangan (partikel/taburan bintang) tanpa menyentuh; ada 3 level pelan. | ★★★☆☆ | L |
| B5 | **Puzzle potongan hati** | Potongan hati diacak, diseret ke posisinya; selesai → berubah jadi animasi hati utuh + melodi. | ★★★☆☆ | M |

## C. Efek teks & tipografi (biar makin "mahal")

| # | Ide | Penjelasan | Dampak | Usaha |
|---|-----|-----------|--------|-------|
| C1 | **Text scramble / decode** | Teks muncul dengan huruf acak yang "terbongkar" satu-satu (`S1NT4 → SINTA`), plus bunyi klik tiap huruf berubah. Cocok untuk judul. | ★★★★☆ | S |
| C2 | **Teks yang bisa "disentuh" (ripple + tinta)** | Judul dirender ke canvas → plane subdivide; jari menggeser = huruf melar, beriak, dan terkena "tinta" warna pastel, lalu balik normal. Teknik ping-pong render target. | ★★★★★ | L |
| C3 | **Kinetic type** | Kata-kata yang melar/menyambung/berpindah posisi seperti motion-graphics (mis. "dua puluh tahun" memanjang saat di-scroll). | ★★★★☆ | M |
| C4 | **Tulisan tangan yang "ditulis"** | Surat ditulis pakai animasi stroke (SVG path) seperti pulpen asli, bukan mesin tik — cocok untuk surat Rifky. | ★★★★★ | M |

## D. Sound design (upgrade, bukan tambah bunyi sembarangan)

| # | Ide | Penjelasan | Dampak | Usaha |
|---|-----|-----------|--------|-------|
| D1 | **Streak pitch + ducking** | Tiap aksi beruntun, nadanya naik (dan berhenti kalau diam 1,6 s); saat bunyi besar (fanfare) volume lain diturunkan sebentar biar "nendang". | ★★★★☆ | S |
| D2 | **Tema suara (kaca / kayu / lonceng)** | Semua sfx punya "bahan": kaca untuk tombol, lonceng untuk pencapaian, kayu untuk input. Ganti tema = nuansa berubah total. | ★★★☆☆ | M |
| D3 | **Musik adaptif per chapter** | Lapisan musik ditambah saat minigame (perkusi lembut), menipis saat surat dibaca, lalu memuncak di finale. | ★★★★★ | M |
| D4 | **Reverb/ruang berbeda** | Chapter gua/portal pakai reverb panjang; surat pakai ruang kecil; taman pakai angin. | ★★★☆☆ | S |
| D5 | **Suara napas/hati saat teks sedih** | Di surat Rifky, jarak antar baris diisi napas pelan + denyut, bukan cuma klik. | ★★★★☆ | S |

## E. Polesan kecil yang bikin terasa premium

| # | Ide | Penjelasan | Dampak | Usaha |
|---|-----|-----------|--------|-------|
| E1 | **Kursor/trail hati** (desktop) | Kursor diganti titik cahaya + trail hati halus; tombol "magnet" ke kursor. | ★★★☆☆ | S |
| E2 | **Polaroid hover tilt 3D** | Kartu/foto miring mengikuti kursor (parallax), tap untuk zoom. | ★★★☆☆ | S |
| E3 | **Transisi antar chapter ala "kamera"** | Bukan fade biasa, tapi kamera 3D bergerak/zoom menembus nebula saat pindah bagian. | ★★★★☆ | M |
| E4 | **Progress jadi "peta bintang"** | Titik progres diganti rasi bintang kecil yang menyala satu-satu. | ★★★☆☆ | S |
| E5 | **Mode "hadiah" untuk dibagikan** | Kartu OG image + tombol share WhatsApp ("aku bikinin universe kecil buat kamu") supaya keren waktu dikirim. | ★★★☆☆ | S |
| E6 | **Aksesibilitas + hemat baterai** | Sudah ada reduced-motion; tambah auto-pause kalau tab disembunyikan & tombol "mode tenang". | ★★☆☆☆ | S |

---

## Rekomendasi urutan pengerjaan (kalau mau kubuat semua)

**Batch 1 — "bikin nangis dulu" (dampak terbesar, sedang):**
A1 segel lilin + countdown · A3 toples alasan · A6 kembang api finale · A7 kaset suara · D3 musik adaptif

**Batch 2 — "bikin nagih" (minigame):**
B1 tangkap bintang · B2 bubble wrap · A2 tiup lilin pakai mic

**Batch 3 — "bikin kelihatan mahal" (polesan):**
C1 scramble text · C4 tulisan tangan · E3 transisi kamera · D1 streak+ducking · E1 kursor hati

**Perlu bahan dari kamu:**
- Foto Sinta (kalau mau A4) → taruh di `public/photos/`
- Rekaman suara (kalau mau A7) → `public/audio/voice.mp3`
- Teks alasan (A3), isi kupon (A5), kalimat kenangan (A8) — atau aku yang nulis, kamu tinggal koreksi.
