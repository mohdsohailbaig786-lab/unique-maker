// Unique Maker: demo character studio.
// Every part comes from CC0 files in assets/ (Kenney Animated Characters 1.2 bodies and skins, Poly Haven HDR).
// Hats, hair, glasses, scarf, backpack and shoes are simple procedural shapes made in this code.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const ROOT = 'assets/characters/';
const BODY_FILES = [
  { file: 'bodies/character-small.glb', name: 'Skater boy' },
  { file: 'bodies/character-feminine.glb', name: 'Skater girl' },
  { file: 'bodies/character-medium.glb', name: 'Adventurer' },
  { file: 'bodies/character-large.glb', name: 'Young man' },
];
const SKIN_FILES = ['skater-masculine.png', 'skater-feminine.png', 'adventurer.png', 'criminal-masculine.png'];
const SKIN_TINTS = ['#ffffff', '#ffe0c4', '#e8b48a', '#c68a5b', '#a7ffd4', '#9fd3ff', '#d9b3ff', '#ffb3c7'];
const TOPS = ['#e5484d', '#2f80ed', '#f2c94c', '#27ae60', '#8e5cf6', '#222831', '#f4f4f4', '#ff8a3d', '#16c3b5'];
const HAIRS = ['#1d1d22', '#ff3d7f', '#ffd23f', '#2ee59d', '#3d7bff', '#ff7a2f', '#f5f5f5', '#8b3dff', '#6b4226'];
const ACCENTS = ['#ffffff', '#111111', '#ffcc00', '#00d1ff', '#ff4fa3', '#7bff3a', '#ff6b3d'];
const CATS = ['cars', 'buses', 'trucks', 'planes', 'trains', 'houses', 'anime', 'objects'];
const CAT_NAMES = { cars: 'Cars', buses: 'Buses', trucks: 'Trucks', planes: 'Planes', trains: 'Trains', houses: 'Houses', anime: 'Anime characters', objects: 'Objects' };

// Which way the character faces (world axis). Kenney bodies face +Z.
const FRONT = new THREE.Vector3(0, 0, 1);
const UP = new THREE.Vector3(0, 1, 0);
const SIDE = new THREE.Vector3(1, 0, 0);

const $ = id => document.getElementById(id);
const statusEl = $('status');
const setStatus = t => { statusEl.textContent = t; };

// ---------- seeded random ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const idFromSeed = s => 'UM-' + (s >>> 0).toString(36).toUpperCase().padStart(6, '0');
function seedFromText(text) {
  const clean = String(text || '').trim().toUpperCase().replace(/^UM-/, '');
  if (!/^[0-9A-Z]{1,8}$/.test(clean)) return null;
  const n = parseInt(clean, 36);
  return Number.isFinite(n) ? n >>> 0 : null;
}

// ---------- renderer, scene, camera ----------
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
camera.position.set(0, 1.25, 4.6);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.85, 0);
controls.enableDamping = true;
controls.minDistance = 1.6;
controls.maxDistance = 9;
controls.update();

// lights: HDR gives the soft light, a key light gives shadows
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(2.5, 4, 3);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -1.5; key.shadow.camera.right = 1.5;
key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -0.2;
key.shadow.bias = -0.0005;
scene.add(key);
const rim = new THREE.DirectionalLight(0x9fc4ff, 0.9);
rim.position.set(-3, 2.5, -3);
scene.add(rim);
scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x2a2238, 0.35));

// ground: a shadow catcher and a glowing base ring
const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.35 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x4f7cff, transparent: true, opacity: 0.55 });
const ring = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.52, 80), ringMat);
ring.rotation.x = -Math.PI / 2;
ring.position.y = 0.002;
scene.add(ring);

const model = new THREE.Group(); // the character sits here and turns on the turntable
scene.add(model);

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();

// HDR from Poly Haven (CC0): used for reflections and soft light
const pmrem = new THREE.PMREMGenerator(renderer);
new RGBELoader().load(ROOT.replace('characters/', 'hdri/') + 'day.hdr', tex => {
  tex.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = pmrem.fromEquirectangular(tex).texture;
  scene.environmentIntensity = 0.9;
  tex.dispose();
  draw = true;
}, undefined, () => { draw = true; setStatus('The light file did not load. Colours may look flat.'); });

// ---------- load the CC0 parts ----------
const gltfLoader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();
const skinTex = SKIN_FILES.map(f => {
  const t = texLoader.load(ROOT + 'skins/' + f, () => { draw = true; });
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
});

let idleClip = null;
const bodies = [];
let mixerTime = 0;

async function loadParts() {
  setStatus('Loading parts...');
  const anim = await gltfLoader.loadAsync(ROOT + 'anims/idle.glb');
  idleClip = anim.animations.find(c => /^idle$/i.test(c.name)) || anim.animations[anim.animations.length - 1];
  for (const b of BODY_FILES) {
    const g = await gltfLoader.loadAsync(ROOT + b.file);
    bodies.push(prepareBody(g.scene, b.name));
  }
  setStatus('');
  makeNew(null);
}

// Remember the key bones and measurements of one body.
function prepareBody(root, name) {
  const bones = {};
  root.traverse(o => { if (o.isBone) bones[o.name] = o; });
  let skinned = null;
  root.traverse(o => { if (o.isSkinnedMesh && !skinned) skinned = o; });
  skinned.geometry.computeBoundingBox();
  const bb = skinned.geometry.boundingBox;
  const height = bb.max.y - bb.min.y;
  // scale every body to 1.7 units tall so the camera framing is the same for all of them
  const k = 1.7 / height;
  root.scale.setScalar(k);
  const body = { name, root, bones, skinned, yMin: bb.min.y, height, H: 1.7, parts: [], overlay: null, mixer: new THREE.AnimationMixer(root) };
  body.mixer.clipAction(idleClip).play();
  root.visible = false;
  model.add(root);
  return body;
}

// ---------- palettes, recipe ----------
function recipeFromSeed(seed) {
  const r = mulberry32(seed);
  const pick = a => a[Math.floor(r() * a.length)];
  return {
    seed,
    body: Math.floor(r() * BODY_FILES.length),
    skin: Math.floor(r() * SKIN_FILES.length),
    hairStyle: pick(['cap', 'spiky', 'bun', 'mohawk', 'none']),
    hat: pick(['none', 'none', 'beanie', 'cap', 'crown']),
    shirt: pick(['shirt', 'jacket', 'shirt']),
    glasses: r() < 0.4,
    scarf: r() < 0.45,
    backpack: r() < 0.45,
    colors: { skin: pick(SKIN_TINTS), top: pick(TOPS), hair: pick(HAIRS), accent: pick(ACCENTS) },
    spikeSeed: Math.floor(r() * 1e6),
  };
}

let rec = null;
let current = null;

// Mesh factory: every accessory is registered with a colour role so the colour pickers can recolour it.
function colourMat(role) {
  const m = new THREE.MeshStandardMaterial({ color: rec.colors[role], roughness: 0.55, metalness: 0.05 });
  m.userData.role = role;
  return m;
}
function mesh(geo, role, parent) {
  const m = new THREE.Mesh(geo, colourMat(role));
  m.castShadow = true;
  m.receiveShadow = true;
  parent.push(m);
  return m;
}

// World position of a bone plus an offset (units of the body height). Adds the piece to the bone.
function attachTo(body, boneName, obj, side, up, fwd) {
  const bone = body.bones[boneName];
  if (!bone) return;
  const p = new THREE.Vector3();
  bone.getWorldPosition(p);
  const H = body.H;
  obj.position.copy(p)
    .addScaledVector(SIDE, side * H)
    .addScaledVector(UP, up * H)
    .addScaledVector(FRONT, fwd * H);
  bone.attach(obj);
  body.parts.push(obj);
}

// Head pieces. Units: Rh is the head radius, HC the height of the head centre above the Head bone (both in body-height units).
const HC = 0.15;
function headR(body) { return body.H * 0.15; }

function addHair(body, style, rng) {
  const Rh = headR(body), H = body.H;
  if (style === 'cap') {
    const m = mesh(new THREE.SphereGeometry(Rh * 1.06, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), 'hair', body.parts);
    m.scale.set(1, 0.9, 1.02);
    attachTo(body, 'Head', m, 0, HC, 0);
  } else if (style === 'spiky') {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rng() * 0.3;
      const m = mesh(new THREE.ConeGeometry(Rh * 0.2, Rh * 0.8, 6), 'hair', body.parts);
      m.rotation.set(0.45 * Math.cos(a), 0, -0.45 * Math.sin(a));
      attachTo(body, 'Head', m, Math.sin(a) * Rh * 0.8 / H, HC + Rh * 0.85 / H, Math.cos(a) * Rh * 0.8 / H);
    }
  } else if (style === 'bun') {
    const m = mesh(new THREE.SphereGeometry(Rh * 0.6, 20, 14), 'hair', body.parts);
    attachTo(body, 'Head', m, 0, HC + Rh * 0.9 / H, -Rh * 0.7 / H);
  } else if (style === 'mohawk') {
    const m = mesh(new THREE.BoxGeometry(Rh * 0.3, Rh * 0.9, Rh * 1.9), 'hair', body.parts);
    attachTo(body, 'Head', m, 0, HC + Rh * 0.95 / H, 0);
  }
}

function addHat(body, style) {
  const Rh = headR(body), H = body.H;
  const y = v => HC + v * Rh / H; // height above the Head bone, in body units
  if (style === 'beanie') {
    const band = mesh(new THREE.CylinderGeometry(Rh * 1.08, Rh * 1.1, Rh * 0.9, 28, 1, true), 'accent', body.parts);
    band.material.side = THREE.DoubleSide;
    attachTo(body, 'Head', band, 0, y(0.45), 0);
    const top = mesh(new THREE.SphereGeometry(Rh * 1.08, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 'accent', body.parts);
    attachTo(body, 'Head', top, 0, y(0.9), 0);
  } else if (style === 'cap') {
    const crown = mesh(new THREE.CylinderGeometry(Rh * 1.06, Rh * 1.08, Rh * 0.5, 28), 'accent', body.parts);
    attachTo(body, 'Head', crown, 0, y(0.85), 0);
    const brim = mesh(new THREE.BoxGeometry(Rh * 1.2, Rh * 0.08, Rh * 0.95), 'accent', body.parts);
    attachTo(body, 'Head', brim, 0, y(0.62), Rh * 0.85 / H);
  } else if (style === 'crown') {
    const band = mesh(new THREE.CylinderGeometry(Rh * 1.05, Rh * 1.07, Rh * 0.45, 28, 1, true), 'accent', body.parts);
    band.material.side = THREE.DoubleSide;
    attachTo(body, 'Head', band, 0, y(0.75), 0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = mesh(new THREE.ConeGeometry(Rh * 0.18, Rh * 0.6, 5), 'accent', body.parts);
      attachTo(body, 'Head', spike, Math.sin(a) * Rh * 0.92 / H, y(1.1), Math.cos(a) * Rh * 0.92 / H);
    }
  }
}

function addGlasses(body) {
  const Rh = headR(body), H = body.H;
  for (const s of [-1, 1]) {
    const ring = mesh(new THREE.TorusGeometry(Rh * 0.3, Rh * 0.05, 8, 20), 'accent', body.parts);
    attachTo(body, 'Head', ring, s * Rh * 0.36 / H, y0(body), Rh * 0.92 / H);
  }
  const bridge = mesh(new THREE.BoxGeometry(Rh * 0.3, Rh * 0.06, Rh * 0.06), 'accent', body.parts);
  attachTo(body, 'Head', bridge, 0, y0(body), Rh * 0.92 / H);
}
function y0(body) { return HC; }

function addScarf(body) {
  const Rh = headR(body), H = body.H;
  const loop = mesh(new THREE.TorusGeometry(Rh * 0.62, Rh * 0.2, 10, 26), 'accent', body.parts);
  loop.rotation.x = Math.PI / 2;
  attachTo(body, 'Neck', loop, 0, -0.01, 0);
  const tail = mesh(new THREE.BoxGeometry(Rh * 0.5, Rh * 1.3, Rh * 0.22), 'accent', body.parts);
  attachTo(body, 'Neck', tail, 0.12, -0.08, 0.2);
}

function addBackpack(body) {
  const Rh = headR(body), H = body.H;
  const m = mesh(new THREE.BoxGeometry(Rh * 1.5, Rh * 1.9, Rh * 0.7), 'top', body.parts);
  attachTo(body, 'Chest', m, 0, 0.0, -Rh * 1.2 / H);
}

function addShoes(body) {
  const Rh = headR(body), H = body.H;
  for (const b of ['LeftFoot', 'RightFoot']) {
    const m = mesh(new THREE.BoxGeometry(Rh * 0.6, Rh * 0.4, Rh * 1.2), 'accent', body.parts);
    attachTo(body, b, m, 0, 0.02, Rh * 0.35 / H);
  }
}

// Shirt or jacket: a copy of the body mesh pushed out a little, only on the torso and arms.
function addClothes(body, style) {
  const src = body.skinned;
  const H = body.height; // bind-pose units, before the root scale
  const lo = (body.yMin + (style === 'jacket' ? 0.36 : 0.5) * H).toFixed(4);
  const hi = (body.yMin + 0.9 * H).toFixed(4);
  const off = (style === 'jacket' ? 0.022 : 0.014) * H;
  const m = new THREE.MeshStandardMaterial({ color: rec.colors.top, roughness: 0.75 });
  m.userData.role = 'top';
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float mk = smoothstep(${lo} - 0.03, ${lo}, position.y) * (1.0 - smoothstep(${hi}, ${hi} + 0.03, position.y));
      transformed += normal * ${off.toFixed(5)} * mk;`);
  };
  const ov = new THREE.SkinnedMesh(src.geometry, m);
  ov.bind(src.skeleton, src.bindMatrix);
  ov.position.copy(src.position);
  ov.quaternion.copy(src.quaternion);
  ov.scale.copy(src.scale);
  ov.castShadow = true;
  src.parent.add(ov);
  body.overlay = ov;
  body.parts.push(ov);
}

function clearParts(body) {
  for (const p of body.parts) p.removeFromParent();
  body.parts.length = 0;
  if (body.overlay) { body.overlay.removeFromParent(); body.overlay = null; }
}

function skinMaterial(body) {
  const m = new THREE.MeshStandardMaterial({ map: skinTex[rec.skin], color: rec.colors.skin, roughness: 0.62, metalness: 0 });
  m.userData.role = 'skin';
  body.skinned.material = m;
}

// Builds the character for the recipe rec. Body and skin are fixed by the recipe.
function buildCharacter() {
  for (const b of bodies) { b.root.visible = false; clearParts(b); }
  const body = bodies[rec.body];
  current = body;
  body.root.visible = true;
  skinMaterial(body);
  const rng = mulberry32(rec.spikeSeed);
  if (rec.shirt !== 'none') addClothes(body, rec.shirt);
  addHair(body, rec.hairStyle, rng);
  addHat(body, rec.hat);
  if (rec.glasses) addGlasses(body);
  if (rec.scarf) addScarf(body);
  if (rec.backpack) addBackpack(body);
  addShoes(body);
  // hair and skin colours are recoloured below by applyColours
  applyColours();
  model.updateMatrixWorld(true);
  // stand on the ground, centred
  const box = new THREE.Box3().setFromObject(body.root);
  const c = box.getCenter(new THREE.Vector3());
  body.root.position.x -= c.x;
  body.root.position.z -= c.z;
  body.root.position.y -= box.min.y;
  draw = true;
}

function applyColours() {
  if (!current) return;
  current.root.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.userData.role) return;
    const role = o.material.userData.role;
    if (rec.colors[role]) o.material.color.set(rec.colors[role]);
  });
  // parts added later also hold their role
  for (const p of current.parts) {
    if (p.material && p.material.userData.role) p.material.color.set(rec.colors[p.material.userData.role]);
  }
  ringMat.color.set(rec.colors.accent);
  draw = true;
}

function updateUi() {
  $('uid').textContent = idFromSeed(rec.seed);
  $('cSkin').value = rec.colors.skin;
  $('cTop').value = rec.colors.top;
  $('cHair').value = rec.colors.hair;
  $('cAccent').value = rec.colors.accent;
  history.replaceState(null, '', '#' + idFromSeed(rec.seed));
}

function makeNew(seed) {
  const s = seed ?? (Math.floor(Math.random() * 0x7fffffff) + 1);
  rec = recipeFromSeed(s);
  if (!bodies.length) return;
  buildCharacter();
  updateUi();
  setStatus(`Made ${idFromSeed(s)}: ${BODY_FILES[rec.body].name}, ${rec.hairStyle} hair, ${rec.hat === 'none' ? 'no hat' : rec.hat}${rec.glasses ? ', glasses' : ''}${rec.scarf ? ', scarf' : ''}${rec.backpack ? ', backpack' : ''}.`);
}

// ---------- colour pickers ----------
function bindColour(id, key) {
  $(id).addEventListener('input', e => {
    if (!rec) return;
    rec.colors[key] = e.target.value;
    applyColours();
  });
}
bindColour('cSkin', 'skin');
bindColour('cTop', 'top');
bindColour('cHair', 'hair');
bindColour('cAccent', 'accent');

// ---------- buttons ----------
$('make').addEventListener('click', () => makeNew(null));
let spin = true;
$('spin').addEventListener('click', () => {
  spin = !spin;
  $('spin').textContent = 'Turntable: ' + (spin ? 'on' : 'off');
});
$('openId').addEventListener('click', () => {
  const s = seedFromText($('seedInput').value);
  if (s === null) { setStatus('That ID does not look right. It looks like UM-1A2B3C.'); return; }
  makeNew(s);
});

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

$('savePng').addEventListener('click', () => {
  if (!rec) return;
  const oldBg = scene.background;
  scene.background = new THREE.Color('#2b3550');
  renderer.render(scene, camera);
  renderer.domElement.toBlob(blob => {
    download(blob, idFromSeed(rec.seed) + '.png');
    setStatus('Saved ' + idFromSeed(rec.seed) + '.png');
  }, 'image/png');
  scene.background = oldBg;
  draw = true;
});

$('saveGlb').addEventListener('click', () => {
  if (!rec || !current) return;
  setStatus('Making the 3D file...');
  new GLTFExporter().parse(current.root, buf => {
    download(new Blob([buf], { type: 'model/gltf-binary' }), idFromSeed(rec.seed) + '.glb');
    setStatus('Saved ' + idFromSeed(rec.seed) + '.glb');
  }, err => { console.error(err); setStatus('The 3D file could not be made on this device.'); }, { binary: true });
});

// ---------- categories ----------
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === btn));
    const cat = btn.dataset.cat;
    const isChar = cat === 'characters';
    $('panel-characters').classList.toggle('active', isChar);
    $('panel-soon').classList.toggle('active', !isChar);
    if (!isChar) $('soonTitle').textContent = CAT_NAMES[cat] + ': coming next';
    draw = true;
  });
});

// ---------- animation loop ----------
let draw = true;
const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = clock.getDelta();
  if (!$('panel-characters').classList.contains('active')) return;
  if (spin && current) { model.rotation.y += dt * 0.5; draw = true; }
  for (const b of bodies) if (b.root.visible) { b.mixer.update(dt); draw = true; }
  controls.update();
  if (controls.enableDamping) draw = true;
  if (!draw) return;
  draw = false;
  renderer.render(scene, camera);
}

// ---------- start ----------
window.addEventListener('hashchange', () => {
  const s = seedFromText(location.hash.slice(1));
  if (s !== null) makeNew(s);
});
const startSeed = seedFromText(location.hash.slice(1));
loadParts().then(() => {
  if (startSeed !== null) makeNew(startSeed);
  frame();
}).catch(err => {
  console.error(err);
  setStatus('The parts did not load. Please refresh the page.');
});
window.__um = { makeNew, get rec() { return rec; } };
