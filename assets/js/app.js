(function () {
  "use strict";
  var KB = window.KB;
  var state = {
    role: localStorage.getItem("spd-role") || "montir",
    selected: {},        // code -> user certainty
    exampleV01: false,
    photoName: "",
    lastResult: null,
    lastInput: null
  };
  var CERTAINTY = [
    { label: "Ragu", value: 0.4 },
    { label: "Cukup", value: 0.6 },
    { label: "Yakin", value: 0.8 }
  ];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fmt(n) { return n.toFixed(2).replace(".", ","); }
  function pct(n) { return (n * 100).toFixed(1).replace(".", ",") + "%"; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- navigasi ---------- */
  var PAGES = ["beranda", "masuk", "diagnosis", "hasil", "riwayat", "basis-pengetahuan", "pengguna"];
  function showPage(name) {
    if (PAGES.indexOf(name) === -1) name = "beranda";
    PAGES.forEach(function (p) {
      $("#page-" + p).classList.toggle("is-active", p === name);
    });
    $$(".main-nav a").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-nav") === name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (name === "riwayat") renderHistory();
  }
  function route() { showPage((location.hash || "#beranda").slice(1)); }
  window.addEventListener("hashchange", route);

  /* ---------- peran ---------- */
  function applyRole() {
    $("#rolePill").textContent = state.role === "admin" ? "Admin · Montir Senior" : "Montir Junior";
    $("#loginBtn").textContent = "Ganti Peran";
  }
  $$(".role-card").forEach(function (card) {
    card.addEventListener("click", function () {
      state.role = card.getAttribute("data-role");
      localStorage.setItem("spd-role", state.role);
      applyRole();
      location.hash = state.role === "admin" ? "#basis-pengetahuan" : "#diagnosis";
    });
  });


  /* ---------- bagian motor interaktif ---------- */
  var PARTS = {
    winding: {
      code: "V01 · K01 · ATURAN R1", title: "Kumparan Stator",
      desc: "Bekas terbakar pada kumparan adalah bukti visual V01. Bila disertai bau gosong (G01) dan badan motor panas berlebih (G05), aturan R1 aktif menuju K01 belitan stator terbakar atau hubung singkat.",
      meta: [["Bukti visual", "V01 bekas terbakar"], ["Gejala terkait", "G01 bau gosong · G05 panas berlebih"], ["Kerusakan", "K01 belitan stator terbakar"]],
      symptoms: { G01: 0.8, G05: 0.6 }
    },
    bearing: {
      code: "V03 · K02 · ATURAN R2", title: "Bearing & Poros",
      desc: "Kebocoran pelumas pada bearing adalah bukti visual V03. Getaran tidak normal (G02) dan bunyi kasar pada bearing (G03) mengaktifkan aturan R2 menuju K02 bearing aus atau rusak.",
      meta: [["Bukti visual", "V03 kebocoran pelumas"], ["Gejala terkait", "G02 bergetar · G03 bunyi kasar"], ["Kerusakan", "K02 bearing aus atau rusak"]],
      symptoms: { G02: 0.6, G03: 0.6 }
    },
    corrosion: {
      code: "V02 · K05 · ATURAN R5", title: "Badan Motor",
      desc: "Korosi pada badan motor adalah bukti visual V02 dan premis wajib aturan R5 menuju K05. Tanpa bukti V02, R5 berstatus belum dapat dievaluasi, bukan berarti tidak korosi.",
      meta: [["Bukti visual", "V02 korosi badan motor"], ["Premis wajib", "V02"], ["Kerusakan", "K05 korosi badan/komponen"]],
      symptoms: {}
    },
    terminal: {
      code: "K03 · ATURAN R3", title: "Kotak Terminal",
      desc: "Terminal dan suplai tiga fasa berkaitan dengan arus antar fasa tidak seimbang (G04) dan motor berdengung tidak berputar (G06), premis wajib aturan R3 menuju K03 hilang fasa atau ketidakseimbangan fasa.",
      meta: [["Gejala terkait", "G04 arus tidak seimbang · G06 berdengung"], ["Premis wajib", "G04 + G06"], ["Kerusakan", "K03 hilang fasa"]],
      symptoms: { G04: 0.6, G06: 0.6 }
    }
  };
  var SYMPTOM_PART = { G01: "winding", G05: "winding", G09: "winding", G10: "winding",
    G02: "bearing", G03: "bearing", G08: "bearing",
    G04: "terminal", G06: "terminal", G07: "terminal" };
  var FAULT_PART = { K01: "winding", K02: "bearing", K03: "terminal", K04: "winding", K05: "corrosion" };

  function openPart(key, btn) {
    var part = PARTS[key];
    if (!part) return;
    $("#partImg").src = window.PART_IMAGES[key];
    $("#partImg").alt = "Gambar dekat " + part.title.toLowerCase() + " motor listrik 3 fasa";
    $("#partCode").textContent = part.code;
    $("#partTitle").textContent = part.title;
    $("#partDesc").textContent = part.desc;
    $("#partMeta").innerHTML = part.meta.map(function (m) {
      return "<li><span>" + esc(m[0]) + "</span><span>" + esc(m[1]) + "</span></li>";
    }).join("");
    var hero = document.querySelector(".hero-motor");
    if (btn) {
      hero.style.setProperty("--ox", btn.style.left);
      hero.style.setProperty("--oy", btn.style.top);
    }
    $("#partOverlay").setAttribute("aria-hidden", "false");
    hero.classList.add("is-open");
    Object.keys(part.symptoms).forEach(function (c) {
      if (!(c in state.selected)) state.selected[c] = part.symptoms[c];
    });
    renderSymptoms();
    updatePremise();
    updateDiagnosisVisual(key);
  }
  $$(".hotspot").forEach(function (btn) {
    btn.addEventListener("click", function () { openPart(btn.getAttribute("data-part"), btn); });
  });
  $("#partClose").addEventListener("click", function () {
    document.querySelector(".hero-motor").classList.remove("is-open");
    $("#partOverlay").setAttribute("aria-hidden", "true");
  });

  function updateDiagnosisVisual(partKey) {
    var img = $("#diagnosisVisual");
    var cap = $("#diagnosisVisualCaption");
    if (!img) return;
    if (partKey && PARTS[partKey]) {
      img.src = window.PART_IMAGES[partKey];
      cap.innerHTML = "<strong>" + esc(PARTS[partKey].title) + "</strong> · " + esc(PARTS[partKey].code) +
        " — visual bagian yang berkaitan dengan gejala terpilih (ilustrasi).";
    } else {
      img.src = window.MOTOR_IMAGE;
      cap.textContent = "Pilih gejala, visual bagian yang berkaitan akan tampil di sini.";
    }
  }

  /* ---------- gejala ---------- */
  function renderSymptoms() {
    var html = "";
    KB.groups.forEach(function (group) {
      html += '<div class="symptom-group"><h4>' + esc(group.name) + "</h4>";
      group.codes.forEach(function (code) {
        var on = code in state.selected;
        html += '<div class="symptom-row' + (on ? " is-selected" : "") + '" data-code="' + code + '">' +
          '<span class="symptom-code">' + code + "</span>" +
          '<span class="symptom-name">' + esc(KB.evidence[code].name) + "</span>" +
          '<span class="certainty" role="group" aria-label="Keyakinan ' + code + '">';
        CERTAINTY.forEach(function (c) {
          var active = on && Math.abs(state.selected[code] - c.value) < 0.001;
          html += '<button type="button" data-code="' + code + '" data-value="' + c.value + '"' +
            (active ? ' class="is-on"' : "") + ">" + c.label + " · " + fmt(c.value) + "</button>";
        });
        html += "</span></div>";
      });
      html += "</div>";
    });
    $("#symptomGroups").innerHTML = html;
    $$(".certainty button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var code = btn.getAttribute("data-code");
        var value = Number(btn.getAttribute("data-value"));
        if (state.selected[code] === value) delete state.selected[code];
        else state.selected[code] = value;
        renderSymptoms();
        updatePremise();
        updateDiagnosisVisual(state.exampleV01 ? "winding" : SYMPTOM_PART[code]);
      });
    });
    var n = Object.keys(state.selected).length;
    $("#selectedCount").textContent = n + " gejala dipilih";
  }

  function currentInput() {
    var input = {};
    Object.keys(state.selected).forEach(function (c) { input[c] = state.selected[c]; });
    if (state.exampleV01) input.V01 = 0.85;
    return input;
  }

  function updatePremise() {
    var input = currentInput();
    var ready = KB.rules.filter(function (r) {
      return r.mandatory.every(function (c) { return c in input; });
    });
    var el = $("#premiseText");
    if (ready.length) {
      el.innerHTML = ready.map(function (r) {
        return '<span class="premise-ok">Premis ' + r.code + " terpenuhi</span> (" +
          r.mandatory.join(" + ") + " → " + r.fault + ")";
      }).join("<br>") + "<br>Sistem siap menjalankan Forward Chaining + CF.";
    } else {
      el.textContent = "Belum ada aturan yang premis wajibnya lengkap. R5 tanpa bukti V02 berstatus belum dapat dievaluasi, bukan berarti tidak korosi.";
    }
  }

  /* ---------- foto & contoh ---------- */
  $("#photoInput").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    state.photoName = file.name;
    var reader = new FileReader();
    reader.onload = function () {
      $("#photoImg").src = reader.result;
      $("#photoPreview").hidden = false;
    };
    reader.readAsDataURL(file);
  });
  $("#exampleV01").addEventListener("change", function (e) {
    state.exampleV01 = e.target.checked;
    updatePremise();
    updateDiagnosisVisual(state.exampleV01 ? "winding" : null);
  });
  $("#exampleBtn").addEventListener("click", function () {
    state.selected = { G01: 0.8, G05: 0.6 };
    state.exampleV01 = true;
    $("#exampleV01").checked = true;
    updateDiagnosisVisual("winding");
    renderSymptoms();
    updatePremise();
    process();
  });

  /* ---------- proses & hasil ---------- */
  function process() {
    var input = currentInput();
    var result = window.DiagnosisEngine.diagnose(KB, input);
    state.lastInput = input;
    state.lastResult = result;
    saveHistory(input, result);
    renderResult(input, result);
    location.hash = "#hasil";
    if ((location.hash || "").slice(1) === "hasil") showPage("hasil");
  }
  $("#processBtn").addEventListener("click", process);

  function ticks(cf) {
    var html = "";
    for (var i = 0; i < 24; i++) {
      var h = 10 + Math.round(24 * (i / 23));
      html += '<i class="' + (i / 24 <= cf ? "" : "off") + '" style="height:' + h + 'px"></i>';
    }
    return html;
  }

  function renderResult(input, result) {
    var body = $("#resultBody");
    var top = result.shown[0];
    if (!top) {
      $("#resultCode").textContent = "BELUM PASTI";
      $("#resultLede").textContent = "Belum ada kandidat kerusakan dengan CF akhir minimal 50%.";
      var missing = result.notEvaluable.map(function (n) {
        return n.rule + " (" + n.fault + ") menunggu " + n.missing.join(", ");
      }).join("; ");
      body.innerHTML =
        '<div class="empty-state"><h3>Perlu pemeriksaan lanjutan</h3>' +
        "<p>Premis wajib yang belum lengkap: " + esc(missing || "-") +
        ". Tambahkan gejala atau bukti visual, atau minta tinjauan montir senior sebelum menentukan tindakan.</p>" +
        '<a class="btn btn-orange" href="#diagnosis">Kembali ke Diagnosis <span class="btn-arrow">→</span></a></div>';
      return;
    }
    var fault = KB.faults[top.fault];
    $("#resultCode").textContent = top.fault;
    $("#resultLede").textContent = fault.name + " — aturan " + top.rule + " aktif, premis wajib " + top.mandatory.join(" + ") + " terpenuhi.";

    var html = '<div class="result-hero">' +
      '<div class="cf-card"><p class="micro">CERTAINTY FACTOR — ' + top.fault + " · ATURAN " + top.rule + "</p>" +
      '<p class="cf-value">' + pct(top.cf) + "</p>" +
      "<p>" + esc(fault.recommendation) + "</p>" +
      '<div class="cf-ticks" aria-hidden="true">' + ticks(top.cf) + "</div>" +
      '<p class="micro">AMBANG TAMPIL 50% · KEPUTUSAN AKHIR MONTIR SENIOR</p></div>' +
      '<div class="result-motor"><img src="' + window.PART_IMAGES[FAULT_PART[top.fault]] + '" alt="Gambar dekat bagian motor yang rusak: ' + esc(fault.name) + '">' +
      (input.V01 ? '<div class="detect-box"><span class="detect-label">V01 · TERBAKAR ' + Math.round(input.V01 * 100) + "%</span></div>" : "") +
      '<p class="sim-note">gambar dekat bagian rusak · ilustrasi</p></div></div>';

    html += '<div class="candidate-list">';
    result.shown.forEach(function (r) {
      html += '<article class="candidate"><span class="candidate-code">' + r.fault + " · " + r.rule + "</span>" +
        "<div><h3>" + esc(KB.faults[r.fault].name) + "</h3><p>" + esc(KB.faults[r.fault].recommendation) + "</p></div>" +
        '<span class="candidate-cf">' + pct(r.cf) + "</span></article>";
    });
    html += "</div>";

    html += '<div class="explain"><h3>Kenapa sistem menyimpulkan ini?</h3>' +
      "<p>Aturan <strong>" + top.rule + "</strong> aktif karena seluruh premis wajib (" +
      top.mandatory.join(" + ") + ") terpenuhi. Kontribusi tiap bukti:</p>";
    top.contributions.forEach(function (c) {
      html += '<div class="contrib-row"><span class="mono">' + c.code + (c.mandatory ? " ★" : "") + "</span>" +
        "<span>" + esc(KB.evidence[c.code].name) + "<br><small>CF pakar " + fmt(c.expertCf) +
        " × keyakinan " + fmt(c.userCf) + " = " + fmt(c.value) + "</small>" +
        '<span class="contrib-bar"><i style="width:' + Math.round(c.value * 100) + '%"></i></span></span>' +
        "<em>" + fmt(c.value) + "</em></div>";
    });
    html += '<p class="honest-note">★ premis wajib. Nilai CF pakar masih rancangan awal proposal dan menunggu validasi pakar; hasil ini diagnosis awal, bukan keputusan perbaikan akhir.</p></div>';

    html += '<div class="result-actions">' +
      '<a class="btn btn-orange" href="#diagnosis">Diagnosis Baru <span class="btn-arrow">→</span></a>' +
      '<a class="btn btn-ghost" href="#riwayat">Lihat Riwayat</a></div>';
    body.innerHTML = html;
  }

  /* ---------- riwayat ---------- */
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem("spd-history") || "[]"); }
    catch (e) { return []; }
  }
  function saveHistory(input, result) {
    var top = result.shown[0];
    var items = loadHistory();
    items.unshift({
      at: new Date().toISOString(),
      role: state.role,
      input: input,
      photoName: state.photoName || "",
      topFault: top ? top.fault : null,
      topRule: top ? top.rule : null,
      cf: top ? top.cf : null
    });
    localStorage.setItem("spd-history", JSON.stringify(items.slice(0, 50)));
  }
  function renderHistory() {
    var items = loadHistory();
    if (state.role !== "admin") items = items.filter(function (i) { return i.role === state.role; });
    $("#historyLede").textContent = state.role === "admin"
      ? "Seluruh konsultasi yang tersimpan di peramban ini (admin melihat semua)."
      : "Konsultasi milikmu yang tersimpan di peramban ini.";
    if (!items.length) {
      $("#historyBody").innerHTML = '<div class="empty-state"><h3>Belum ada riwayat</h3>' +
        "<p>Jalankan diagnosis pertama, hasilnya akan tersimpan di sini.</p>" +
        '<a class="btn btn-orange" href="#diagnosis">Mulai Diagnosis <span class="btn-arrow">→</span></a></div>';
      return;
    }
    $("#historyBody").innerHTML = items.map(function (i) {
      var when = new Date(i.at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
      var title = i.topFault ? KB.faults[i.topFault].name : "Belum ada kandidat ≥ 50%";
      var codes = Object.keys(i.input).join(", ") || "-";
      return '<article class="history-item"><span class="mono">' + (i.topFault || "—") + "</span>" +
        "<div><h3>" + esc(title) + "</h3><p>" + esc(when) + " · bukti: " + esc(codes) +
        (i.photoName ? " · foto: " + esc(i.photoName) : "") + "</p></div>" +
        '<span class="history-cf">' + (i.cf ? pct(i.cf) : "—") + "</span>" +
        '<span class="status-pill">' + (i.topRule || "tinjauan senior") + "</span></article>";
    }).join("");
  }

  /* ---------- basis pengetahuan ---------- */
  function renderKB() {
    var codes = Object.keys(KB.evidence);
    var html = '<section class="kb-section"><h3>Gejala &amp; bukti visual</h3>' +
      "<p>F02 · G01–G10 dipilih montir, V01–V03 berasal dari deteksi YOLO.</p>" +
      '<table class="data-table"><thead><tr><th>Kode</th><th>Nama</th><th>Sumber</th></tr></thead><tbody>';
    codes.forEach(function (c) {
      html += '<tr><td class="mono">' + c + "</td><td>" + esc(KB.evidence[c].name) +
        "</td><td>" + esc(KB.evidence[c].source) + "</td></tr>";
    });
    html += "</tbody></table></section>";

    html += '<section class="kb-section"><h3>Kerusakan &amp; rekomendasi</h3><p>F03 · K01–K05.</p>' +
      '<table class="data-table"><thead><tr><th>Kode</th><th>Kerusakan</th><th>Rekomendasi tindakan awal</th></tr></thead><tbody>';
    Object.keys(KB.faults).forEach(function (c) {
      html += '<tr><td class="mono">' + c + "</td><td><strong>" + esc(KB.faults[c].name) +
        "</strong></td><td>" + esc(KB.faults[c].recommendation) + "</td></tr>";
    });
    html += "</tbody></table></section>";

    html += '<section class="kb-section"><h3>Matriks premis aturan</h3>' +
      "<p>F04 · Aturan hanya aktif bila seluruh premis wajib (●) terpenuhi. ○ adalah bukti pendukung, — tidak dipakai aturan itu.</p>" +
      '<table class="data-table matrix"><thead><tr><th>Aturan</th>' +
      codes.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>";
    KB.rules.forEach(function (r) {
      html += '<tr><td class="mono">' + r.code + " → " + r.fault + "</td>" + codes.map(function (c) {
        if (r.mandatory.indexOf(c) !== -1) return '<td><span class="dot-mandatory" title="premis wajib">●</span></td>';
        if (c in r.expertCf) return '<td><span class="dot-support" title="bukti pendukung">○</span></td>';
        return "<td>—</td>";
      }).join("") + "</tr>";
    });
    html += '</tbody></table><div class="legend"><span><span class="dot-mandatory">●</span> premis wajib</span>' +
      '<span><span class="dot-support">○</span> bukti pendukung</span><span>— tidak dipakai</span></div></section>';

    html += '<section class="kb-section"><h3>Nilai CF pakar awal</h3>' +
      "<p>Rancangan awal proposal, menunggu validasi pakar CV. Bhineka Karya.</p>" +
      '<table class="data-table"><thead><tr><th>Aturan</th><th>Kerusakan</th><th>CF pakar per bukti</th></tr></thead><tbody>';
    KB.rules.forEach(function (r) {
      var parts = Object.keys(r.expertCf).map(function (c) {
        return c + " = " + fmt(r.expertCf[c]);
      }).join(" · ");
      html += '<tr><td class="mono">' + r.code + '</td><td class="mono">' + r.fault +
        "</td><td>" + esc(parts) + "</td></tr>";
    });
    html += "</tbody></table></section>";
    $("#kbBody").innerHTML = html;
  }

  /* ---------- init ---------- */
  $("#heroMotor").src = window.MOTOR_IMAGE;
  $("#halfLeft").src = window.MOTOR_IMAGE;
  $("#halfRight").src = window.MOTOR_IMAGE;
  updateDiagnosisVisual(null);
  applyRole();
  renderSymptoms();
  updatePremise();
  renderKB();
  route();
})();
