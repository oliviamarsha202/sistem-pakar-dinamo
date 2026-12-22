/* Mesin Forward Chaining + Certainty Factor.
   Aturan hanya aktif bila seluruh premis wajib terpenuhi.
   CF bukti = CF pakar x keyakinan pengguna (atau confidence YOLO).
   CF gabungan: CF1 + CF2 x (1 - CF1), berurutan.
   Hasil tampil hanya bila CF akhir >= 0,50.
   Bukti visual hanya dipakai bila confidence >= 0,50. */
(function (global) {
  "use strict";
  var DISPLAY_THRESHOLD = 0.5;
  var YOLO_THRESHOLD = 0.5;

  function diagnose(kb, input) {
    var evidence = {};
    Object.keys(input || {}).forEach(function (code) {
      var value = Number(input[code]);
      if (!isFinite(value) || value <= 0) return;
      if (code.charAt(0) === "V" && value < YOLO_THRESHOLD) return;
      evidence[code] = Math.min(value, 1);
    });

    var results = [];
    var notEvaluable = [];
    kb.rules.forEach(function (rule) {
      var missing = rule.mandatory.filter(function (code) { return !(code in evidence); });
      if (missing.length) {
        notEvaluable.push({ rule: rule.code, fault: rule.fault, missing: missing });
        return;
      }
      var cf = 0;
      var contributions = [];
      Object.keys(rule.expertCf).forEach(function (code) {
        if (!(code in evidence)) return;
        var part = rule.expertCf[code] * evidence[code];
        cf = cf + part * (1 - cf);
        contributions.push({
          code: code,
          expertCf: rule.expertCf[code],
          userCf: evidence[code],
          value: part,
          mandatory: rule.mandatory.indexOf(code) !== -1
        });
      });
      results.push({
        rule: rule.code,
        fault: rule.fault,
        cf: cf,
        mandatory: rule.mandatory.slice(),
        contributions: contributions,
        shown: cf >= DISPLAY_THRESHOLD
      });
    });

    results.sort(function (a, b) { return b.cf - a.cf; });
    return {
      evidence: evidence,
      results: results,
      shown: results.filter(function (r) { return r.shown; }),
      notEvaluable: notEvaluable
    };
  }

  var api = { diagnose: diagnose, DISPLAY_THRESHOLD: DISPLAY_THRESHOLD, YOLO_THRESHOLD: YOLO_THRESHOLD };
  global.DiagnosisEngine = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
