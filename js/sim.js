/* Mesin Simulasi Dunia.
   Semua rumus disederhanakan dan hasilnya dilabeli estimasi kasar, bukan
   prediksi. Sumber rumus ada di BLUEPRINT.md dan di panel penjelasan. */

const Sim = (() => {
  const KT_J = 4.184e12; // 1 kiloton TNT dalam joule
  let clockH = 0;
  let running = false;
  let speed = 4; // jam simulasi per detik nyata pada 1x dikali speed
  let timer = null;
  let events = [];
  let listeners = [];
  let tempDelta = 0;
  let totalCasualties = 0;
  let eventSeq = 0;

  function emit(type, payload) {
    listeners.forEach(fn => { try { fn(type, payload); } catch (e) { /* abaikan */ } });
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function citiesWithin(lat, lng, rKm) {
    return CITIES
      .map(c => ({ ...c, dist: haversineKm(lat, lng, c.lat, c.lng) }))
      .filter(c => c.dist <= rKm)
      .sort((a, b) => a.dist - b.dist);
  }

  function fmt(n) {
    if (n >= 1e9) return (n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " miliar";
    if (n >= 1e6) return (n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " juta";
    if (n >= 1000) return Math.round(n).toLocaleString("id-ID");
    return String(Math.round(n));
  }

  function fmtInt(n) { return Math.round(n).toLocaleString("id-ID"); }

  /* ---------- GEMPA ---------- */

  function computeGempa(p, lat, lng) {
    const M = p.mag;
    const energyJ = Math.pow(10, 1.5 * M + 4.8);
    const damageR = 12 * Math.pow(2, M - 5); // km, radius kerusakan berat
    const feltR = damageR * 10;
    const depthF = p.depth <= 70 ? 1 : (p.depth <= 300 ? 0.4 : 0.1);
    const seaF = p.sea ? 0.5 : 1;
    const inDamage = citiesWithin(lat, lng, damageR);
    const popDamage = inDamage.reduce((s, c) => s + c.pop, 0);
    const factor = Math.min(0.05, 0.001 * Math.pow(2, M - 5));
    let casualties = Math.round(popDamage * factor * depthF * seaF);
    let tsunami = null;
    if (p.sea && p.depth <= 70 && M >= 7) {
      const height = 1.5 * Math.pow(2, M - 6.5); // meter, rata-rata
      const reachR = 150 * height; // km jangkauan pantai terdampak
      const coastal = citiesWithin(lat, lng, reachR);
      // Model tsunami sangat kasar: hanya kota terdekat yang dihitung,
      // karena model radial tidak bisa membedakan teluk dan garis pantai.
      const nearest = coastal[0];
      const tsuCas = nearest ? Math.round(nearest.pop * 0.05 * (height / 10)) : 0;
      casualties += tsuCas;
      tsunami = { height: Math.round(height * 10) / 10, reachR: Math.round(reachR), casualties: tsuCas, cities: coastal.slice(0, 5) };
    }
    return {
      energyJ, energyKt: energyJ / KT_J, damageR: Math.round(damageR), feltR: Math.round(feltR),
      popDamage, casualties, tsunami, inDamage: inDamage.slice(0, 5)
    };
  }

  /* ---------- GUNUNG ---------- */

  function computeGunung(p, lat, lng) {
    const vei = p.vei;
    const ashR = [0, 0, 10, 30, 100, 300, 800, 2000][vei]; // km, abu tipis
    const dangerR = [0, 0, 5, 10, 20, 35, 60, 100][vei]; // km, zona bahaya
    const tempDrop = [0, 0, 0, 0.05, 0.1, 0.2, 0.8, 1.5][vei]; // derajat C
    const inDanger = citiesWithin(lat, lng, dangerR);
    const inAsh = citiesWithin(lat, lng, ashR);
    const popDanger = inDanger.reduce((s, c) => s + c.pop, 0);
    const popAsh = inAsh.reduce((s, c) => s + c.pop, 0);
    // Zona bahaya dihitung sekali saja, sisanya hanya kena abu.
    const casualties = Math.round(popDanger * 0.005 + Math.max(0, popAsh - popDanger) * 0.0002);
    return { ashR, dangerR, tempDrop, popDanger, popAsh, casualties, inDanger: inDanger.slice(0, 5), inAsh: inAsh.slice(0, 5) };
  }

  /* ---------- METEOR / BOM ---------- */

  function computeMeteor(p, lat, lng) {
    if (p.bomb) {
      const Y = p.bomb; // kiloton
      return bombEffects(Y, lat, lng);
    }
    const d = p.dia; // meter
    const v = p.vel * 1000; // m per detik
    const rho = 3000;
    const mass = rho * (4 / 3) * Math.PI * Math.pow(d / 2, 3);
    const energyJ = 0.5 * mass * v * v;
    const Ykt = energyJ / KT_J;
    const airburst = d < 50;
    let craterD = 0;
    if (!airburst) {
      const theta = p.ang * Math.PI / 180;
      const dt = 1.161 * Math.pow(rho / 2500, 1 / 3) * Math.pow(d, 0.78) *
        Math.pow(v, 0.44) * Math.pow(9.81, -0.22) * Math.pow(Math.sin(theta), 1 / 3);
      craterD = 1.25 * dt / 1000; // km
    }
    const fireballR = 90 * Math.pow(Ykt, 0.4) / 1000; // km
    const blast20 = 0.55 * Math.pow(Ykt, 1 / 3); // km, tekanan 20 psi
    const blast5 = 1.2 * Math.pow(Ykt, 1 / 3); // km, tekanan 5 psi
    const seismicM = (Math.log10(energyJ) - 4.8) / 1.5;
    const inBlast = citiesWithin(lat, lng, blast5);
    const inFire = citiesWithin(lat, lng, Math.max(fireballR, 1));
    const popBlast = inBlast.reduce((s, c) => s + c.pop, 0);
    const popFire = inFire.reduce((s, c) => s + c.pop, 0);
    // Zona bola api dihitung sekali saja, sisanya hanya kena gelombang kejut.
    const casualties = airburst
      ? Math.round(popBlast * 0.001)
      : Math.round(popFire * 0.9 + Math.max(0, popBlast - popFire) * 0.3);
    return {
      energyJ, energyMt: energyJ / (KT_J * 1000), airburst, craterD: Math.round(craterD * 10) / 10,
      fireballR: Math.round(fireballR * 100) / 100, blast20: Math.round(blast20 * 10) / 10,
      blast5: Math.round(blast5 * 10) / 10, seismicM: Math.round(seismicM * 10) / 10,
      casualties, inBlast: inBlast.slice(0, 5), inFire: inFire.slice(0, 5)
    };
  }

  function bombEffects(Y, lat, lng) {
    const fireballR = 90 * Math.pow(Y, 0.4) / 1000;
    const blast20 = 0.55 * Math.pow(Y, 1 / 3);
    const blast5 = 1.2 * Math.pow(Y, 1 / 3);
    const inBlast = citiesWithin(lat, lng, blast5);
    const popBlast = inBlast.reduce((s, c) => s + c.pop, 0);
    const casualties = Math.round(popBlast * 0.12);
    return {
      energyJ: Y * KT_J, energyMt: Y / 1000, airburst: true, craterD: 0,
      fireballR: Math.round(fireballR * 100) / 100, blast20: Math.round(blast20 * 10) / 10,
      blast5: Math.round(blast5 * 10) / 10, seismicM: 0,
      casualties, inBlast: inBlast.slice(0, 5), inFire: [], bomb: true, yieldKt: Y
    };
  }

  /* ---------- FASE ---------- */

  function buildPhases(ev) {
    const c = ev.computed;
    const name = ev.title;
    if (ev.module === "gempa") {
      const ph = [
        { at: 0, title: "Guncangan utama", text: "Gempa M" + ev.params.mag.toFixed(1) + " mengguncang " + name + ". Energi yang dilepas setara " + fmt(c.energyKt) + " kiloton TNT. Bangunan dalam radius " + fmtInt(c.damageR) + " km mengalami kerusakan berat, guncangan terasa sampai " + fmtInt(c.feltR) + " km.", news: "Gempa M" + ev.params.mag.toFixed(1) + " guncang " + name, draw: [{ kind: "circle", radiusKm: c.damageR, color: "#b45309", label: "Kerusakan berat" }, { kind: "circle", radiusKm: c.feltR, color: "#d97706", label: "Terasa" }] },
        { at: 0.5, title: "Gempa susulan", text: "Gempa susulan bermagnitudo lebih kecil terus terjadi selama berjam-jam. Bangunan yang sudah retak makin rapuh, warga diminta tetap di luar rumah.", news: "Gempa susulan terus terjadi di " + name, draw: [] }
      ];
      if (c.tsunami) {
        ph.push({ at: 1, title: "Tsunami tiba di pantai", text: "Gelombang tsunami setinggi sekitar " + c.tsunami.height + " m mencapai pantai. Air merangsek ke darat dan menyapu permukiman di pesisir. Estimasi korban tsunami dalam model ini: " + fmtInt(c.tsunami.casualties) + " jiwa.", news: "Tsunami " + c.tsunami.height + " m hantam pantai dekat " + name, draw: [{ kind: "circle", radiusKm: Math.min(c.tsunami.reachR, 500), color: "#0e7490", label: "Zona tsunami" }] });
      }
      ph.push(
        { at: 6, title: "Dampak awal", text: "Estimasi korban dalam model ini: " + fmtInt(c.casualties) + " jiwa. Listrik padam, jalan putus, rumah sakit kewalahan. Kota besar terdekat yang terdampak: " + (c.inDamage.length ? c.inDamage.map(x => x.name).join(", ") : "tidak ada kota besar dalam radius kerusakan.") , news: "Korban gempa " + name + " diperkirakan " + fmtInt(c.casualties) + " jiwa (estimasi model)", draw: [] },
        { at: 24, title: "Hari pertama pasca gempa", text: "Tim penyelamat bekerja di reruntuhan. Bantuan mulai berdatangan, tapi akses ke daerah terpencil masih sulit.", news: "Hari pertama pasca gempa " + name + ": pencarian korban terus berjalan", draw: [] },
        { at: 72, title: "Pemulihan dimulai", text: "Tiga hari setelah gempa, fokus bergeser ke hunian sementara, air bersih, dan pemulihan ekonomi. Rekonstruksi bisa memakan waktu bertahun-tahun.", news: "Pemulihan pasca gempa " + name + " dimulai", draw: [] }
      );
      return ph;
    }
    if (ev.module === "gunung") {
      const ph = [
        { at: 0, title: "Letusan", text: "Gunung meletus dengan VEI " + ev.params.vei + ". Kolom abu menjulang belasan kilometer ke langit, batu dan gas panas meluncur ke lereng.", news: "Gunung di " + name + " meletus (VEI " + ev.params.vei + ")", draw: [{ kind: "circle", radiusKm: c.dangerR, color: "#991b1b", label: "Zona bahaya" }, { kind: "circle", radiusKm: Math.min(c.ashR, 800), color: "#b45309", label: "Abu vulkanik" }] },
        { at: 2, title: "Abu menutupi langit", text: "Abu vulkanik menutupi area seluas radius sekitar " + fmtInt(c.ashR) + " km. Langit gelap di siang hari, penerbangan dibatalkan, pernapasan terganggu.", news: "Abu vulkanik selimuti langit di sekitar " + name, draw: [] }
      ];
      if (ev.params.vei >= 4) {
        ph.push({ at: 24, title: "Lahar dan aliran piroklastik", text: "Hujan bercampur abu membentuk lahar dingin yang mengalir di sungai. Aliran piroklastik (awan panas) menyapu lereng dengan kecepatan ratusan kilometer per jam.", news: "Lahar dingin mengancam permukiman di lereng " + name, draw: [] });
      }
      if (c.tempDrop > 0) {
        ph.push(
          { at: 168, title: "Dampak iklim mulai terasa", text: "Belerang dari letusan membentuk aerosol di stratosfer yang memantulkan sinar Matahari. Suhu global dalam model ini turun " + c.tempDrop + " derajat C.", news: "Suhu global turun " + c.tempDrop + " derajat C pasca letusan", draw: [] },
          { at: 720, title: "Sebulan setelah letusan", text: "Langit senja memerah di seluruh dunia. Panen terganggu di banyak wilayah karena suhu yang lebih dingin dan sinar Matahari yang berkurang.", news: "Sebulan pasca letusan: langit merah di seluruh dunia", draw: [] }
        );
      }
      ph.push({ at: 6, title: "Dampak awal", text: "Estimasi korban dalam model ini: " + fmtInt(c.casualties) + " jiwa. Kota besar dalam zona bahaya: " + (c.inDanger.length ? c.inDanger.map(x => x.name).join(", ") : "tidak ada kota besar.") , news: "Korban letusan " + name + " diperkirakan " + fmtInt(c.casualties) + " jiwa (estimasi model)", draw: [] });
      return ph.sort((a, b) => a.at - b.at);
    }
    // meteor dan bom
    const isBomb = !!c.bomb;
    const ph = [
      { at: 0, title: isBomb ? "Ledakan" : "Masuk atmosfer", text: isBomb ? "Bom atom meledak di ketinggian sekitar 600 m. Bola api terbentuk dalam sepersekian detik, suhu di pusat ledakan mencapai jutaan derajat." : "Meteor memasuki atmosfer dengan kecepatan " + ev.params.vel + " km per detik. Gesekan dengan udara membuatnya membara dan terlihat seperti bola api raksasa.", news: isBomb ? "Ledakan nuklir di " + name : "Meteor terlihat melintas di langit " + name, draw: [{ kind: "circle", radiusKm: Math.max(c.fireballR, 1), color: "#991b1b", label: "Bola api" }] },
      { at: 0.1, title: isBomb ? "Gelombang kejut dan panas" : (c.airburst ? "Meledak di udara" : "Hantaman"), text: isBomb ? "Gelombang kejut meratakan bangunan dalam radius " + c.blast5 + " km. Panasnya membakar apa pun yang mudah terbakar. Radiasi mulai menyebar." : (c.airburst ? "Meteor meledak di udara sebelum mencapai tanah. Gelombang kejutnya menghancurkan jendela dan atap dalam radius " + c.blast5 + " km." : "Meteor menghantam tanah dan membentuk kawah selebar " + c.craterD + " km. Energi yang dilepas setara " + fmt(c.energyMt) + " megaton TNT, dan gempa setara M" + c.seismicM + " tercatat di seismometer."), news: isBomb ? "Gelombang kejut ratakan " + name : (c.airburst ? "Meteor meledak di udara atas " + name : "Kawah " + c.craterD + " km terbentuk di " + name), draw: [{ kind: "circle", radiusKm: Math.max(c.blast5, 2), color: "#b45309", label: "Gelombang kejut" }] }
    ];
    if (!isBomb && c.craterD > 0) {
      ph.push({ at: 1, title: "Kebakaran", text: "Material panas yang terlempar memicu kebakaran hutan dan permukiman di sekitar kawah. Asap membumbung tinggi.", news: "Kebakaran meluas di sekitar kawah " + name, draw: [] });
    }
    if (isBomb) {
      ph.push({ at: 6, title: "Radiasi dan hujan hitam", text: "Debu radioaktif jatuh bersama hujan hitam. Korban radiasi terus bertambah selama berminggu-minggu setelah ledakan. Estimasi korban dalam model ini: " + fmtInt(c.casualties) + " jiwa.", news: "Hujan hitam turun di " + name, draw: [] });
    } else {
      ph.push({ at: 6, title: "Dampak awal", text: "Estimasi korban dalam model ini: " + fmtInt(c.casualties) + " jiwa. Kota besar dalam radius gelombang kejut: " + (c.inBlast.length ? c.inBlast.map(x => x.name).join(", ") : "tidak ada kota besar."), news: "Korban jatuhnya meteor di " + name + " diperkirakan " + fmtInt(c.casualties) + " jiwa (estimasi model)", draw: [] });
    }
    if (!isBomb && c.energyMt > 1000) {
      ph.push({ at: 24, title: "Debu menutupi langit", text: "Debu dan belerang yang terlempar ke stratosfer mulai menutupi langit. Sinar Matahari berkurang, suhu global jatuh, dan musim tanam terganggu selama bertahun-tahun.", news: "Langit menggelap di seluruh dunia pasca hantaman meteor", draw: [] });
    }
    return ph.sort((a, b) => a.at - b.at);
  }

  /* ---------- API ---------- */

  function startEvent(module, lat, lng, params, scenario) {
    const id = ++eventSeq;
    const title = nearestPlace(lat, lng);
    let computed;
    if (module === "gempa") computed = computeGempa(params, lat, lng);
    else if (module === "gunung") computed = computeGunung(params, lat, lng);
    else computed = computeMeteor(params, lat, lng);
    const ev = { id, module, lat, lng, params, computed, title, scenario: scenario || null, startHour: clockH, phases: [], fired: 0 };
    ev.phases = buildPhases(ev);
    events.push(ev);
    totalCasualties += computed.casualties;
    if (module === "gunung") tempDelta -= computed.tempDrop;
    emit("start", { event: ev });
    emit("explain", { event: ev });
    if (!running) play();
    return ev;
  }

  function nearestPlace(lat, lng) {
    let best = null, bestD = Infinity;
    CITIES.forEach(c => {
      const d = haversineKm(lat, lng, c.lat, c.lng);
      if (d < bestD) { bestD = d; best = c; }
    });
    if (best && bestD < 300) return "dekat " + best.name + " (" + Math.round(bestD) + " km)";
    return lat.toFixed(2) + ", " + lng.toFixed(2);
  }

  function tick() {
    clockH += speed;
    emit("tick", { clockH, tempDelta, totalCasualties });
    events.forEach(ev => {
      while (ev.fired < ev.phases.length && clockH >= ev.startHour + ev.phases[ev.fired].at) {
        const ph = ev.phases[ev.fired];
        ev.fired++;
        emit("phase", { event: ev, phase: ph });
        if (ph.news) emit("news", { text: ph.news, clockH });
        (ph.draw || []).forEach(d => emit("draw", { event: ev, draw: d }));
      }
    });
  }

  function play() {
    if (running) return;
    running = true;
    timer = setInterval(tick, 1000);
    emit("running", { running: true });
  }

  function pause() {
    running = false;
    if (timer) clearInterval(timer);
    timer = null;
    emit("running", { running: false });
  }

  function setSpeed(s) { speed = s; }

  function reset() {
    pause();
    clockH = 0;
    events = [];
    tempDelta = 0;
    totalCasualties = 0;
    emit("reset", {});
    emit("tick", { clockH, tempDelta, totalCasualties });
  }

  function getState() {
    return { clockH, running, speed, tempDelta, totalCasualties, events };
  }

  return { subscribe: fn => listeners.push(fn), startEvent, play, pause, setSpeed, reset, getState, fmt, fmtInt };
})();
