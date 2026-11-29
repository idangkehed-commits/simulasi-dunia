/* Data Simulasi Dunia.
   Populasi kota adalah angka pendekatan (area metropolitan, dibulatkan,
   sekitar 2024) dan hanya dipakai untuk estimasi kasar jumlah penduduk
   terdampak. Angka kejadian nyata disertai sumbernya. */

const CITIES = [
  // Indonesia
  { name: "Jakarta", lat: -6.2, lng: 106.8, pop: 31000000 },
  { name: "Surabaya", lat: -7.25, lng: 112.75, pop: 9900000 },
  { name: "Bandung", lat: -6.9, lng: 107.6, pop: 8900000 },
  { name: "Medan", lat: 3.6, lng: 98.7, pop: 4700000 },
  { name: "Semarang", lat: -7.0, lng: 110.4, pop: 6600000 },
  { name: "Makassar", lat: -5.15, lng: 119.4, pop: 2900000 },
  { name: "Palembang", lat: -3.0, lng: 104.8, pop: 3400000 },
  { name: "Yogyakarta", lat: -7.8, lng: 110.4, pop: 4000000 },
  { name: "Denpasar", lat: -8.65, lng: 115.2, pop: 2500000 },
  { name: "Balikpapan", lat: -1.24, lng: 116.83, pop: 1000000 },
  { name: "Padang", lat: -0.95, lng: 100.35, pop: 1400000 },
  { name: "Banda Aceh", lat: 5.55, lng: 95.32, pop: 400000 },
  { name: "Manado", lat: 1.48, lng: 124.85, pop: 900000 },
  { name: "Jayapura", lat: -2.53, lng: 140.72, pop: 700000 },
  { name: "Pontianak", lat: -0.03, lng: 109.33, pop: 1000000 },
  { name: "Bandar Lampung", lat: -5.43, lng: 105.27, pop: 1500000 },
  // Asia
  { name: "Tokyo", lat: 35.68, lng: 139.69, pop: 37400000 },
  { name: "Osaka", lat: 34.69, lng: 135.5, pop: 19100000 },
  { name: "Manila", lat: 14.6, lng: 120.98, pop: 14700000 },
  { name: "Bangkok", lat: 13.76, lng: 100.5, pop: 10700000 },
  { name: "Ho Chi Minh City", lat: 10.82, lng: 106.63, pop: 9300000 },
  { name: "Hanoi", lat: 21.03, lng: 105.85, pop: 8400000 },
  { name: "Kuala Lumpur", lat: 3.14, lng: 101.69, pop: 8600000 },
  { name: "Singapura", lat: 1.35, lng: 103.82, pop: 6000000 },
  { name: "Mumbai", lat: 19.08, lng: 72.88, pop: 21300000 },
  { name: "Delhi", lat: 28.61, lng: 77.21, pop: 32900000 },
  { name: "Karachi", lat: 24.86, lng: 67.01, pop: 17200000 },
  { name: "Dhaka", lat: 23.81, lng: 90.41, pop: 23200000 },
  { name: "Kolkata", lat: 22.57, lng: 88.36, pop: 15300000 },
  { name: "Shanghai", lat: 31.23, lng: 121.47, pop: 29900000 },
  { name: "Beijing", lat: 39.9, lng: 116.4, pop: 22200000 },
  { name: "Hong Kong", lat: 22.32, lng: 114.17, pop: 7400000 },
  { name: "Seoul", lat: 37.57, lng: 126.98, pop: 10000000 },
  { name: "Taipei", lat: 25.03, lng: 121.57, pop: 2700000 },
  { name: "Yangon", lat: 16.8, lng: 96.17, pop: 5600000 },
  { name: "Kathmandu", lat: 27.72, lng: 85.32, pop: 1500000 },
  { name: "Colombo", lat: 6.93, lng: 79.86, pop: 2400000 },
  { name: "Tehran", lat: 35.69, lng: 51.39, pop: 9500000 },
  { name: "Baghdad", lat: 33.31, lng: 44.36, pop: 7700000 },
  { name: "Riyadh", lat: 24.71, lng: 46.68, pop: 7700000 },
  { name: "Dubai", lat: 25.2, lng: 55.27, pop: 3600000 },
  { name: "Tel Aviv", lat: 32.08, lng: 34.78, pop: 4200000 },
  { name: "Istanbul", lat: 41.01, lng: 28.98, pop: 16000000 },
  { name: "Moskow", lat: 55.76, lng: 37.62, pop: 12600000 },
  // Amerika
  { name: "Los Angeles", lat: 34.05, lng: -118.24, pop: 12500000 },
  { name: "San Francisco", lat: 37.77, lng: -122.42, pop: 4700000 },
  { name: "Seattle", lat: 47.61, lng: -122.33, pop: 4000000 },
  { name: "New York", lat: 40.71, lng: -74.01, pop: 19500000 },
  { name: "Kota Meksiko", lat: 19.43, lng: -99.13, pop: 22300000 },
  { name: "Sao Paulo", lat: -23.55, lng: -46.63, pop: 23000000 },
  { name: "Rio de Janeiro", lat: -22.91, lng: -43.17, pop: 13600000 },
  { name: "Buenos Aires", lat: -34.6, lng: -58.38, pop: 15400000 },
  { name: "Lima", lat: -12.05, lng: -77.04, pop: 11000000 },
  { name: "Santiago", lat: -33.45, lng: -70.67, pop: 7000000 },
  { name: "Bogota", lat: 4.71, lng: -74.07, pop: 11500000 },
  { name: "Honolulu", lat: 21.31, lng: -157.86, pop: 1000000 },
  { name: "Vancouver", lat: 49.28, lng: -123.12, pop: 2600000 },
  // Eropa
  { name: "London", lat: 51.51, lng: -0.13, pop: 14400000 },
  { name: "Paris", lat: 48.86, lng: 2.35, pop: 13100000 },
  { name: "Madrid", lat: 40.42, lng: -3.7, pop: 6800000 },
  { name: "Berlin", lat: 52.52, lng: 13.4, pop: 3800000 },
  { name: "Roma", lat: 41.9, lng: 12.5, pop: 4300000 },
  { name: "Athena", lat: 37.98, lng: 23.73, pop: 3200000 },
  { name: "Amsterdam", lat: 52.37, lng: 4.9, pop: 1200000 },
  { name: "Wina", lat: 48.21, lng: 16.37, pop: 2000000 },
  { name: "Stockholm", lat: 59.33, lng: 18.07, pop: 1600000 },
  // Afrika dan Oseania
  { name: "Kairo", lat: 30.04, lng: 31.24, pop: 21800000 },
  { name: "Lagos", lat: 6.52, lng: 3.37, pop: 15900000 },
  { name: "Johannesburg", lat: -26.2, lng: 28.05, pop: 6200000 },
  { name: "Nairobi", lat: -1.29, lng: 36.82, pop: 5100000 },
  { name: "Kinshasa", lat: -4.32, lng: 15.31, pop: 17800000 },
  { name: "Cape Town", lat: -33.92, lng: 18.42, pop: 4900000 },
  { name: "Sydney", lat: -33.87, lng: 151.21, pop: 5300000 },
  { name: "Melbourne", lat: -37.81, lng: 144.96, pop: 5200000 },
  { name: "Auckland", lat: -36.85, lng: 174.76, pop: 1700000 },
  { name: "Perth", lat: -31.95, lng: 115.86, pop: 2100000 },
  { name: "Port Moresby", lat: -9.44, lng: 147.18, pop: 400000 },
  // Kota skenario sejarah
  { name: "Hiroshima", lat: 34.39, lng: 132.46, pop: 1200000 },
  { name: "Nagasaki", lat: 32.77, lng: 129.87, pop: 430000 },
  { name: "Chelyabinsk", lat: 55.16, lng: 61.4, pop: 1200000 },
  { name: "Merida", lat: 20.97, lng: -89.62, pop: 1200000 },
  { name: "Serang", lat: -6.11, lng: 106.15, pop: 700000 },
  { name: "Sendai", lat: 38.27, lng: 140.87, pop: 1100000 }
];

/* Skenario sejarah. Angka dan sumber diverifikasi dari USGS, NOAA NCEI,
   Britannica, NASA, dan Smithsonian Global Volcanism Program. */
const SCENARIOS = [
  {
    id: "krakatau", name: "Krakatau 1883", sub: "Gunung meletus, VEI 6, Selat Sunda",
    module: "gunung", lat: -6.1, lng: 105.42, params: { vei: 6 },
    real: "Letusan 27 Agustus 1883. Tsunami sampai 35 m, korban resmi 36.417 jiwa, suara letusan terdengar sampai Mauritius (4.800 km), suhu global turun sekitar 1,2 derajat C selama beberapa tahun.",
    source: "Sumber: NOAA NCEI, Britannica, Smithsonian Global Volcanism Program."
  },
  {
    id: "tambora", name: "Tambora 1815", sub: "Gunung meletus, VEI 7, Sumbawa",
    module: "gunung", lat: -8.25, lng: 118.0, params: { vei: 7 },
    real: "Letusan April 1815. Korban langsung sekitar 11.000 sampai 12.000 jiwa, total dengan kelaparan sekitar 71.000 jiwa. Tahun 1816 dikenal sebagai tahun tanpa musim panas: salju turun di bulan Juni di Amerika Utara dan Eropa, panen gagal di mana-mana.",
    source: "Sumber: Smithsonian Global Volcanism Program, NOAA."
  },
  {
    id: "hiroshima", name: "Hiroshima 1945", sub: "Bom atom 15 kiloton",
    module: "meteor", lat: 34.39, lng: 132.46, params: { dia: 0, vel: 0, ang: 90, bomb: 15 },
    real: "Bom atom 6 Agustus 1945, daya ledak 15 kiloton TNT, meledak di ketinggian sekitar 600 m. Korban sekitar 140.000 jiwa sampai akhir 1945, termasuk korban radiasi. Area hancur sekitar 4,7 mil persegi.",
    source: "Sumber: Britannica, Atomic Heritage Foundation."
  },
  {
    id: "nagasaki", name: "Nagasaki 1945", sub: "Bom atom 21 kiloton",
    module: "meteor", lat: 32.77, lng: 129.87, params: { dia: 0, vel: 0, ang: 90, bomb: 21 },
    real: "Bom atom 9 Agustus 1945, daya ledak 21 kiloton TNT. Korban sekitar 74.000 jiwa sampai akhir 1945. Nagasaki adalah kota kedua dan terakhir yang dibom atom dalam perang.",
    source: "Sumber: Britannica."
  },
  {
    id: "aceh", name: "Aceh 2004", sub: "Gempa M9,1 dan tsunami",
    module: "gempa", lat: 3.3, lng: 95.98, params: { mag: 9.1, depth: 30, sea: true },
    real: "Gempa 26 Desember 2004, M9,1, lepas pantai Sumatra. Tsunami sampai 30 m menghantam 14 negara, korban 227.898 jiwa (data pemerintah Indonesia). Salah satu bencana alam paling mematikan dalam sejarah modern.",
    source: "Sumber: USGS, NOAA."
  },
  {
    id: "tohoku", name: "Tohoku 2011", sub: "Gempa M9,0 dan tsunami",
    module: "gempa", lat: 38.3, lng: 142.37, params: { mag: 9.0, depth: 29, sea: true },
    real: "Gempa 11 Maret 2011, M9,0, lepas pantai Tohoku, Jepang. Tsunami sampai 40,5 m di Miyako, korban 18.500 jiwa (tewas dan hilang), dan memicu kecelakaan nuklir Fukushima Daiichi.",
    source: "Sumber: USGS, NOAA."
  },
  {
    id: "chicxulub", name: "Chicxulub 66 juta tahun lalu", sub: "Asteroid 10 sampai 15 km",
    module: "meteor", lat: 21.4, lng: -89.5, params: { dia: 12000, vel: 20, ang: 60 },
    real: "Asteroid 10 sampai 15 km menghantam Semenanjung Yucatan 66 juta tahun lalu. Kawahnya 180 km. Debu dan belerang menutupi langit, suhu global jatuh, dan sekitar 75 persen spesies punah, termasuk semua dinosaurus non-unggas.",
    source: "Sumber: NASA, Britannica."
  },
  {
    id: "chelyabinsk", name: "Chelyabinsk 2013", sub: "Meteor 20 m meledak di udara",
    module: "meteor", lat: 55.15, lng: 61.41, params: { dia: 20, vel: 19, ang: 18 },
    real: "Meteor sekitar 20 m meledak di ketinggian sekitar 30 km pada 15 Februari 2013. Sekitar 1.500 orang luka-luka, kebanyakan karena kaca jendela pecah, dan 7.200 bangunan rusak. Tidak ada yang tewas.",
    source: "Sumber: NASA, Britannica."
  }
];

/* Teks penjelasan per modul. Ditulis dalam Bahasa Indonesia. */
const EXPLAIN = {
  gempa: {
    title: "Gempa Bumi",
    apa: "Gempa bumi adalah guncangan tanah yang terjadi saat batuan di bawah permukaan Bumi patah dan melepaskan energi yang menumpuk. Energi itu merambat sebagai gelombang seismik ke segala arah.",
    kenapa: "Kulit Bumi terdiri dari lempeng tektonik yang terus bergerak beberapa sentimeter per tahun. Saat dua lempeng saling mengunci dan tekanan menumpuk, batuan akhirnya patah dan lempeng melompat, itulah gempanya. Indonesia berada di pertemuan tiga lempeng besar (Eurasia, Indo-Australia, Pasifik), makanya termasuk wilayah paling aktif gempa di dunia.",
    rumus: "Model di simulasi ini disederhanakan dan mengasumsikan tidak ada evakuasi, jadi angkanya adalah skenario terburuk. Energi dihitung dari magnitudo dengan rumus Gutenberg-Richter: E = 10^(1,5M + 4,8) joule. Radius kerusakan berat kira-kira 12 x 2^(M-5) km. Korban tsunami hanya dihitung dari kota terdekat, karena model radial tidak bisa membedakan teluk dan garis pantai, jadi angka tsunami model bisa jauh dari angka nyata.",
    contoh: "Lihat skenario Aceh 2004 dan Tohoku 2011 untuk contoh nyata gempa besar di laut yang memicu tsunami."
  },
  gunung: {
    title: "Gunung Meletus",
    apa: "Letusan gunung adalah keluarnya magma, gas, dan abu dari dalam Bumi ke permukaan. Skala letusan diukur dengan VEI (Volcanic Explosivity Index) dari 0 sampai 8. Tiap naik 1 VEI, material yang dikeluarkan naik sekitar 10 kali lipat.",
    kenapa: "Magma menumpuk di dapur magma di bawah gunung. Saat tekanan gas di dalamnya melebihi kekuatan batuan penutup, gunung meletus. Gunung di Indonesia sebagian besar terbentuk dari subduksi, yaitu lempeng samudra yang menunjam ke bawah lempeng benua dan meleleh.",
    rumus: "Model di simulasi ini disederhanakan dan mengasumsikan tidak ada evakuasi, jadi angkanya adalah skenario terburuk. Radius abu dan korban memakai skala VEI: VEI 5 memengaruhi ratusan kilometer, VEI 6 lebih dari seribu kilometer, VEI 7 berdampak global. Pendinginan suhu memakai acuan Krakatau 1883 (VEI 6, suhu global turun sekitar 1,2 derajat C) dan Tambora 1815 (VEI 7, tahun tanpa musim panas).",
    contoh: "Lihat skenario Krakatau 1883 dan Tambora 1815 untuk contoh nyata letusan yang mengubah iklim dunia."
  },
  meteor: {
    title: "Meteor Jatuh",
    apa: "Meteor adalah batuan luar angkasa yang masuk atmosfer Bumi. Yang kecil terbakar habis jadi bintang jatuh. Yang besar (puluhan meter ke atas) bisa mencapai tanah dan meledak dengan energi setara banyak bom atom.",
    kenapa: "Bumi terus bergerak mengelilingi Matahari dengan kecepatan sekitar 30 km per detik, dan di jalurnya ada jutaan batuan sisa pembentukan tata surya. Tabrakan tidak bisa dihindari, hanya soal waktu dan ukuran. Atmosfer melindungi kita dari yang kecil, tapi tidak dari yang besar.",
    rumus: "Model di simulasi ini memakai pendekatan Earth Impact Effects Program (Collins dan kawan-kawan) dan mengasumsikan tidak ada evakuasi, jadi angkanya adalah skenario terburuk. Energi kinetik = 0,5 x massa x kecepatan kuadrat, massa dari diameter dan densitas batuan (3.000 kg per meter kubik). Diameter kawah, radius fireball, dan gelombang kejut dihitung dari energi itu. Skenario bom atom memakai daya ledak kiloton langsung.",
    contoh: "Lihat skenario Chicxulub (kepunahan dinosaurus), Chelyabinsk 2013, Hiroshima, dan Nagasaki."
  },
  bomb: {
    title: "Bom Atom",
    apa: "Bom atom adalah senjata yang melepaskan energi lewat pembelahan inti atom (fisi). Satu bom berdaya ledak belasan kiloton setara ribuan ton TNT, dan ledakannya menghasilkan bola api, gelombang kejut, panas ekstrem, dan radiasi.",
    kenapa: "Bom atom bekerja karena inti atom uranium atau plutonium dibelah berantai dalam sepersekian detik. Energi yang dilepas jutaan kali lebih besar dari bahan peledak biasa per kilogramnya. Bom pertama dipakai dalam perang di Hiroshima dan Nagasaki pada Agustus 1945, dan sejak itu tidak pernah lagi dipakai dalam perang.",
    rumus: "Model di simulasi ini disederhanakan dan mengasumsikan tidak ada evakuasi, jadi angkanya adalah skenario terburuk. Radius bola api, gelombang kejut, dan korban memakai skala daya ledak kiloton (acuan Glasstone dan Dolan, The Effects of Nuclear Weapons). Korban dihitung dari penduduk dalam radius gelombang kejut, jadi angka model bisa jauh dari angka nyata.",
    contoh: "Lihat skenario Hiroshima 1945 (15 kiloton, sekitar 140.000 korban) dan Nagasaki 1945 (21 kiloton, sekitar 74.000 korban)."
  }
};
