/* Simulasi Dunia: peta Leaflet dan wiring UI. */

(function () {
  "use strict";

  var map = L.map("map").setView([-2.5, 118], 5);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "Peta: &copy; OpenStreetMap"
  }).addTo(map);

  var eventLayers = L.layerGroup().addTo(map);
  var selected = null; // { lat, lng }
  var selectedMarker = null;
  var currentModule = "gempa";
  var currentEvent = null;

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- lokasi ---------- */

  function setLocation(lat, lng, label) {
    selected = { lat: lat, lng: lng };
    if (selectedMarker) map.removeLayer(selectedMarker);
    selectedMarker = L.marker([lat, lng]).addTo(map);
    $("locText").textContent = label || (lat.toFixed(2) + ", " + lng.toFixed(2));
    $("mapHint").textContent = "Lokasi dipilih: " + $("locText").textContent;
  }

  map.on("click", function (e) {
    setLocation(e.latlng.lat, e.latlng.lng);
  });

  $("btnIndonesia").addEventListener("click", function () { map.flyTo([-2.5, 118], 5); });
  $("btnDunia").addEventListener("click", function () { map.flyTo([20, 0], 2); });

  /* ---------- tab modul ---------- */

  function setModule(m) {
    currentModule = m;
    document.querySelectorAll(".tab").forEach(function (t) {
      var on = t.getAttribute("data-module") === m;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
      $("params-" + t.getAttribute("data-module")).classList.toggle("hidden", !on);
    });
  }

  document.querySelectorAll(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      setModule(tab.getAttribute("data-module"));
    });
  });

  /* ---------- slider ---------- */

  function bindRange(id, outId, fmtFn) {
    var el = $(id), out = $(outId);
    function upd() { out.textContent = fmtFn(parseFloat(el.value)); }
    el.addEventListener("input", upd);
    upd();
  }
  bindRange("gempaMag", "gempaMagOut", function (v) { return v.toFixed(1).replace(".", ","); });
  bindRange("gempaDepth", "gempaDepthOut", function (v) { return String(Math.round(v)); });
  bindRange("gunungVei", "gunungVeiOut", function (v) { return String(Math.round(v)); });
  bindRange("meteorDia", "meteorDiaOut", function (v) { return Math.round(v).toLocaleString("id-ID"); });
  bindRange("meteorVel", "meteorVelOut", function (v) { return String(Math.round(v)); });
  bindRange("meteorAng", "meteorAngOut", function (v) { return String(Math.round(v)); });

  function syncSliders(module, params) {
    function setRange(id, v) { var el = $(id); el.value = v; el.dispatchEvent(new Event("input")); }
    if (module === "gempa") {
      setRange("gempaMag", params.mag);
      setRange("gempaDepth", params.depth);
      $("gempaSea").checked = !!params.sea;
    } else if (module === "gunung") {
      setRange("gunungVei", params.vei);
    } else if (module === "meteor" && !params.bomb) {
      setRange("meteorDia", params.dia);
      setRange("meteorVel", params.vel);
      setRange("meteorAng", params.ang);
    }
  }

  /* ---------- parameter ---------- */

  function readParams() {
    if (currentModule === "gempa") {
      return { mag: parseFloat($("gempaMag").value), depth: parseFloat($("gempaDepth").value), sea: $("gempaSea").checked };
    }
    if (currentModule === "gunung") {
      return { vei: parseInt($("gunungVei").value, 10) };
    }
    return { dia: parseFloat($("meteorDia").value), vel: parseFloat($("meteorVel").value), ang: parseFloat($("meteorAng").value) };
  }

  function runAt(lat, lng, module, params, scenario) {
    map.flyTo([lat, lng], Math.max(map.getZoom(), 5));
    var ev = Sim.startEvent(module, lat, lng, params, scenario);
    currentEvent = ev;
    $("btnPlay").disabled = false;
    $("btnPause").disabled = false;
    return ev;
  }

  $("btnRun").addEventListener("click", function () {
    if (!selected) {
      $("mapHint").textContent = "Pilih dulu lokasinya dengan klik di peta.";
      return;
    }
    runAt(selected.lat, selected.lng, currentModule, readParams(), null);
  });

  /* ---------- kejadian acak ---------- */

  $("btnRandom").addEventListener("click", function () {
    var modules = ["gempa", "gunung", "meteor"];
    var module = modules[Math.floor(Math.random() * modules.length)];
    var lat, lng;
    if (Math.random() < 0.5) {
      lat = -11 + Math.random() * 17; // Indonesia
      lng = 95 + Math.random() * 46;
    } else {
      lat = -60 + Math.random() * 135; // dunia
      lng = -180 + Math.random() * 360;
    }
    var params;
    if (module === "gempa") params = { mag: 5 + Math.random() * 4, depth: 10 + Math.random() * 100, sea: Math.random() < 0.6 };
    else if (module === "gunung") params = { vei: 2 + Math.floor(Math.random() * 5) };
    else params = { dia: 20 + Math.random() * 480, vel: 15 + Math.random() * 30, ang: 20 + Math.random() * 60 };
    setModule(module);
    syncSliders(module, params);
    setLocation(lat, lng);
    runAt(lat, lng, module, params, null);
  });

  /* ---------- waktu dan reset ---------- */

  $("btnPlay").addEventListener("click", function () { Sim.play(); });
  $("btnPause").addEventListener("click", function () { Sim.pause(); });
  $("speedSel").addEventListener("change", function () { Sim.setSpeed(parseInt(this.value, 10)); });

  $("btnReset").addEventListener("click", function () {
    Sim.reset();
    eventLayers.clearLayers();
    map.flyTo([-2.5, 118], 5);
    setModule("gempa");
    if (selectedMarker) { map.removeLayer(selectedMarker); selectedMarker = null; }
    selected = null;
    currentEvent = null;
    $("locText").textContent = "belum dipilih (klik peta)";
    $("mapHint").textContent = "Klik di peta untuk memilih lokasi kejadian";
    $("btnPlay").disabled = true;
    $("btnPause").disabled = true;
    $("newsList").innerHTML = '<li class="news-empty">Belum ada kejadian. Jalankan simulasi atau pilih skenario sejarah.</li>';
    $("explainBody").innerHTML = "<p>Pilih kejadian, atur parameternya, lalu jalankan. Panel ini akan menjelaskan apa itu kejadiannya, kenapa bisa terjadi, apa yang terjadi langkah demi langkah, dan contoh nyatanya.</p>";
  });

  /* ---------- skenario sejarah ---------- */

  var list = $("scenarioList");
  SCENARIOS.forEach(function (sc) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "scenario";
    b.innerHTML = "<strong></strong><span></span>";
    b.querySelector("strong").textContent = sc.name;
    b.querySelector("span").textContent = sc.sub;
    b.addEventListener("click", function () {
      Sim.reset();
      eventLayers.clearLayers();
      if (selectedMarker) { map.removeLayer(selectedMarker); selectedMarker = null; }
      $("newsList").innerHTML = "";
      setModule(sc.module);
      syncSliders(sc.module, sc.params);
      setLocation(sc.lat, sc.lng, sc.name);
      runAt(sc.lat, sc.lng, sc.module, sc.params, sc);
    });
    list.appendChild(b);
  });

  /* ---------- jam ---------- */

  function clockText(h) {
    var day = Math.floor(h / 24);
    var hh = Math.floor(h % 24);
    var mm = Math.floor((h % 1) * 60);
    return "Hari " + day + ", " + String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
  }

  /* ---------- panel penjelasan ---------- */

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function statsHtml(ev) {
    var c = ev.computed;
    var rows = [];
    function row(k, v) { rows.push('<div class="stat"><span>' + k + '</span><b>' + v + '</b></div>'); }
    if (ev.module === "gempa") {
      row("Magnitudo", "M" + ev.params.mag.toFixed(1));
      row("Energi", Sim.fmt(c.energyKt) + " kiloton TNT");
      row("Radius kerusakan berat", Sim.fmtInt(c.damageR) + " km");
      row("Radius terasa", Sim.fmtInt(c.feltR) + " km");
      row("Penduduk dalam radius rusak", Sim.fmtInt(c.popDamage) + " jiwa");
      if (c.tsunami) row("Tsunami", "sekitar " + c.tsunami.height + " m, korban " + Sim.fmtInt(c.tsunami.casualties) + " jiwa");
      row("Estimasi korban", Sim.fmtInt(c.casualties) + " jiwa");
    } else if (ev.module === "gunung") {
      row("VEI", String(ev.params.vei));
      row("Radius abu", Sim.fmtInt(c.ashR) + " km");
      row("Zona bahaya", Sim.fmtInt(c.dangerR) + " km");
      row("Suhu global", c.tempDrop > 0 ? "turun " + c.tempDrop + " derajat C" : "tidak berubah");
      row("Estimasi korban", Sim.fmtInt(c.casualties) + " jiwa");
    } else {
      if (c.bomb) row("Daya ledak", Sim.fmtInt(c.yieldKt) + " kiloton TNT");
      else row("Energi", Sim.fmt(c.energyMt) + " megaton TNT");
      if (c.craterD > 0) row("Diameter kawah", c.craterD + " km");
      row("Radius bola api", c.fireballR + " km");
      row("Radius gelombang kejut", c.blast5 + " km");
      if (c.seismicM > 0) row("Gempa setara", "M" + c.seismicM);
      row("Estimasi korban", Sim.fmtInt(c.casualties) + " jiwa");
    }
    return rows.join("") + '<p class="est">Semua angka di atas adalah estimasi model yang disederhanakan, bukan prediksi beneran.</p>';
  }

  function renderExplain(ev) {
    var info = (ev.computed && ev.computed.bomb) ? EXPLAIN.bomb : EXPLAIN[ev.module];
    var html = "";
    html += "<h3>" + esc(info.title) + " " + esc(ev.title) + "</h3>";
    if (ev.scenario) {
      html += "<p><strong>Skenario sejarah: " + esc(ev.scenario.name) + ".</strong> " + esc(ev.scenario.real) + "</p>";
      html += '<p class="src">' + esc(ev.scenario.source) + "</p>";
    }
    html += "<h3>Apa itu</h3><p>" + esc(info.apa) + "</p>";
    html += "<h3>Kenapa terjadi</h3><p>" + esc(info.kenapa) + "</p>";
    html += "<h3>Yang terjadi</h3><ul>";
    ev.phases.forEach(function (ph, i) {
      var done = i < ev.fired;
      html += "<li" + (done ? "" : ' style="opacity:0.55"') + ">" + (done ? "&#10003; " : "") + "<strong>" + esc(ph.title) + ".</strong> " + esc(ph.text) + "</li>";
    });
    html += "</ul>";
    html += "<h3>Dampak (model)</h3>" + statsHtml(ev);
    html += "<h3>Rumus yang dipakai</h3><p>" + esc(info.rumus) + "</p>";
    html += "<h3>Contoh nyata</h3><p>" + esc(info.contoh) + "</p>";
    $("explainBody").innerHTML = html;
  }

  /* ---------- langganan mesin ---------- */

  Sim.subscribe(function (type, payload) {
    if (type === "tick") {
      $("simClock").textContent = clockText(payload.clockH);
      var s = Sim.getState();
      $("simStatus").textContent = s.events.length === 0
        ? "Siap. Klik peta untuk memilih lokasi."
        : s.events.length + " kejadian berjalan. Estimasi korban total: " + Sim.fmtInt(s.totalCasualties) + " jiwa." +
          (s.tempDelta !== 0 ? " Suhu global: " + (s.tempDelta > 0 ? "+" : "") + s.tempDelta + " derajat C." : "");
    }
    if (type === "start") {
      var ev = payload.event;
      var marker = L.circleMarker([ev.lat, ev.lng], { radius: 7, color: "#b45309", weight: 2, fillColor: "#d97706", fillOpacity: 0.9 })
        .bindTooltip(ev.module === "gempa" ? "Episentrum gempa" : (ev.module === "gunung" ? "Gunung meletus" : ((ev.computed && ev.computed.bomb) ? "Bom atom" : "Titik jatuh")))
        .addTo(eventLayers);
      marker.openTooltip();
    }
    if (type === "draw") {
      var d = payload.draw;
      var ev2 = payload.event;
      L.circle([ev2.lat, ev2.lng], {
        radius: d.radiusKm * 1000,
        color: d.color,
        weight: 2,
        fillColor: d.color,
        fillOpacity: 0.07
      }).bindTooltip(d.label).addTo(eventLayers);
    }
    if (type === "phase") {
      currentEvent = payload.event;
      renderExplain(payload.event);
    }
    if (type === "explain") {
      currentEvent = payload.event;
      renderExplain(payload.event);
    }
    if (type === "news") {
      var empty = document.querySelector("#newsList .news-empty");
      if (empty) empty.remove();
      var li = document.createElement("li");
      var time = document.createElement("span");
      time.className = "newstime";
      time.textContent = clockText(payload.clockH);
      li.appendChild(time);
      li.appendChild(document.createTextNode(payload.text));
      var ul = $("newsList");
      ul.insertBefore(li, ul.firstChild);
      while (ul.children.length > 12) ul.removeChild(ul.lastChild);
    }
    if (type === "reset") {
      $("simClock").textContent = "Hari 0, 00:00";
      $("simStatus").textContent = "Siap. Klik peta untuk memilih lokasi.";
    }
  });
})();
