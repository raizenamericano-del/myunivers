# Sinta — You Are My Favorite Universe ♡

Website ulang tahun sinematik & interaktif untuk **Sinta** (3 Januari 2007 — 20 tahun pada 3 Januari 2027).

Bukan website ulang tahun biasa: pengunjung masuk lewat PIN, lalu menelusuri 10 chapter
seperti sebuah film animasi romantis — galaksi hidup, ribuan partikel yang benar-benar
bermorph jadi hati, tulisan, dan tanggal, karakter chibi original, portal hati 3D,
bintang jatuh, kue 20 lilin, dan finale yang menutup seluruh universe.

---

## ✧ Daftar Chapter

| # | Chapter | Isi |
|---|---------|-----|
| 01 | **Prolog** | Layar midnight purple, bintang muncul satu-satu, nebula, kamera menembus galaksi, tiga kalimat pembuka sinematik. |
| 02 | **Hati** | Ribuan bintang menyusun hati → berdenyut → meledak → morph jadi `SINTA ♡` → `03.01.2007` → `HAPPY 20TH BIRTHDAY!` (particle morphing sungguhan, tulisan selalu menghadap kamera). |
| 03 | **Konstelasi** | Langit interaktif: sentuh 19 bintang (tiap bintang = satu nada `pluck`), garis cahaya membentuk hati + huruf **S**, sparkle mengikuti jari, fanfare saat semua tersentuh. |
| 04 | **Surat** | 5 beat animasi pesan: floating letters, stars-reveal text, floating hearts, shooting star, moonlight message (dengan suara kertas `rustle`). |
| 05 | **Galaksi** | Galaksi berbentuk hati yang berdenyut, debu spiral, planet kecil mengorbit, partikel pink keluar dari pusat hati. |
| 06 | **Hati Sinta** | **Mini-game fisika**: 6 hati bisa ditarik & dilempar, kena gravitasi, memantul di dinding/lantai (bunyi `bounce`), lalu masuk ke hati besar di tengah → nada pentatonik naik + `catch` + sparkle 3D + combo. Jari yang digeser mengusik partikel hati raksasa dan memicu suara angin (`stir`) yang mengikuti kecepatan gerakan. 8 tangkapan membuka tombol lanjut. |
| 07 | **Portal** | Portal hati dari ribuan partikel, glowing rings, camera zoom, light streak, cinematic transition. |
| 08 | **Harapan** | Bintang jatuh melintas sambil membawa doa; tombol *MAKE A WISH ♡* memicu ledakan hati + kilau `twinkle`. |
| 09 | **Ulang Tahun** | Kue 3D dengan 20 lilin yang menyala satu per satu (`pop` per lilin), chibi muncul dari balik kue, confetti, teks raksasa. |
| 10 | **Untuk Sinta** | Chapter kata-kata: "Selamat ulang tahun, Sinta." Lima kalimat muncul berurutan (rustle → twinkle → fanfare), hujan hati partikel (HeartRain), beruang puffy pastel yang berganti jadi beruang pesta saat semua kalimat selesai, dan sentuhan di layar menabur hati yang mengapung + nada. |
| 11 | **Finale** | Semua elemen kembali: hati raksasa, planet, chibi, bintang; kamera menjauh dan universe menutup dengan tombol **REPLAY OUR LITTLE UNIVERSE**. |

Semua label "chapter" di layar sudah dihapus — navigasi hanya berupa titik progres kecil di kiri atas (♡ + 11 titik), supaya terasa seperti satu cerita, bukan presentasi.

PIN masuk: **312007** (divalidasi di server, session httpOnly cookie).

---

## ✧ Stack

- **Next.js 15** (App Router, TypeScript) + **Tailwind CSS**
- **Three.js** + **React Three Fiber** + **@react-three/postprocessing** (bloom, vignette)
- **Framer Motion** untuk tipografi & transisi DOM
- **Web Audio API** untuk seluruh musik & SFX (prosedural, tanpa file audio eksternal)
- Canvas 2D untuk konstelasi, bintang jatuh, dan confetti

### Yang benar-benar diimplementasikan (bukan mockup)

- **Particle morphing nyata** — satu `Points` system berisi ribuan partikel; posisi hasil
  interpolasi antar-bentuk dihitung per-partikel di CPU (stagger acak + easing smoothstep +
  swirl + `explode`), lalu ditulis ke buffer `position`, sementara pembesaran, warna, glow,
  dan flicker dikerjakan shader. Grup partikel teks sengaja tidak berputar penuh supaya
  tulisan selalu menghadap kamera dan tetap terbaca. Bentuk dibangkitkan dari:
  kurva hati parametrik 3D (puffy heart), sampling teks dari canvas 2D (mendukung multi-baris),
  dan galaksi spiral.
- **Custom GLSL shaders**: starfield berkelip, partikel morph, permukaan planet (fbm noise),
  cincin planet, emisi partikel hati.
- **PIN gate server-side**: `POST /api/auth` membandingkan PIN (constant-time), membuat token
  HMAC (`exp.sig`), disimpan sebagai cookie `httpOnly` + `sameSite=lax` + `secure` di production.
  Root page membaca cookie di server untuk memilih PIN screen atau experience. Ada rate-limit
  ringan (8 percobaan / menit / IP).
- **Mini-game fisika** di chapter Hati Sinta: gravitasi, restitusi, pantulan dinding/lantai,
  deteksi tabrakan dengan zona hati, dan suara yang mengikuti aksi (tarik, lepas, mantul, tertangkap).
- **Audio engine prosedural**: pad ambient (progresi chord D–Bm–G–A), arpeggio lonceng,
  drone rendah, "space wind", **denyut jantung lembut tiap 3,4 detik** dan kilau bintang di
  register tinggi supaya tidak pernah terasa sepi. SFX: `sparkle`, `click`, `pop`, `pluck`,
  `swish`, `twinkle`, `rustle`, `chime`, `whoosh`, `wish`, `portal`, `heartbeat`, `fanfare`,
  `unlock`, `error`, plus `note(step)` — deret nada pentatonik untuk chapter taman hati.
  Musik otomatis mulai setelah PIN dimasukkan; bisa di-mute/diatur volume, tersimpan di
  `localStorage`, dan pause otomatis saat tab disembunyikan.
- **Mobile-first + performance fallback**: jumlah partikel, DPR, dan bloom menyesuaikan
  perangkat (`lib/quality.ts`). Ada **mode tenang** manual dan dukungan `prefers-reduced-motion`.
  Kalau WebGL gagal, ada `CanvasBoundary` dengan langit bintang CSS sebagai fallback.
- **Cleanup**: semua listener, timer, RAF, dan konteks canvas dibersihkan di `useEffect` return.

### Aset

- **Karakter chibi original** (astronaut pastel, 5 pose) dibuat khusus untuk proyek ini dengan
  AI image generation, lalu di-chroma-key menjadi WebP transparan (`public/art/*.webp`,
  skrip pemrosesan: `scripts/chromakey.py`, file mentah di `art/raw/`).
- Karakter pendamping (teddy, kelinci, planet bermata, bintang ceria) digambar sebagai SVG original
  di `components/ui/Companions.tsx`.
- Tidak ada foto, kenangan pribadi, atau aset eksternal pihak ketiga yang digunakan.

---

## ✧ Menjalankan

```bash
npm install
cp .env.example .env.local   # opsional: ganti PIN & secret
npm run dev                  # http://localhost:3000
```

Login: **312007**

### Environment variables

| Nama | Default | Keterangan |
|------|---------|------------|
| `SINTA_PIN` | `312007` | PIN 6 digit untuk membuka universe. |
| `SINTA_SESSION_SECRET` | dev secret | Rahasia HMAC untuk cookie session. **Wajib diganti di production** (min. 32 karakter acak). |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Dipakai untuk metadata OG/Twitter. |

### Build & production

```bash
npm run build
npm run start
```

---

## ✧ Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Import project di Vercel (framework terdeteksi otomatis: Next.js). Panduan langkah-langkah
   lengkap + daftar env var ada di [`DEPLOY-VERCEL.md`](./DEPLOY-VERCEL.md).
3. Tambahkan environment variables:
   - `SINTA_PIN` → PIN rahasia
   - `SINTA_SESSION_SECRET` → string acak panjang (`openssl rand -hex 32`)
   - `NEXT_PUBLIC_SITE_URL` → `https://domain-kamu.vercel.app`
4. Deploy. Tidak ada konfigurasi tambahan (`next.config.mjs` sudah siap, `vercel.json` tidak diperlukan).

---

## ✧ Struktur

```
app/
  layout.tsx            metadata, viewport, font stack, globals
  page.tsx              cek session di server → PIN screen atau experience
  api/auth/route.ts     POST (validasi PIN + set cookie), DELETE (logout)
  globals.css           design tokens, glass, glow, animasi CSS
components/
  RootShell.tsx         switch PIN ⇄ experience
  PinGate.tsx           keypad glassmorphism + chibi penjaga portal
  Experience.tsx        state machine chapter, timeline morph, navigasi, confetti
  scenes/               overlay DOM tiap chapter (prologue, morph, constellation, dst.)
  three/                UniverseCanvas (Canvas + kamera), Starfield, Nebula,
                        MorphParticles, HeartGalaxy, HeartPlayground, HeartRain,
                        SintaPlanet, HeartPortal, BirthdayCake
  ui/                   TopBar, Chibi, Companions, TextReveal, Confetti, CanvasBoundary
lib/
  particles.ts          generator partikel (hati, spiral, starfield, sampling teks)
  audio.ts              mesin audio prosedural (musik + 15 SFX + note())
  playground.ts         jembatan pointer/burst antara overlay DOM & scene 3D
  session.ts            HMAC session cookie + validasi PIN (server)
  quality.ts            deteksi kualitas perangkat & reduced motion
  settings.tsx          context settings (volume, mute, mode tenang)
  texts.ts              seluruh copy naratif
  chapters.ts           urutan chapter
  textures.ts           tekstur nebula & glow prosedural
```

## ✧ Catatan

- Musik tidak autoplay paksa: musik baru mulai setelah pengunjung berinteraksi (menyelesaikan PIN),
  dan selalu bisa dimatikan lewat tombol di kanan atas.
- Semua chapter bisa dilompati lewat menu **⚙ → lompat ke chapter**; panah keyboard ←/→ juga aktif.
- Di perangkat lama, otomatis turun ke profil partikel rendah; mode tenang mematikan animasi dekoratif.

**This universe is not infinite because of its stars. It is special because it was made for Sinta. ♡**
