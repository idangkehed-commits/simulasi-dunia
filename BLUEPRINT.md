# Simulasi Dunia: Blueprint

## Design Read

Membaca ini sebagai: konsol simulasi dunia interaktif untuk pengguna Indonesia
yang penasaran, dalam gaya atlas dan buku panduan lapangan yang tenang.
Dial ENERGY 2 / RHYTHM 2 / MOTION 1.

Keputusan desain (satu baris alasan tiap keputusan):
- Palet: navy tinta (#10233a) di atas putih kertas, aksen amber (#d97706)
  hanya untuk kejadian dan peringatan, karena amber berarti waspada dan cocok
  untuk bencana.
- Peta adalah titik fokusnya, panel kontrol di kanan, karena ini alat kerja,
  bukan landing page.
- Tanpa gradien, glow, atau kaca, karena alat simulasi harus terasa serius
  dan bisa dipercaya.
- Semua angka dampak diberi label "estimasi model", karena model yang
  disederhanakan bukan prediksi beneran.

## Visi

Mesin "what if" buat dunia. Pengguna memilih titik di peta, mengatur
parameter kejadian (misalnya gempa M7,2 di laut), menjalankan simulasi, lalu
melihat apa yang terjadi langkah demi langkah, lengkap dengan penjelasan dan
contoh kejadian nyata. Semua kekuatan yang berpotensi mengubah dunia bisa
diuji, satu per satu, lalu efeknya merambat antar sistem.

## Arsitektur

Situs statis, tanpa backend, supaya bisa di-host gratis di GitHub Pages.
- Peta: Leaflet + tile OpenStreetMap (gratis, tanpa API key).
- Mesin: JavaScript murni, loop tick (jam simulasi berjalan, tiap kejadian
  punya fase yang muncul berurutan).
- Modul: tiap kekuatan dunia adalah satu modul dengan parameter, rumus efek,
  dan teks penjelasannya sendiri.
- Data: dataset kota besar built-in (untuk estimasi penduduk terdampak),
  data gempa nyata dari USGS (opsional, layer live).

## Modul

### v1 (sudah dibangun)
- Gempa: magnitudo, kedalaman, lokasi (darat atau laut). Kalau di laut dan
  dangkal, picu tsunami. Radius guncangan, estimasi korban, gempa susulan.
- Gunung meletus: VEI, lokasi. Radius abu, korban, pendinginan suhu global.
- Meteor jatuh: diameter, kecepatan, sudut. Energi kinetik, kawah, fireball,
  gelombang kejut, magnitudo gempa setara.
- Tsunami: konsekuensi gempa laut (bukan modul mandiri di v1).

### Berikutnya (roadmap)
- Banjir, badai dan topan, kebakaran hutan, kekeringan.
- Wabah (model SIR), migrasi penduduk, krisis pangan dan ekonomi.
- Perubahan iklim: suhu global, CO2, permukaan laut, El Nino.
- Matahari: badai matahari, suar surya.
- Perang dan konflik, kebijakan (pajak karbon, larangan).

## Interaksi antar modul

Inti simulasinya adalah efek berantai. Contoh: gunung meletus (VEI 6)
mengeluarkan abu dan SO2, suhu global turun, panen gagal, harga pangan naik,
orang migrasi. Setiap modul menulis perubahannya ke state dunia yang sama
(suhu, populasi, pangan, infrastruktur), lalu modul lain membacanya.
Untuk v1, rantai yang jalan: gempa ke tsunami, gunung ke suhu global,
meteor ke gempa dan kebakaran.

## Sistem penjelasan

Setiap kejadian menampilkan panel penjelasan berisi:
- Apa itu (definisi singkat).
- Kenapa terjadi (penyebabnya, misal lempeng tektonik).
- Yang terjadi (tahap demi tahap, mengikuti jam simulasi).
- Dampak (angka estimasi model + asumsi yang dipakai).
- Contoh nyata (kejadian beneran dengan angka dan sumbernya).

Angka sejarah selalu disertai sumber (USGS, NOAA NCEI, Britannica, NASA).
Angka model selalu dilabeli "estimasi kasar, bukan prediksi".

## Skenario sejarah (preset v1)

- Krakatau 1883 (VEI 6, tsunami 35 m, suhu global turun sekitar 1,2 derajat).
- Tambora 1815 (VEI 7, tahun tanpa musim panas 1816).
- Hiroshima 1945 (15 kt) dan Nagasaki 1945 (21 kt).
- Aceh 2004 (M9,1, tsunami, sekitar 227.898 korban).
- Chicxulub 66 juta tahun lalu (asteroid 10 sampai 15 km, kepunahan dinosaurus).
- Chelyabinsk 2013 (meteor 20 m, sekitar 1.500 luka-luka).
- Tohoku 2011 (M9,0, tsunami 40 m, Fukushima).

## Fitur v1

- Klik peta untuk menentukan lokasi kejadian.
- Slider parameter tiap modul, tombol Jalankan Simulasi.
- Jam simulasi: play, pause, kecepatan 1x, 4x, 16x.
- Berita dunia: headline yang muncul mengikuti fase kejadian.
- Tombol kejadian acak.
- Skenario sejarah sekali klik.
- Panel penjelasan yang mengikuti kejadian yang sedang jalan.
- Tampilan Indonesia dan tampilan Dunia.

## Fitur rencana (v2 dan seterusnya)

- Bandingkan dua skenario berdampingan.
- Timeline yang bisa digeser mundur dan maju.
- Globe 3D (CesiumJS atau MapLibre globe).
- Layer data live (gempa USGS real-time).
- Simpan dan bagikan skenario lewat link.
- Modul wabah, iklim, dan ekonomi.

## Struktur file

- index.html: layout aplikasi.
- css/style.css: semua gaya.
- js/data.js: dataset kota, skenario sejarah, teks penjelasan.
- js/sim.js: mesin simulasi dan rumus tiap modul.
- js/app.js: peta Leaflet dan wiring UI.

## Referensi yang dipelajari

- Terranoetis (katalog 150+ rumus peer-reviewed, 26 domain). Lisensinya
  Business Source License 1.1, jadi rumusnya dipelajari, kodenya tidak
  dicopy untuk website publik.
- Asteroid Launcher dan NUKEMAP (pola UX: pilih titik, atur parameter,
  jalankan, lihat efek dan penjelasan).
- TERRA-STATE (pola world engine: grid, tick loop, efek berantai).
- Earth Impact Effects Program / Collins et al. (rumus dampak meteor).
- USGS Earthquake Catalog, Natural Earth, model lempeng tektonik PB2002.
