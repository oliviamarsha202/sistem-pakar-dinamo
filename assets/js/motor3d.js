import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const container = document.getElementById("motor3d");
if (container) init();

function init() {
  const scene = new THREE.Scene(); // transparan, tanpa background
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  function fitDistance(explodeValue = 0) {
    const aspect = (container.clientWidth || 880) / (container.clientHeight || 560);
    if (aspect < 1.15) return 11.8 + explodeValue * 3.2;
    if (aspect < 1.4) return 11.0 + explodeValue * 1.8;
    return 10.4 + explodeValue * 4.6;
  }
  camera.position.set(6.4, 3.1, 8.2);
  camera.position.sub(new THREE.Vector3(0.2, 0.15, 0))
    .setLength(fitDistance(0)).add(new THREE.Vector3(0.2, 0.15, 0));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  container.appendChild(renderer.domElement);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 5;
  controls.maxDistance = 18;
  renderer.domElement.style.touchAction = "pan-y";
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  controls.autoRotateSpeed = 0.9;
  controls.target.set(0.2, 0.15, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8ab98, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(5, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a3a, 1.5);
  rim.position.set(-7, 3, -6);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.7);
  fill.position.set(-5, 2, 7);
  scene.add(fill);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(5.4, 48),
    new THREE.ShadowMaterial({ opacity: 0.18 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -2.02;
  ground.receiveShadow = true;
  scene.add(ground);

  function noiseTexture(base, speck, n = 2600, size = 512) {
    const c = document.createElement("canvas"); c.width = c.height = size;
    const g = c.getContext("2d");
    g.fillStyle = base; g.fillRect(0, 0, size, size);
    for (let i = 0; i < n; i++) {
      g.fillStyle = speck[Math.floor(Math.random() * speck.length)];
      g.globalAlpha = 0.05 + Math.random() * 0.16;
      const r = 0.6 + Math.random() * 2.6;
      g.beginPath(); g.arc(Math.random() * size, Math.random() * size, r, 0, 7); g.fill();
    }
    g.globalAlpha = 0.05;
    for (let i = 0; i < 130; i++) { // goresan halus
      g.strokeStyle = speck[i % speck.length];
      const y = Math.random() * size;
      g.beginPath(); g.moveTo(0, y); g.lineTo(size, y + (Math.random() - 0.5) * 14); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  const paintTex = noiseTexture("#7d858e", ["#39404b", "#626b78", "#2e343e", "#7a828f"]);
  paintTex.repeat.set(3, 2);
  const darkTex = noiseTexture("#5d656f", ["#232830", "#454e5b", "#1b1f26"]);
  darkTex.repeat.set(3, 2);
  const MAT = {
    graphite: new THREE.MeshPhysicalMaterial({ map: paintTex, roughness: 0.42, metalness: 0.55, clearcoat: 0.55, clearcoatRoughness: 0.35, envMapIntensity: 1.15 }),
    graphiteDark: new THREE.MeshPhysicalMaterial({ map: darkTex, roughness: 0.48, metalness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.4, envMapIntensity: 1.05 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.24, metalness: 0.95 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x7d8593, roughness: 0.34, metalness: 0.92 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb4652a, roughness: 0.34, metalness: 0.9, emissive: 0x2a0e00 }),
    copperBright: new THREE.MeshStandardMaterial({ color: 0xd98243, roughness: 0.28, metalness: 0.92 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xff6a00, roughness: 0.38, metalness: 0.35, emissive: 0x3a1500 }),
    rust: new THREE.MeshStandardMaterial({ color: 0x6e4526, roughness: 0.95, metalness: 0.15 }),
    lamination: new THREE.MeshStandardMaterial({ color: 0x9aa1ab, roughness: 0.42, metalness: 0.88 })
  };

  const motor = new THREE.Group();
  motor.rotation.y = -0.42;
  scene.add(motor);

  const parts = {}; // key -> {group, dir:Vector3, dist, base:Vector3}
  function registerPart(key, group, dir, dist) {
    group.userData.partKey = key;
    group.traverse((o) => { o.userData.partKey = key; });
    parts[key] = { group, dir: new THREE.Vector3(...dir), dist, base: group.position.clone() };
    motor.add(group);
    return group;
  }
  function mesh(geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
  const cylX = (r, len, seg = 56) => {
    const g = new THREE.CylinderGeometry(r, r, len, seg);
    g.rotateZ(Math.PI / 2);
    return g;
  };

  function makeLabel(text, color = "#ff6a00") {
    const c = document.createElement("canvas"); c.width = 640; c.height = 150;
    const g = c.getContext("2d");
    g.fillStyle = "rgba(18,19,23,0.92)";
    g.beginPath(); g.roundRect(6, 22, 628, 104, 52); g.fill();
    g.fillStyle = color; g.beginPath(); g.arc(66, 74, 30, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.font = "bold 44px Arial"; g.textBaseline = "middle";
    g.fillText(text, 118, 78);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
    sp.scale.set(2.1, 0.49, 1); sp.renderOrder = 20;
    return sp;
  }
  /* ---- Badan motor (stator housing) + sirip pendingin ---- */
  const body = new THREE.Group();
  const bodyGeo = new THREE.CylinderGeometry(1.38, 1.38, 3.1, 56, 1, true);
  bodyGeo.rotateZ(Math.PI / 2);
  const bodyTube = mesh(bodyGeo, MAT.graphite.clone(), -0.35, 0, 0);
  bodyTube.material.side = THREE.DoubleSide;
  body.add(bodyTube);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    if (Math.sin(a) < -0.88) continue;
    const fin = mesh(new THREE.BoxGeometry(2.85, 0.3, 0.045), MAT.graphite,
      -0.35, Math.sin(a) * 1.46, Math.cos(a) * 1.46);
    fin.rotation.x = -a;
    body.add(fin);
  }
  // bercak korosi V02
  for (let i = 0; i < 14; i++) {
    const a = 0.9 + Math.random() * 1.1;
    const patch = mesh(new THREE.SphereGeometry(0.03 + Math.random() * 0.04, 10, 8), MAT.rust,
      -1.5 + Math.random() * 2.3, Math.sin(a) * 1.62, Math.cos(a) * 1.62);
    patch.scale.set(1.9, 0.28, 1.1);
    body.add(patch);
  }
  // cincin oranye pemisah
  const ring = mesh(new THREE.TorusGeometry(1.44, 0.035, 14, 72), MAT.orange, 1.22, 0, 0);
  ring.rotation.y = Math.PI / 2;
  body.add(ring);
  // nameplate spesifikasi
  const plateC = document.createElement("canvas"); plateC.width = 512; plateC.height = 300;
  const pg = plateC.getContext("2d");
  pg.fillStyle = "#c8cdd4"; pg.fillRect(0, 0, 512, 300);
  pg.fillStyle = "#14161a"; pg.fillRect(0, 0, 512, 62);
  pg.fillStyle = "#ff7a1a"; pg.font = "bold 34px Arial"; pg.fillText("MOTOR 3 FASA", 24, 43);
  pg.fillStyle = "#22252b"; pg.font = "26px Arial";
  ["380 V   50 Hz   1450 rpm", "7,5 kW   IP55   Kelas F", "CV. BHINEKA KARYA"].forEach((t, i) => pg.fillText(t, 24, 118 + i * 52));
  pg.strokeStyle = "#8b929d"; pg.lineWidth = 6; pg.strokeRect(6, 6, 500, 288);
  const plateTex = new THREE.CanvasTexture(plateC); plateTex.colorSpace = THREE.SRGBColorSpace;
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.03),
    new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35, metalness: 0.7 }));
  plate.scale.set(0.82, 0.82, 1); plate.position.set(-0.35, 0.38, 1.5); plate.rotation.x = -0.26;
  body.add(plate);
  const frameMouth = mesh(new THREE.TorusGeometry(1.18, 0.16, 14, 56), MAT.graphiteDark, 1.18, 0, 0);
  frameMouth.rotation.y = Math.PI / 2;
  body.add(frameMouth);
  registerPart("corrosion", body, [0, 0, 0], 0);

  /* ---- Tutup kipas belakang ---- */
  const fan = new THREE.Group();
  fan.add(mesh(cylX(1.5, 0.62), MAT.graphiteDark, -2.2, 0, 0));
  const fanFace = mesh(cylX(1.28, 0.08), MAT.graphite, -2.54, 0, 0);
  fan.add(fanFace);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const slot = mesh(new THREE.BoxGeometry(0.05, 0.16, 0.62), MAT.graphiteDark,
      -2.6, Math.sin(a) * 0.92, Math.cos(a) * 0.92);
    slot.rotation.x = -a;
    fan.add(slot);
  }
  for (const r of [0.45, 0.72, 0.99, 1.24]) {
    const grille = mesh(new THREE.TorusGeometry(r, 0.022, 8, 64), MAT.steelDark, -2.62, 0, 0);
    grille.rotation.y = Math.PI / 2;
    fan.add(grille);
  }
  fan.add(mesh(cylX(0.2, 0.12), MAT.graphiteDark, -2.62, 0, 0));
  for (const r of [0.35, 0.58, 0.81, 1.04]) {
    const vent = mesh(new THREE.TorusGeometry(r, 0.035, 8, 56),
      new THREE.MeshStandardMaterial({ color: 0x1e2126, roughness: 0.8 }), -2.6, 0, 0);
    vent.rotation.y = Math.PI / 2;
    fan.add(vent);
  }
  registerPart("fan", fan, [-1, 0, 0], 2.6);

  /* ---- End bell belakang ---- */
  const rearBell = new THREE.Group();
  rearBell.add(mesh(cylX(1.44, 0.42), MAT.graphite, -1.98, 0, 0));
  rearBell.add(mesh(cylX(0.72, 0.3), MAT.graphiteDark, -2.28, 0, 0));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.26;
    rearBell.add(mesh(cylX(0.09, 0.16, 6), MAT.steelDark, -2.2, Math.sin(a) * 1.22, Math.cos(a) * 1.22));
  }
  registerPart("rearBell", rearBell, [-1, 0, 0], 1.15);

  /* ---- Tie rod panjang (terlihat saat dibongkar) ---- */
  const tieRods = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i / 4) * Math.PI * 2;
    tieRods.add(mesh(cylX(0.035, 8.6, 10), MAT.steel, 0.6, Math.sin(a) * 1.3, Math.cos(a) * 1.3));
  }
  tieRods.visible = false;
  scene.add(tieRods);

  function fanBlade(len, wid, mat) {
    const shape = new THREE.Shape();
    shape.moveTo(-wid * 0.32, 0);
    shape.quadraticCurveTo(-wid * 0.55, len * 0.55, -wid * 0.42, len * 0.92);
    shape.quadraticCurveTo(0, len * 1.05, wid * 0.42, len * 0.92);
    shape.quadraticCurveTo(wid * 0.55, len * 0.55, wid * 0.32, 0);
    shape.quadraticCurveTo(0, -len * 0.06, -wid * 0.32, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 16 });
    return mesh(geo, mat, 0, 0, 0);
  }

  /* ---- Bearing belakang ---- */
  const rearBearing = new THREE.Group();
  const rbOuter = mesh(new THREE.TorusGeometry(0.42, 0.1, 16, 44), MAT.steelDark, -2.3, 0, 0);
  rbOuter.rotation.y = Math.PI / 2; rearBearing.add(rbOuter);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    rearBearing.add(mesh(new THREE.SphereGeometry(0.1, 16, 12), MAT.steel,
      -2.3, Math.sin(a) * 0.34, Math.cos(a) * 0.34));
  }
  registerPart("rearBearing", rearBearing, [-1, 0, 0], 1.55);

  /* ---- Kipas pendingin (cooling fan) ---- */
  const coolingFan = new THREE.Group();
  coolingFan.add(mesh(cylX(0.34, 0.3), MAT.graphiteDark, -2.05, 0, 0));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.position.set(-2.05, 0, 0);
    holder.rotation.x = a;
    const blade = fanBlade(0.85, 0.48, MAT.graphiteDark);
    blade.position.y = 0.2;
    blade.rotation.y = 0.55;
    holder.add(blade);
    coolingFan.add(holder);
  }
  registerPart("coolingFan", coolingFan, [-1, 0, 0], 1.95);

  /* ---- Kumparan stator tembaga (terlihat saat dibongkar / X-Ray) ---- */
  const winding = new THREE.Group();
  // inti stator BOLONG: tabung terbuka, rotor keluar dari tengahnya
  const coreGeo = new THREE.CylinderGeometry(1.08, 1.08, 2.5, 48, 1, true);
  coreGeo.rotateZ(Math.PI / 2);
  const core = mesh(coreGeo, new THREE.MeshStandardMaterial({
    color: 0x565d68, roughness: 0.5, metalness: 0.8, side: THREE.DoubleSide }), -0.3, 0, 0);
  winding.add(core);
  // gigi slot + kawat tembaga di dinding dalam tabung
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const tooth = mesh(new THREE.BoxGeometry(2.5, 0.22, 0.09), MAT.lamination,
      -0.3, Math.sin(a) * 0.98, Math.cos(a) * 0.98);
    tooth.rotation.x = -a;
    winding.add(tooth);
    const slotWire = mesh(cylX(0.055, 2.56, 10),
      i % 4 === 0 ? new THREE.MeshStandardMaterial({ color: 0x1d130c, roughness: 0.95 })
                  : MAT.copper,
      -0.3, Math.sin(a + 0.13) * 0.9, Math.cos(a + 0.13) * 0.9);
    winding.add(slotWire);
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const burnt = i >= 3 && i <= 6;
    const coil = mesh(new THREE.TorusGeometry(0.3, 0.085, 12, 24),
      burnt ? new THREE.MeshStandardMaterial({ color: 0x1d130c, roughness: 0.95, metalness: 0.1 })
            : (i % 3 === 0 ? MAT.copperBright : MAT.copper),
      1.02, Math.sin(a) * 0.78, Math.cos(a) * 0.78);
    coil.rotation.y = Math.PI / 2;
    winding.add(coil);
    const bar = mesh(cylX(0.1, 2.5, 12), MAT.copper, -0.3, Math.sin(a) * 0.94, Math.cos(a) * 0.94);
    winding.add(bar);
  }
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const wire = mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 20),
      i % 2 ? MAT.copper : MAT.copperBright, 1.14, Math.sin(a) * 0.82, Math.cos(a) * 0.82);
    wire.rotation.y = Math.PI / 2;
    winding.add(wire);
  }
  for (const mx of [0.92, 1.04]) {
    const mouthCoil = mesh(new THREE.TorusGeometry(0.88, 0.15, 14, 56), MAT.copperBright, mx, 0, 0);
    mouthCoil.rotation.y = Math.PI / 2;
    winding.add(mouthCoil);
  }
  winding.visible = false;
  registerPart("winding", winding, [1, 0, 0], 0);

  /* ---- Rotor + poros ---- */
  const rotor = new THREE.Group();
  rotor.add(mesh(cylX(0.62, 2.6), new THREE.MeshStandardMaterial({ color: 0x2b2e34, roughness: 0.45, metalness: 0.75 }), -0.25, 0, 0));
  for (const rx of [-1.5, 1.0]) {
    const endRing = mesh(new THREE.TorusGeometry(0.58, 0.09, 12, 44), MAT.steelDark, rx, 0, 0);
    endRing.rotation.y = Math.PI / 2;
    rotor.add(endRing);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    rotor.add(mesh(cylX(0.028, 2.6, 8), MAT.steel, -0.25, Math.sin(a) * 0.6, Math.cos(a) * 0.6));
  }
  rotor.add(mesh(cylX(0.58, 0.1), MAT.steelDark, 1.02, 0, 0));
  rotor.add(mesh(cylX(0.58, 0.1), MAT.steelDark, -1.52, 0, 0));
  // poros belakang + bilah kipas di rotor, seperti referensi
  rotor.add(mesh(cylX(0.16, 0.9), MAT.steel, -1.95, 0, 0));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.position.set(1.42, 0, 0);
    holder.rotation.x = a;
    const blade = fanBlade(0.55, 0.34, MAT.steelDark);
    blade.position.y = 0.16;
    blade.rotation.y = 0.55;
    holder.add(blade);
    rotor.add(holder);
    const blade2 = blade;
  }
  rotor.visible = false;
  registerPart("rotor", rotor, [1, 0, 0], 3.9);

  /* ---- Tutup depan (endshield) ---- */
  const shield = new THREE.Group();
  shield.add(mesh(cylX(1.46, 0.55), MAT.graphite, 1.48, 0, 0));
  shield.add(mesh(cylX(0.86, 0.34), MAT.graphite, 1.88, 0, 0));
  const shieldHole = mesh(new THREE.TorusGeometry(0.34, 0.07, 12, 40), MAT.graphiteDark, 2.06, 0, 0);
  shieldHole.rotation.y = Math.PI / 2;
  shield.add(shieldHole);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.26;
    shield.add(mesh(cylX(0.09, 0.16, 6), MAT.steelDark, 1.8, Math.sin(a) * 1.24, Math.cos(a) * 1.24));
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rib = mesh(new THREE.BoxGeometry(0.18, 0.62, 0.09), MAT.graphite,
      1.72, Math.sin(a) * 1.08, Math.cos(a) * 1.08);
    rib.rotation.x = -a;
    shield.add(rib);
  }
  const shieldRing = mesh(new THREE.TorusGeometry(1.34, 0.05, 12, 64), MAT.graphiteDark, 1.76, 0, 0);
  shieldRing.rotation.y = Math.PI / 2;
  shield.add(shieldRing);
  registerPart("shield", shield, [1, 0, 0], 5.8);

  /* ---- Bearing ---- */
  const bearing = new THREE.Group();
  const outer = mesh(new THREE.TorusGeometry(0.52, 0.12, 18, 48), MAT.steelDark, 2.12, 0, 0);
  outer.rotation.y = Math.PI / 2;
  bearing.add(outer);
  const inner = mesh(new THREE.TorusGeometry(0.3, 0.08, 16, 40), MAT.steel, 2.12, 0, 0);
  inner.rotation.y = Math.PI / 2;
  bearing.add(inner);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    bearing.add(mesh(new THREE.SphereGeometry(0.125, 18, 14), MAT.steel,
      2.12, Math.sin(a) * 0.42, Math.cos(a) * 0.42));
  }
  // lelehan pelumas V03
  const grease = mesh(new THREE.SphereGeometry(0.16, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0x241a10, roughness: 0.25, metalness: 0.1 }),
    2.14, -0.52, 0.18);
  grease.scale.set(0.9, 2.1, 1.1);
  bearing.add(grease);
  const seal = mesh(new THREE.TorusGeometry(0.41, 0.04, 12, 44),
    new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.85, metalness: 0.05 }), 2.24, 0, 0);
  seal.rotation.y = Math.PI / 2;
  bearing.add(seal);
  registerPart("bearing", bearing, [1, 0, 0], 4.8);

  /* ---- Poros keluaran ---- */
  const shaft = new THREE.Group();
  shaft.add(mesh(cylX(0.24, 2.7), MAT.steel, 3.1, 0, 0));
  shaft.add(mesh(cylX(0.3, 0.4), MAT.steelDark, 2.05, 0, 0));
  const keyway = mesh(new THREE.BoxGeometry(0.7, 0.09, 0.12), MAT.steelDark, 3.9, 0.26, 0);
  shaft.add(keyway);
  const chamfer = mesh(new THREE.CylinderGeometry(0.17, 0.24, 0.16, 32), MAT.steel, 4.5, 0, 0);
  chamfer.rotation.z = -Math.PI / 2;
  shaft.add(chamfer);
  shaft.add(mesh(cylX(0.05, 0.04, 16), MAT.graphiteDark, 4.59, 0, 0));
  registerPart("shaft", shaft, [1, 0, 0], 3.9);

  /* ---- Kotak terminal ---- */
  const terminal = new THREE.Group();
  terminal.add(mesh(new RoundedBoxGeometry(1.7, 0.78, 1.25, 4, 0.09), MAT.graphite, 0.15, 1.86, 0));
  terminal.add(mesh(new RoundedBoxGeometry(1.84, 0.16, 1.38, 4, 0.06), MAT.graphiteDark, 0.15, 2.3, 0));
  terminal.add(mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), MAT.graphiteDark, 0.15, 1.38, 0));
  const gland = mesh(cylX(0.17, 0.42, 20), MAT.graphiteDark, 1.18, 1.86, 0);
  terminal.add(gland);
  for (const gz of [-0.3, 0.3]) {
    const g2 = mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.34, 6), MAT.steelDark, 0.15, 1.86, 0.78);
    g2.rotation.x = Math.PI / 2; g2.position.x = 0.15 + gz;
    terminal.add(g2);
    const hole = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.36, 16),
      new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.9 }), 0.15 + gz, 1.86, 0.79);
    hole.rotation.x = Math.PI / 2;
    terminal.add(hole);
  }
  for (const dx of [-0.72, 0.72]) for (const dz of [-0.52, 0.52]) {
    terminal.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 6), MAT.steelDark, 0.15 + dx, 2.4, dz));
  }
  // terminal tembaga 3 fasa (terlihat saat dibongkar)
  for (let i = 0; i < 3; i++) {
    terminal.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 16), MAT.copperBright, -0.35 + i * 0.5, 2.32, 0));
  }
  // kabel keluar + mata angkat (lifting eye)
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.35, 1.86, 0), new THREE.Vector3(1.95, 1.78, -0.3),
    new THREE.Vector3(2.3, 1.25, -0.75), new THREE.Vector3(2.35, 0.4, -1.05)
  ]);
  terminal.add(mesh(new THREE.TubeGeometry(cableCurve, 32, 0.07, 12),
    new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.72, metalness: 0.05 })));
  const eye = mesh(new THREE.TorusGeometry(0.21, 0.055, 12, 32), MAT.steelDark, -0.85, 1.78, 0);
  terminal.add(eye);
  terminal.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.3, 12), MAT.steelDark, -0.85, 1.52, 0));
  registerPart("terminal", terminal, [0, 1, 0], 1.35);

  /* ---- Kaki dudukan ---- */
  const feet = new THREE.Group();
  for (const dx of [-1.35, 0.75]) {
    feet.add(mesh(new RoundedBoxGeometry(0.85, 0.62, 2.15, 3, 0.06), MAT.graphiteDark, dx, -1.72, 0));
    feet.add(mesh(new THREE.BoxGeometry(1.05, 0.14, 2.45), MAT.graphite, dx, -2.0, 0));
  }
  for (const dx of [-1.35, 0.75]) for (const dz of [-0.95, 0.95]) {
    feet.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 20),
      new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.9 }), dx, -1.98, dz));
  }
  registerPart("feet", feet, [0, -1, 0], 0.55);

  /* ---------- keadaan & animasi ---------- */
  let explode = 0, explodeTarget = 0;
  let xray = false;
  const range = document.getElementById("explodeRange");
  const hero = document.getElementById("heroMotor3d");

  function applyExplode(v) {
    for (const key in parts) {
      const p = parts[key];
      p.group.position.copy(p.base).addScaledVector(p.dir, p.dist * v);
    }
    const innerVisible = xray || v > 0.12;
    winding.visible = innerVisible;
    rotor.visible = innerVisible;
    tieRods.visible = false;
    for (const shell of [body, fan, shield]) {
      shell.traverse((o) => {
        if (!o.isMesh) return;
        if (!o.userData.solidMat) {
          o.userData.solidMat = o.material;
          o.userData.xrayMat = o.material.clone();
          o.userData.xrayMat.transparent = true;
          o.userData.xrayMat.opacity = 0.13;
          o.userData.xrayMat.depthWrite = false;
        }
        o.material = xray ? o.userData.xrayMat : o.userData.solidMat;
      });
    }
  }
  applyExplode(0);

  let selectedKey = null;
  range.addEventListener("input", () => {
    explodeTarget = range.value / 100;
    if (!selectedKey) flyTo([0.2, 0.15, 0], fitDistance(explodeTarget));
  });

  const spinBtn = document.getElementById("spinToggle");
  spinBtn.setAttribute("aria-pressed", String(controls.autoRotate));
  spinBtn.classList.toggle("is-off", !controls.autoRotate);
  spinBtn.addEventListener("click", () => {
    controls.autoRotate = !controls.autoRotate;
    spinBtn.setAttribute("aria-pressed", String(controls.autoRotate));
    spinBtn.classList.toggle("is-off", !controls.autoRotate);
  });
  const xrayBtn = document.getElementById("xrayToggle");
  xrayBtn.addEventListener("click", () => {
    xray = !xray;
    if (xray && explodeTarget < 0.38) { explodeTarget = 0.38; range.value = "38"; }
    xrayBtn.setAttribute("aria-pressed", String(xray));
    xrayBtn.classList.toggle("is-on", xray);
    applyExplode(explode);
  });

  /* ---------- pilih bagian ---------- */
  const FOCUS = {
    terminal: { target: [0.15, 1.9, 0], dist: 6.2 },
    corrosion: { target: [-0.4, 0.1, 0], dist: 7.4 },
    winding: { target: [1.1, 0, 0], dist: 6.4 },
    bearing: { target: [2.2, 0, 0], dist: 6.0 }
  };
  let camAnim = null;
  function flyTo(target, dist) {
    const dir = camera.position.clone().sub(controls.target).normalize();
    camAnim = {
      t: 0,
      fromT: controls.target.clone(), toT: new THREE.Vector3(...target),
      fromP: camera.position.clone(),
      toP: new THREE.Vector3(...target).addScaledVector(dir, dist)
    };
  }
  function highlight(key) {
    for (const k in parts) {
      parts[k].group.traverse((o) => {
        if (o.isMesh && o.material.emissive) {
          o.material = o.material; // material bersama, sorotan lewat skala grup
        }
      });
    }
    for (const k in parts) {
      const s = k === key ? 1.045 : 1;
      parts[k].group.scale.setScalar(s);
    }
  }
  function selectPart(key) {
    if (!FOCUS[key]) return;
    selectedKey = key;
    explodeTarget = Math.max(explodeTarget, 0.72);
    range.value = String(Math.round(explodeTarget * 100));
    controls.autoRotate = false;
    spinBtn.setAttribute("aria-pressed", "false");
    spinBtn.classList.add("is-off");
    highlight(key);
    flyTo(FOCUS[key].target, FOCUS[key].dist);
    document.querySelectorAll("[data-part-chip]").forEach((b) =>
      b.classList.toggle("is-active", b.getAttribute("data-part-chip") === key));
    if (window.openMotorPart) window.openMotorPart(key);
  }
  window.selectMotorPart = selectPart;
  window.resetMotor3d = function () {
    selectedKey = null;
    explodeTarget = 0;
    range.value = "0";
    highlight(null);
    flyTo([0.2, 0.15, 0], fitDistance(0));
    document.querySelectorAll("[data-part-chip]").forEach((b) => b.classList.remove("is-active"));
  };
  document.querySelectorAll("[data-part-chip]").forEach((b) =>
    b.addEventListener("click", () => selectPart(b.getAttribute("data-part-chip"))));
  document.querySelectorAll("[data-motor-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      const mode = b.getAttribute("data-motor-mode");
      if (mode === "normal") { xray = false; explodeTarget = 0; range.value = "0"; }
      if (mode === "bongkar") { xray = false; explodeTarget = 1; range.value = "100"; flyTo([0.2, 0.15, 0], fitDistance(1)); }
      if (mode === "detail") { xray = true; explodeTarget = Math.max(explodeTarget, 0.55); range.value = String(Math.round(explodeTarget * 100)); }
      xrayBtn.setAttribute("aria-pressed", String(xray));
      xrayBtn.classList.toggle("is-on", xray);
      applyExplode(explode);
    }));
  const resetBtn = document.getElementById("motorReset");
  if (resetBtn) resetBtn.addEventListener("click", () => { xray = false; window.resetMotor3d(); applyExplode(explode); });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (e.buttons) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(pointer, camera);
    const hits = ray.intersectObjects(motor.children, true);
    renderer.domElement.style.cursor = hits.length ? "pointer" : "grab";
    if (hits.length && !selectedKey) highlight(hits[0].object.userData.partKey || null);
  });

  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downAt = null;
  renderer.domElement.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    if (moved > 6) return; // itu gerakan memutar, bukan klik
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(pointer, camera);
    const hits = ray.intersectObjects(motor.children, true);
    for (const hit of hits) {
      let key = hit.object.userData.partKey;
      if (key === "fan" || key === "shield" || key === "shaft" || key === "rotor") key = "bearing";
      if (key === "feet") key = "corrosion";
      if (FOCUS[key]) { selectPart(key); return; }
    }
  });

  function resize() {
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 520;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (Math.abs(explodeTarget - explode) > 0.0005) {
      explode += (explodeTarget - explode) * Math.min(1, dt * 4.2);
      applyExplode(explode);
    }
    if (camAnim) {
      camAnim.t += dt / 1.05;
      const k = camAnim.t >= 1 ? 1 : 1 - Math.pow(1 - camAnim.t, 3);
      controls.target.lerpVectors(camAnim.fromT, camAnim.toT, k);
      camera.position.lerpVectors(camAnim.fromP, camAnim.toP, k);
      if (camAnim.t >= 1) camAnim = null;
    }
    controls.update();
    renderer.render(scene, camera);
  })();
}
