# Karsa Digital Nusantara

Situs katalog dan demo interaktif. Demo Ringkasin! tersedia di /apps/ringkasin/demo dan demo Teng! Absensi di /apps/absensi/demo, dengan data contoh yang tersimpan di browser.

## Produksi (Rumahweb cPanel)

Situs ini berupa file statis (HTML, CSS, JS, gambar). Tidak perlu Node.js, database, atau PHP di hosting. Permintaan demo dan penawaran dikirim lewat WhatsApp.

### 1. Build di komputer

1. Salin `.env.production.example` menjadi `.env.production`, lalu isi:

   | Variabel | Isi |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | Wajib. Alamat situs, misalnya `https://karsadigital.id` (tanpa `/` di akhir). |
   | `NEXT_PUBLIC_CONTACT_WHATSAPP` | Wajib. Nomor WhatsApp, angka saja, misalnya `6281234567890`. |
   | `NEXT_PUBLIC_CONTACT_EMAIL` | Opsional. Email tim; jika diisi, muncul tombol email. |
   | `NEXT_PUBLIC_RINGKASIN_URL` | Opsional. URL HTTPS aplikasi Ringkasin! yang sudah dipasang. |

   Build berhenti dengan pesan error jika variabel wajib belum diisi.

2. Jalankan `npm ci`, `npm run lint`, lalu `npm run build`. Hasilnya ada di folder `out/`.

Nilai di `.env.production` ditanam ke HTML saat build. Jika nomor atau domain berubah, build ulang lalu upload ulang.

### 2. Upload ke hosting

1. Di cPanel, buka **SSL/TLS Status** dan pastikan domain sudah punya SSL (AutoSSL). Situs memaksa HTTPS.
2. Kompres **isi** folder `out/` (bukan foldernya) menjadi zip. Pastikan file tersembunyi `.htaccess` ikut masuk.
3. Buka **File Manager → public_html**, hapus file bawaan (misalnya `default.html` atau `index.php` contoh), upload zip, lalu **Extract**. File `index.html` harus berada langsung di `public_html`.
4. Saat update, hapus isi lama `public_html` terlebih dahulu, lalu upload dan extract versi baru, supaya file build lama tidak tertinggal.

`.htaccess` mengatur pengalihan ke HTTPS dan dari `www` ke domain utama, halaman 404, header keamanan, cache, dan kompresi.

### 3. Cek setelah online

- Buka beranda, `/apps/ringkasin/`, dan ketiga demo. Coba simpan data di demo.
- Klik tombol WhatsApp dan pastikan nomor tujuannya benar.
- Buka alamat yang tidak ada, misalnya `/tes-404/`. Harus muncul halaman 404 Karsa.
- Buka `/sitemap.xml` dan `/robots.txt`. Domain di dalamnya harus domain asli.
- Buka `https://www.karsadigital.id/` dan pastikan hosting mengembalikan redirect permanen ke `https://karsadigital.id/`. Aturan di `public/.htaccess` berlaku hanya jika `www` memakai document root yang sama. Jika `www` masih mengarah ke hosting lama, atur redirect dari hosting tersebut.
- Daftarkan `https://domain-anda/sitemap.xml` di Google Search Console.
- Setelah redirect dan unggahan web baru aktif, gunakan **URL Inspection → Request indexing** untuk beranda utama. Google memilih sendiri favicon dan cuplikan yang tampil setelah perayapan ulang.

### Screenshot produk

Screenshot di `public/screens/` dibuat dari demo dengan `replica/capture-product-shots.js`. Script ini butuh `playwright-core`, yang tidak termasuk dependensi proyek. Jalankan dengan `npm run dev -- -p 3123` atau tanpa `output: "export"`, lalu perkecil hasilnya menjadi lebar 1600 px (desktop) atau 488 px (ponsel) agar halaman tetap ringan.
