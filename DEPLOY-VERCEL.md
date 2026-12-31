# Deploy ke Vercel — panduan cepat

## 1. Isi Environment Variables (WAJIB)
Di dashboard Vercel → **Project → Settings → Environment Variables**, tambahkan:

| Key | Value | Catatan |
| --- | --- | --- |
| `SINTA_PIN` | `312007` | PIN 6 angka pembuka universe (bebas diganti) |
| `SINTA_SESSION_SECRET` | string acak ≥ 32 karakter | dipakai untuk tanda tangan HMAC cookie sesi |

Cara cepat bikin secret acak (jalankan di terminal):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Kalau `SINTA_SESSION_SECRET` tidak diisi, build tetap jalan tapi cookie sesi pakai fallback
internal — sebaiknya tetap diisi supaya tokennya unik untuk situsmu.

## 2. Upload / import
Dua cara, pilih salah satu:

**A. Drag & drop (paling cepat)**
1. Extract `sinta-universe-vercel.zip`.
2. Buka <https://vercel.com/new> → tab **Deploy** → drag folder hasil extract (atau zip-nya).
3. Tambahkan env var di langkah konfigurasi sebelum klik Deploy.

**B. Via GitHub (disarankan, biar gampang update)**
```bash
cd sinta-universe
git init -b main && git add -A && git commit -m "Sinta Universe"
gh repo create sinta-universe --private --source=. --push
```
Lalu di Vercel: **Add New → Project → Import Git Repository → sinta-universe**.
Next.js terdeteksi otomatis, tidak perlu ubah Build Command / Output Directory.

## 3. Setelah deploy
- Buka domain `*.vercel.app` → muncul layar PIN → masukkan `312007`.
- Sesi berlaku 12 jam (cookie `httpOnly`), jadi besoknya akan diminta PIN lagi.
- Musik butuh satu klik/tap dulu (kebijakan autoplay browser) — tombol ♪ di kanan atas.
- Tombol ⚙ di kanan atas untuk lompat antar bagian (21 bagian) saat testing.
- Chapter 06 **Hati Sinta** adalah mini-game fisika: tarik hati kecil lalu lepaskan ke hati besar
  di tengah (ada gravitasi + pantulan), 8 tangkapan untuk lanjut. Chapter 10 **Untuk Sinta**
  berisi kata-kata ulang tahun yang muncul satu per satu + beruang puffy.
- Total **21 bagian**: segel lilin di depan, lalu Prolog → Hati → Konstelasi → Surat → Galaksi →
  Hati Sinta → **Bintang** (tangkap bintang) → **Bubble** (bubble wrap) → **Memori** (kartu
  pasangan) → **Kado** (5 kotak, 1 hadiah asli) → Portal → Harapan → Twenty (tiup lilin) →
  Untuk Sinta → **Kenangan** (polaroid) → Dari Rifky → **Susun** (susun kalimat) → **Kupon**
  (kupon sayang) → Ikuti Nadanya → **Alasan** (toples alasan) → Finale (kembang api).
- **Mikrofon (opsional):** chapter Twenty menawarkan "tiup ke mikrofon". Browser akan minta izin;
  kalau ditolak atau diblokir (browser in-app Instagram/WhatsApp), tombol **tekan & tahan**
  tetap bisa dipakai — tidak ada yang mentok.
- **Kaset suara (opsional):** taruh `public/audio/voice.mp3` sebelum deploy, lalu kaset di
  chapter Dari Rifky langsung bisa diputar. Tanpa file, kaset menampilkan kalimat manis.
- Semua label "chapter" sudah dihapus; navigasi berupa titik progres di kiri atas. Tombol ⚙
  tetap ada kalau mau lompat bagian. Musik baru aktif setelah PIN dimasukkan (kebijakan
  autoplay browser).

## 4. Catatan teknis
- Node runtime: Vercel default (18/20/22) — proyek ini minta Node ≥ 20 lewat `engines`.
- `.npmrc` sudah berisi `legacy-peer-deps=true` supaya `npm install` di Vercel tidak
  gagal karena peer dependency `three` ↔ `@react-three/fiber` ↔ React 19.
- `art/raw/*.png` (sumber gambar 5 MB) sengaja tidak ikut di zip; yang dipakai hanya
  `public/art/*.webp`. Kalau mau ikut, salin dari workspace.
- Kalau mau PIN berbeda, ubah `SINTA_PIN` lalu **Redeploy** (env var dibaca saat build).
