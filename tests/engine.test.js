const assert = require("assert");
global.window = {};
const KB = require("../assets/js/knowledge-base.js");
const engine = require("../assets/js/engine.js");

// Contoh wajib proposal: G01 0,8 + G05 0,6 + V01 0,85 -> K01 94,1%
let r = engine.diagnose(KB, { G01: 0.8, G05: 0.6, V01: 0.85 });
assert.strictEqual(r.shown[0].fault, "K01");
assert.ok(Math.abs(r.shown[0].cf - 0.941) < 0.001, "K01 harus 94,1%, dapat " + r.shown[0].cf);

// Tanpa V01 contoh yang sama -> 74,8%
r = engine.diagnose(KB, { G01: 0.8, G05: 0.6 });
assert.ok(Math.abs(r.shown[0].cf - 0.748) < 0.001, "tanpa V01 harus 74,8%");

// Premis wajib belum lengkap -> R1 tidak aktif
r = engine.diagnose(KB, { G01: 0.8 });
assert.ok(!r.results.some((x) => x.rule === "R1"), "R1 tidak boleh aktif tanpa G05");

// R5 tanpa V02 -> belum dapat dievaluasi
r = engine.diagnose(KB, { G09: 0.8 });
assert.ok(r.notEvaluable.some((x) => x.rule === "R5" && x.missing.includes("V02")));

// Confidence YOLO di bawah 0,50 tidak dipakai
r = engine.diagnose(KB, { G01: 0.8, G05: 0.6, V01: 0.4 });
assert.ok(Math.abs(r.shown[0].cf - 0.748) < 0.001, "V01 0,4 harus diabaikan");

console.log("Semua test mesin diagnosis lulus.");
