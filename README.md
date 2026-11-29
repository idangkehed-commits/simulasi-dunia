# Simulasi Dunia

Web interaktif untuk menguji kekuatan-kekuatan yang mengubah dunia:
gempa, tsunami, gunung meletus, meteor jatuh, dan (segera) banjir, wabah,
perubahan iklim, dan banyak lagi. Pilih titik di peta, atur parameternya,
jalankan simulasi, lalu baca penjelasan apa yang terjadi langkah demi langkah,
lengkap dengan contoh kejadian nyata.

## Cara menjalankan

Buka `index.html` langsung di browser, atau jalankan server lokal:

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Cara deploy ke GitHub Pages

1. Push repo ini ke GitHub.
2. Di repo, buka Settings, lalu Pages.
3. Pilih branch `main` dan folder `/ (root)`, lalu Save.
4. Situs akan tayang di `https://<username>.github.io/simulasi-dunia/`.

## Yang penting diketahui

- Semua angka dampak adalah **estimasi model yang disederhanakan, bukan
  prediksi beneran**. Asumsi tiap rumus ditulis di panel penjelasan.
- Angka kejadian nyata (misalnya korban Krakatau 1883) disertai sumbernya.
- Peta memakai Leaflet dan tile OpenStreetMap (gratis, tanpa API key).

## Struktur

- `index.html`: layout aplikasi.
- `css/style.css`: semua gaya.
- `js/data.js`: dataset kota, skenario sejarah, teks penjelasan.
- `js/sim.js`: mesin simulasi dan rumus tiap modul.
- `js/app.js`: peta dan wiring UI.
- `BLUEPRINT.md`: rencana lengkap proyek ini.
- `dist/simulasi-dunia-standalone.html`: build satu file (CSS dan JS sudah
  digabung) buat pratinjau cepat, bukan sumber utama.
