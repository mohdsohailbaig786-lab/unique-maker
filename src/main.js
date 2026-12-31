// Unique Maker: character studio and kit generators.
// Every model and texture comes from CC0 files in assets/ (Kenney packs, Poly Haven HDR).
// Hats, hair, glasses, scarf, backpack and shoes are simple shapes made in this code.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const ROOT = 'assets/characters/';
const KIT = 'assets/kits/';

// ---------- palettes ----------
const BODY_FILES = [
  { file: 'bodies/character-small.glb', name: 'Skater boy' },
  { file: 'bodies/character-feminine.glb', name: 'Skater girl' },
  { file: 'bodies/character-medium.glb', name: 'Adventurer' },
  { file: 'bodies/character-large.glb', name: 'Young man' },
];
const SKIN_FILES = ['skater-masculine.png', 'skater-feminine.png', 'adventurer.png', 'criminal-masculine.png'];
const SKIN_TINTS = ['#ffffff', '#ffffff', '#ffe0c4', '#e8b48a', '#c68a5b', '#8d5a3b'];
const TOPS = ['#e5484d', '#2f80ed', '#f2c94c', '#27ae60', '#8e5cf6', '#222831', '#f4f4f4', '#ff8a3d', '#16c3b5', '#c0392b'];
const HAIRS = ['#1d1d22', '#4a2e1c', '#c98a3c', '#f2e3b3', '#ff3d7f', '#3d7bff', '#2ee59d', '#8b3dff', '#f5f5f5'];
const ACCENTS = ['#ffffff', '#111111', '#ffcc00', '#00d1ff', '#ff4fa3', '#7bff3a', '#ff6b3d'];
const PAINTS = ['#ffffff', '#ffffff', '#ffffff', '#e5484d', '#2f80ed', '#f2c94c', '#27ae60', '#8e5cf6', '#ff8a3d', '#16c3b5', '#222831', '#f4f4f4'];
const RING_BLUE = 0x4f7cff;

// ---------- categories ----------
const HINT_CHAR = 'Every "Make new unique" click mixes CC0 body, skin, hair, hat, glasses, scarf, backpack and shoes into a new combination with its own ID.';
const CATS = {
  characters: { name: 'Demo character', hint: HINT_CHAR },
  cars: { name: 'Cars', hint: 'Every click picks a CC0 car from the Kenney Car Kit, with a new colour shift and paint. The same ID gives the same car.' },
  trucks: { name: 'Trucks', hint: 'Every click picks a CC0 truck, van or pickup (Kenney Car Kit and Mint pickup), with a new colour shift and paint.' },
  trains: { name: 'Trains', hint: 'Every click builds a new train: a random engine with 2 to 4 carriages on track (Kenney Train Kit, CC0).' },
  houses: { name: 'Houses', hint: 'Every click builds a small street of 1 to 3 houses or city blocks (Kenney City Kits, CC0) with trees and a new colour shift.' },
  objects: { name: 'Objects', hint: 'Every click scatters 3 to 6 random props from the Kenney Food, Survival and Prototype kits (CC0), each one a new colour shift.' },
  buses: { name: 'Buses', soon: 'There are no bus 3D models in the CC0 files of the repos yet, so this category is not built.' },
  planes: { name: 'Planes', soon: 'There are no plane 3D models in the CC0 files of the repos yet, so this category is not built.' },
  anime: { name: 'Anime characters', soon: 'No anime character 3D models could be used from the CC0 files yet, so this category is not built.' },
};

// ---------- kit lists (file names inside assets/kits) ----------
const M = (dir, names) => names.map(n => ({ dir, file: n + '.glb' }));
const CAR_LIST = M('cars', ['sedan', 'sedan-sports', 'hatchback-sports', 'suv', 'suv-luxury', 'race', 'race-future', 'taxi', 'police', 'van', 'ambulance']);
const TRUCK_LIST = M('cars', ['truck', 'truck-flat', 'garbage-truck', 'firetruck', 'delivery', 'delivery-flat', 'single-cab-pickup-truck']);
const LOCO_LIST = M('trains', ['train-locomotive-a', 'train-locomotive-b', 'train-locomotive-c', 'train-diesel-a', 'train-diesel-b', 'train-diesel-c', 'train-electric-bullet-a', 'train-electric-bullet-b', 'train-electric-bullet-c']);
const CARRIAGE_LIST = M('trains', ['train-carriage-box', 'train-carriage-container-blue', 'train-carriage-container-green', 'train-carriage-container-red', 'train-carriage-tank', 'train-carriage-flatbed', 'train-carriage-coal']);
const TRACK = { dir: 'trains', file: 'railroad-straight.glb' };
const HOUSE_LIST = M('houses', 'abcdefghijklmnopqrstu'.split('').map(c => 'building-type-' + c));
const BLOCK_LIST = M('buildings', 'abcdefghijklmn'.split('').map(c => 'building-' + c).concat(['building-skyscraper-a', 'building-skyscraper-b', 'building-skyscraper-c']));
const TREE_LIST = M('houses', ['tree-large', 'tree-small']);
const OBJECT_LIST = [
  ...M('objects-food', ['apple', 'bottle-oil', 'bread', 'burger', 'cake', 'carton', 'cheese', 'cookie', 'croissant', 'cup-coffee', 'cupcake', 'donut', 'ice-cream-cup', 'mushroom', 'pie', 'pizza', 'plate-dinner', 'popsicle', 'pumpkin', 'soda-can', 'sushi-salmon', 'taco']),
  ...M('objects-survival', ['barrel', 'bedroll-packed', 'box-large', 'bucket', 'campfire-stand', 'chest', 'rock-a', 'signpost', 'tent-canvas', 'tool-hammer', 'tool-pickaxe', 'tree', 'workbench-anvil']),
  ...M('objects-proto', ['coin', 'column', 'crate', 'crate-color', 'figurine', 'flag', 'hat-hard', 'ladder', 'shape-cube', 'shape-cylinder', 'target-a-round', 'weapon-sword']),
];

// ---------- DOM ----------
const $ = id => document.getElementById(id);
const statusEl = $('status');
const setStatus = t => { statusEl.textContent = t; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const niceName = file => file.replace(/\.glb$/, '').split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');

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
const randomSeed = () => Math.floor(Math.random() * 0x7fffffff) + 1;

// ---------- renderer, scene, camera ----------
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 1.2;
controls.maxDistance = 14;

const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(2.5, 4, 3);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
scene.add(key);
const rim = new THREE.DirectionalLight(0x9fc4ff, 0.9);
rim.position.set(-3, 2.5, -3);
scene.add(rim);
scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x2a2238, 0.35));

const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.35 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const ringMat = new THREE.MeshBasicMaterial({ color: RING_BLUE, transparent: true, opacity: 0.55 });
const ring = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.52, 80), ringMat);
ring.rotation.x = -Math.PI / 2;
ring.position.y = 0.002;
scene.add(ring);

const model = new THREE.Group(); // turns on the turntable
scene.add(model);

// Puts the camera on the target at a distance, and sets the shadow area to fit the object.
function frameView(targetY, dist, shadowSize) {
  controls.target.set(0, targetY, 0);
  camera.position.set(0, targetY + dist * 0.2, dist);
  controls.maxDistance = Math.max(14, dist * 3);
  controls.update();
  key.shadow.camera.left = -shadowSize; key.shadow.camera.right = shadowSize;
  key.shadow.camera.top = shadowSize; key.shadow.camera.bottom = -shadowSize;
  key.shadow.camera.updateProjectionMatrix();
  draw = true;
}

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  draw = true;
}
new ResizeObserver(resize).observe(stage);

// HDR from Poly Haven (CC0): reflections and soft light
const pmrem = new THREE.PMREMGenerator(renderer);
new RGBELoader().load('assets/hdri/day.hdr', tex => {
  tex.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = pmrem.fromEquirectangular(tex).texture;
  scene.environmentIntensity = 0.9;
  tex.dispose();
  draw = true;
}, undefined, () => { draw = true; setStatus('The light file did not load. Colours may look flat.'); });

// ---------- state ----------
let draw = true;
let genId = 0;          // newest click wins when kit files are still loading
let cat = 'characters';
let spin = true;
let rec = null;         // character recipe
let current = null;     // character body in view
let kitRoot = null;     // kit in view
let kitSeed = 0;
let kitPaint = '#ffffff';
let kitTextures = [];   // recoloured textures of the kit in view, freed when replaced
let ringColour = RING_BLUE;

// ---------- load the CC0 character parts ----------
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

// Remember the key bones and measurements of one body. The body is 1.7 units tall.
function prepareBody(root, name) {
  const bones = {};
  root.traverse(o => { if (o.isBone) bones[o.name] = o; });
  let skinned = null;
  root.traverse(o => { if (o.isSkinnedMesh && !skinned) skinned = o; });
  skinned.geometry.computeBoundingBox();
  const bb = skinned.geometry.boundingBox;
  const height = bb.max.y - bb.min.y;
  const k = 1.7 / height;
  root.scale.setScalar(k);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const head = new THREE.Vector3();
  bones.Head.getWorldPosition(head);
  const body = {
    name, root, bones, skinned, yMin: bb.min.y, height, parts: [], overlay: null,
    top: box.max.y, headY: head.y, mixer: new THREE.AnimationMixer(root),
  };
  body.mixer.clipAction(idleClip).play();
  root.visible = false;
  model.add(root);
  return body;
}

// ---------- character recipe ----------
function recipeFromSeed(seed) {
  const r = mulberry32(seed);
  return {
    seed,
    body: Math.floor(r() * BODY_FILES.length),
    skin: Math.floor(r() * SKIN_FILES.length),
    hairStyle: pick(r, ['cap', 'spiky', 'bun', 'mohawk', 'long', 'none']),
    hat: pick(r, ['none', 'none', 'beanie', 'cap', 'crown', 'tophat']),
    shirt: pick(r, ['shirt', 'jacket', 'shirt']),
    glasses: r() < 0.4,
    scarf: r() < 0.45,
    backpack: r() < 0.45,
    colors: { skin: pick(r, SKIN_TINTS), top: pick(r, TOPS), hair: pick(r, HAIRS), accent: pick(r, ACCENTS) },
    spikeSeed: Math.floor(r() * 1e6),
  };
}

// Mesh factory: every accessory has a colour role so the colour pickers can recolour it.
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

// Puts a piece on a bone. x is sideways, y is up, z is forward, all in metres of the 1.7 unit body.
// rel = true counts from the bone, otherwise from the body's origin (used for the head).
function place(body, boneName, obj, x, y, z, rel = false) {
  const bone = boneName === 'root' ? body.root : body.bones[boneName];
  if (!bone) return;
  const p = new THREE.Vector3();
  if (rel) bone.getWorldPosition(p);
  obj.position.set(p.x + x, p.y + y, p.z + z);
  bone.attach(obj);
  body.parts.push(obj);
}

// Head and neck measurements, in metres from the ground. Every body is scaled to 1.7 tall,
// so the top is the same for all of them. The head bone heights differ between bodies, so they are not used.
function headFrame(body) {
  return { hc: body.top - 0.2, Rh: 0.16, neck: body.top - 0.32, chest: body.top - 0.62 };
}

function addHair(body, style, rng) {
  const { hc, Rh } = headFrame(body);
  const cap = () => {
    const m = mesh(new THREE.SphereGeometry(Rh * 1.06, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.6), 'hair', body.parts);
    m.scale.set(1, 0.92, 1.03);
    place(body, 'root', m, 0, hc + Rh * 0.12, 0);
    return m;
  };
  if (style === 'cap') cap();
  else if (style === 'long') {
    cap();
    const back = mesh(new THREE.BoxGeometry(Rh * 2.0, Rh * 2.0, Rh * 0.55), 'hair', body.parts);
    place(body, 'root', back, 0, hc - Rh * 0.35, -Rh * 0.85);
  } else if (style === 'spiky') {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rng() * 0.3;
      const m = mesh(new THREE.ConeGeometry(Rh * 0.2, Rh * 0.9, 6), 'hair', body.parts);
      m.rotation.set(0.45 * Math.cos(a), 0, -0.45 * Math.sin(a));
      place(body, 'root', m, Math.sin(a) * Rh * 0.75, hc + Rh * 0.85, Math.cos(a) * Rh * 0.75);
    }
  } else if (style === 'bun') {
    const m = mesh(new THREE.SphereGeometry(Rh * 0.6, 24, 16), 'hair', body.parts);
    place(body, 'root', m, 0, hc + Rh * 0.95, -Rh * 0.8);
  } else if (style === 'mohawk') {
    const m = mesh(new THREE.BoxGeometry(Rh * 0.3, Rh * 0.9, Rh * 1.9), 'hair', body.parts);
    place(body, 'root', m, 0, hc + Rh * 1.0, 0);
  }
}

// Hats sit on the head top. Head top is about hc + 1.1 * Rh (see addHair), so every hat starts from there.
function addHat(body, style) {
  const { hc, Rh } = headFrame(body);
  if (style === 'beanie') {
    const band = mesh(new THREE.CylinderGeometry(Rh * 1.12, Rh * 1.14, Rh * 0.5, 32, 1, true), 'accent', body.parts);
    band.material.side = THREE.DoubleSide;
    place(body, 'root', band, 0, hc + Rh * 0.12, 0);
    const dome = mesh(new THREE.SphereGeometry(Rh * 1.12, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), 'accent', body.parts);
    dome.scale.y = 0.72;
    place(body, 'root', dome, 0, hc + Rh * 0.37, 0);
  } else if (style === 'cap') {
    const crown = mesh(new THREE.CylinderGeometry(Rh * 1.06, Rh * 1.08, Rh * 0.5, 32), 'accent', body.parts);
    place(body, 'root', crown, 0, hc + Rh * 0.6, 0);
    const brim = mesh(new THREE.BoxGeometry(Rh * 1.2, Rh * 0.08, Rh * 0.8), 'accent', body.parts);
    place(body, 'root', brim, 0, hc + Rh * 0.4, Rh * 0.9);
  } else if (style === 'crown') {
    const band = mesh(new THREE.CylinderGeometry(Rh * 1.04, Rh * 1.06, Rh * 0.4, 32, 1, true), 'accent', body.parts);
    band.material.side = THREE.DoubleSide;
    place(body, 'root', band, 0, hc + Rh * 0.95, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = mesh(new THREE.ConeGeometry(Rh * 0.16, Rh * 0.5, 5), 'accent', body.parts);
      place(body, 'root', spike, Math.sin(a) * Rh * 0.92, hc + Rh * 1.3, Math.cos(a) * Rh * 0.92);
    }
  } else if (style === 'tophat') {
    const brim = mesh(new THREE.CylinderGeometry(Rh * 1.35, Rh * 1.35, Rh * 0.06, 32), 'accent', body.parts);
    place(body, 'root', brim, 0, hc + Rh * 0.6, 0);
    const tall = mesh(new THREE.CylinderGeometry(Rh * 0.8, Rh * 0.8, Rh * 1.2, 32), 'accent', body.parts);
    place(body, 'root', tall, 0, hc + Rh * 1.2, 0);
  }
}

function addGlasses(body) {
  const { hc, Rh } = headFrame(body);
  for (const s of [-1, 1]) {
    const ring = mesh(new THREE.TorusGeometry(Rh * 0.3, Rh * 0.05, 8, 20), 'accent', body.parts);
    place(body, 'root', ring, s * Rh * 0.42, hc + Rh * 0.12, Rh * 0.9);
  }
  const bridge = mesh(new THREE.BoxGeometry(Rh * 0.3, Rh * 0.06, Rh * 0.06), 'accent', body.parts);
  place(body, 'root', bridge, 0, hc + Rh * 0.12, Rh * 0.92);
}

function addScarf(body) {
  const { Rh } = headFrame(body);
  const loop = mesh(new THREE.TorusGeometry(Rh * 0.8, Rh * 0.22, 10, 28), 'accent', body.parts);
  loop.rotation.x = Math.PI / 2;
  place(body, 'root', loop, 0, headFrame(body).neck, 0);
  const tail = mesh(new THREE.BoxGeometry(Rh * 0.5, Rh * 1.5, Rh * 0.22), 'accent', body.parts);
  place(body, 'root', tail, Rh * 0.3, headFrame(body).neck - Rh * 1.0, Rh * 0.5);
}

function addBackpack(body) {
  const { Rh } = headFrame(body);
  const m = mesh(new THREE.BoxGeometry(Rh * 1.9, Rh * 2.3, Rh * 0.85), 'top', body.parts);
  place(body, 'root', m, 0, headFrame(body).chest, -Rh * 1.3);
}

function addShoes(body) {
  const { Rh } = headFrame(body);
  for (const b of ['LeftFoot', 'RightFoot']) {
    const m = mesh(new THREE.BoxGeometry(Rh * 0.7, Rh * 0.45, Rh * 1.5), 'accent', body.parts);
    place(body, b, m, 0, Rh * 0.1, Rh * 0.35, true);
  }
}

// Shirt or jacket: a copy of the body mesh pushed out a little, only on the torso and arms.
function addClothes(body, style) {
  const src = body.skinned;
  const H = body.height;
  const lo = (body.yMin + (style === 'jacket' ? 0.36 : 0.5) * H).toFixed(4);
  // stop the band at the neck bone (it sits lower on some bodies), never above the old limit
  const nv = new THREE.Vector3();
  if (body.bones.Neck) body.bones.Neck.getWorldPosition(nv);
  const neckLimit = body.bones.Neck ? nv.y - 0.03 : body.yMin + 0.8 * H;
  const hi = Math.min(neckLimit, body.yMin + (style === 'jacket' ? 0.84 : 0.8) * H).toFixed(4);
  const off = (style === 'jacket' ? 0.022 : 0.014) * H;
  const m = new THREE.MeshStandardMaterial({ color: rec.colors.top, roughness: 0.75 });
  m.userData.role = 'top';
  m.onBeforeCompile = sh => {
    // the copy is the whole body: outside the shirt band the pixels are dropped, so only the shirt shows
    sh.vertexShader = 'varying float vMk;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float mk = step(${lo}, position.y) * (1.0 - step(${hi}, position.y));
      vMk = mk;
      transformed += normal * ${off.toFixed(5)} * mk;`);
    sh.fragmentShader = 'varying float vMk;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `if (vMk < 0.5) discard;
#include <clipping_planes_fragment>`);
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

function applyColours() {
  if (!current || current.kind !== 'char') return;
  const body = current.body;
  body.root.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.userData.role) return;
    const role = o.material.userData.role;
    if (rec.colors[role]) o.material.color.set(rec.colors[role]);
  });
  for (const p of body.parts) {
    if (p.material && p.material.userData.role) p.material.color.set(rec.colors[p.material.userData.role]);
  }
  ringMat.color.set(rec.colors.accent);
  draw = true;
}

// Builds the character for the recipe rec.
function buildCharacter() {
  clearKit();
  model.rotation.y = 0;   // parts are placed in model space, so the turntable must be at 0
  ring.scale.setScalar(1);
  for (const b of bodies) { b.root.visible = false; clearParts(b); b.root.position.set(0, 0, 0); }
  const body = bodies[rec.body];
  current = { kind: 'char', body };
  body.root.visible = true;
  body.root.updateMatrixWorld(true);
  skinMaterial(body);
  const rng = mulberry32(rec.spikeSeed);
  if (rec.shirt !== 'none') addClothes(body, rec.shirt);
  addHair(body, rec.hairStyle, rng);
  addHat(body, rec.hat);
  if (rec.glasses) addGlasses(body);
  if (rec.scarf) addScarf(body);
  if (rec.backpack) addBackpack(body);
  addShoes(body);
  applyColours();
  model.updateMatrixWorld(true);
  // stand on the ground, centred
  const box = new THREE.Box3().setFromObject(body.root);
  const c = box.getCenter(new THREE.Vector3());
  body.root.position.x -= c.x;
  body.root.position.z -= c.z;
  body.root.position.y -= box.min.y;
  frameView(0.85, 4.6, 1.5);
  draw = true;
}

// ---------- kits: CC0 Kenney models, mixed per click ----------
const kitCache = new Map();
function loadKitFile(item) {
  const key = item.dir + '/' + item.file;
  if (!kitCache.has(key)) {
    kitCache.set(key, gltfLoader.loadAsync(KIT + key).then(g => g.scene));
  }
  return kitCache.get(key);
}
async function kitPiece(item) {
  const scene = await loadKitFile(item);
  return scene.clone(true);
}

// Puts an object so its footprint centre is at (x, z) and its bottom sits on the ground.
// Returns its size.
function footprintAt(obj, x, z) {
  obj.position.set(0, 0, 0);
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj);
  const c = b.getCenter(new THREE.Vector3());
  obj.position.set(x - c.x, -b.min.y, z - c.z);
  obj.updateMatrixWorld(true);
  return b.getSize(new THREE.Vector3());
}
function sizeOf(obj) {
  obj.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
}
function fitTo(obj, size) {
  const s = sizeOf(obj);
  obj.scale.multiplyScalar(size / Math.max(s.x, s.y, s.z, 1e-6));
  obj.updateMatrixWorld(true);
}

async function makeVehicle(r, list) {
  const item = pick(r, list);
  const g = new THREE.Group();
  const car = await kitPiece(item);
  g.add(car);
  footprintAt(car, 0, 0);
  return { content: g, name: niceName(item.file) };
}

async function makeTrain(r) {
  const g = new THREE.Group();
  const loco = pick(r, LOCO_LIST);
  const n = 2 + Math.floor(r() * 3);
  const parts = [await kitPiece(loco)];
  for (let i = 0; i < n; i++) parts.push(await kitPiece(pick(r, CARRIAGE_LIST)));
  const sizes = parts.map(p => footprintAt(p, 0, 0));
  const total = sizes.reduce((a, s) => a + s.z, 0) + 0.02 * (parts.length - 1);
  let z = -total / 2;
  parts.forEach((p, i) => {
    footprintAt(p, 0, z + sizes[i].z / 2);
    z += sizes[i].z + 0.02;
    g.add(p);
  });
  // track under the train, in pieces of the track's length
  const track0 = await kitPiece(TRACK);
  const tl = footprintAt(track0, 0, 0).z;
  const count = Math.max(1, Math.ceil(total / tl));
  for (let i = 0; i < count; i++) {
    const t = i === 0 ? track0 : await kitPiece(TRACK);
    footprintAt(t, 0, (i - (count - 1) / 2) * tl);
    g.add(t);
  }
  return { content: g, name: niceName(loco.file) + ' with ' + n + ' carriages' };
}

async function makeHouse(r) {
  const g = new THREE.Group();
  const city = r() < 0.3;
  const list = city ? BLOCK_LIST : HOUSE_LIST;
  const n = 1 + Math.floor(r() * 3);
  const row = [];
  for (let i = 0; i < n; i++) {
    const p = await kitPiece(pick(r, list));
    fitTo(p, 1.6);
    row.push(p);
  }
  const sizes = row.map(p => footprintAt(p, 0, 0));
  const total = sizes.reduce((a, s) => a + s.x, 0);
  let x = -total / 2;
  row.forEach((p, i) => { footprintAt(p, x + sizes[i].x / 2, 0); x += sizes[i].x; g.add(p); });
  const trees = 1 + Math.floor(r() * 2);
  for (let i = 0; i < trees; i++) {
    const t = await kitPiece(pick(r, TREE_LIST));
    fitTo(t, 0.9 + r() * 0.5);
    footprintAt(t, (r() - 0.5) * (total + 0.6), 1.1 + r() * 0.4);
    g.add(t);
  }
  return { content: g, name: (city ? 'City block' : 'Street') + ', ' + n + (n === 1 ? ' building' : ' buildings') };
}

async function makeObjects(r) {
  const g = new THREE.Group();
  const n = 3 + Math.floor(r() * 4);
  const cols = Math.ceil(Math.sqrt(n));
  const names = [];
  for (let i = 0; i < n; i++) {
    const item = pick(r, OBJECT_LIST);
    names.push(niceName(item.file));
    const p = await kitPiece(item);
    fitTo(p, 0.7 + r() * 0.35);
    p.rotation.y = r() * Math.PI * 2;
    const col = i % cols, row = Math.floor(i / cols);
    footprintAt(p, (col - (cols - 1) / 2) * 1.2 + (r() - 0.5) * 0.15, (row - 1) * 1.2 + (r() - 0.5) * 0.15);
    g.add(p);
  }
  return { content: g, name: n + ' props: ' + names.slice(0, 3).join(', ') + (n > 3 ? ' and more' : '') };
}

const KIT_SPECS = {
  cars: { make: r => makeVehicle(r, CAR_LIST) },
  trucks: { make: r => makeVehicle(r, TRUCK_LIST) },
  trains: { make: makeTrain },
  houses: { make: makeHouse },
  objects: { make: makeObjects },
};

// Scales the kit to fit a 3.2 unit box, puts it on the ground, and returns it.
function finishKit(content) {
  const kit = new THREE.Group();
  kit.add(content);
  const s = sizeOf(kit);
  kit.scale.setScalar(3.2 / Math.max(s.x, s.y, s.z, 1e-6));
  footprintAt(kit, 0, 0);
  return kit;
}

// Colour shift of a texture (hue) and a paint colour that multiplies the base colour.
function hueTexture(src, hue, cache) {
  if (!hue) return src;
  if (cache.has(src)) return cache.get(src);
  const img = src.image;
  let out = src;
  if (img && img.width && 'filter' in CanvasRenderingContext2D.prototype) {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.filter = `hue-rotate(${hue}deg)`;
    ctx.drawImage(img, 0, 0);
    out = new THREE.CanvasTexture(c);
    out.flipY = src.flipY;
    out.colorSpace = src.colorSpace;
    out.wrapS = src.wrapS;
    out.wrapT = src.wrapT;
    kitTextures.push(out);
  }
  cache.set(src, out);
  return out;
}

function styleKit() {
  if (!kitRoot) return;
  const r = mulberry32(kitSeed ^ 0x9e3779b9);
  const hue = r() < 0.6 ? Math.floor(r() * 360) : 0;
  const cache = new Map();
  kitRoot.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (!m.userData.origMap && m.map) m.userData.origMap = m.map;
      if (!m.userData.origColor) m.userData.origColor = m.color.clone();
      if (m.userData.origMap) m.map = hueTexture(m.userData.origMap, hue, cache);
      m.color.copy(m.userData.origColor).multiply(new THREE.Color(kitPaint));
      m.needsUpdate = true;
    }
  });
  draw = true;
}

function clearKit() {
  if (kitRoot) { kitRoot.removeFromParent(); kitRoot = null; }
  for (const t of kitTextures) t.dispose();
  kitTextures = [];
}

async function makeKit(seed) {
  const id = ++genId;
  const r = mulberry32(seed);
  const spec = KIT_SPECS[cat];
  const made = await spec.make(r);
  if (id !== genId) return; // a newer click came in
  const kit = finishKit(made.content);
  clearKit();
  for (const b of bodies) { b.root.visible = false; clearParts(b); }
  current = { kind: 'kit' };
  kitRoot = kit;
  kitSeed = seed;
  model.add(kit);
  kit.updateMatrixWorld(true);
  // colours: a hue shift of the Kenney palette image, then the paint colour
  styleKit();
  // ring and camera fit the kit
  const size = sizeOf(kit);
  const half = Math.max(size.x, size.z) / 2;
  ring.scale.setScalar(Math.max(0.55, half * 1.12) / 0.5);
  ringColour = RING_BLUE;
  ringMat.color.set(ringColour);
  const radius = size.length() / 2;
  frameView(size.y / 2, Math.max(5.2, radius * 3.0), Math.max(2.2, radius * 1.3));
  updateUi();
  setStatus(`Made ${idFromSeed(seed)}: ${made.name}.`);
}

// ---------- make, show and ID ----------
function makeNew(seed) {
  const s = seed ?? randomSeed();
  if (cat === 'characters') {
    rec = recipeFromSeed(s);
    if (!bodies.length) return;
    genId++;
    buildCharacter();
    updateUi();
    setStatus(`Made ${idFromSeed(s)}: ${BODY_FILES[rec.body].name}, ${rec.hairStyle} hair, ${rec.hat === 'none' ? 'no hat' : rec.hat}${rec.glasses ? ', glasses' : ''}${rec.scarf ? ', scarf' : ''}${rec.backpack ? ', backpack' : ''}.`);
    draw = true;
    return;
  }
  setStatus('Making a new one...');
  makeKit(s).catch(err => {
    console.error(err);
    setStatus('This one did not load. Please try Make new unique again.');
  });
}

function updateUi() {
  const s = cat === 'characters' ? rec && rec.seed : kitSeed;
  if (s === undefined || s === null) return;
  $('uid').textContent = idFromSeed(s);
  if (cat === 'characters' && rec) {
    $('cSkin').value = rec.colors.skin;
    $('cTop').value = rec.colors.top;
    $('cHair').value = rec.colors.hair;
    $('cAccent').value = rec.colors.accent;
  }
  history.replaceState(null, '', '#' + idFromSeed(s));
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
$('cPaint').addEventListener('input', e => {
  kitPaint = e.target.value;
  styleKit();
});

// ---------- buttons ----------
$('make').addEventListener('click', () => makeNew(null));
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

function currentId() {
  return idFromSeed(cat === 'characters' ? rec.seed : kitSeed);
}

$('savePng').addEventListener('click', () => {
  if (!current) return;
  const oldBg = scene.background;
  scene.background = new THREE.Color('#2b3550');
  renderer.render(scene, camera);
  const name = currentId() + '.png';
  renderer.domElement.toBlob(blob => {
    download(blob, name);
    setStatus('Saved ' + name);
  }, 'image/png');
  scene.background = oldBg;
  draw = true;
});

$('saveGlb').addEventListener('click', () => {
  if (!current) return;
  const root = current.kind === 'kit' ? kitRoot : current.body.root;
  const name = currentId() + '.glb';
  setStatus('Making the 3D file...');
  new GLTFExporter().parse(root, buf => {
    download(new Blob([buf], { type: 'model/gltf-binary' }), name);
    setStatus('Saved ' + name);
  }, err => { console.error(err); setStatus('The 3D file could not be made on this device.'); }, { binary: true });
});

// ---------- categories ----------
function setCat(c) {
  cat = c;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.cat === c));
  const info = CATS[c];
  $('panel-view').classList.toggle('active', !info.soon);
  $('panel-soon').classList.toggle('active', !!info.soon);
  if (info.soon) {
    $('soonTitle').textContent = info.name + ': coming next';
    $('soonText').textContent = info.soon;
    draw = true;
    return;
  }
  const isChar = c === 'characters';
  $('ctrlTitle').textContent = info.name;
  $('ctrlHint').textContent = info.hint;
  $('colours-char').hidden = !isChar;
  $('colours-kit').hidden = isChar;
  if (isChar && rec) {
    // back to the character: show it again, with the same ID
    buildCharacter();
    updateUi();
    setStatus('');
  } else if (!isChar) {
    makeNew(null);
  }
  draw = true;
}
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => setCat(btn.dataset.cat));
});

// ---------- animation loop ----------
const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = clock.getDelta();
  if (!$('panel-view').classList.contains('active')) return;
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
resize();
loadParts().then(() => {
  if (startSeed !== null) makeNew(startSeed);
  frame();
}).catch(err => {
  console.error(err);
  setStatus('The parts did not load. Please refresh the page.');
});
window.__um = {
  makeNew, setCat,
  get rec() { return rec; },
  get kitSeed() { return kitSeed; },
  get cat() { return cat; },
  get current() { return current; },
  bodyInfo: () => bodies.map(b => {
    const pos = n => { const v = new THREE.Vector3(); if (b.bones[n]) b.bones[n].getWorldPosition(v); return +v.y.toFixed(3); };
    const bn = Object.keys(b.bones);
    return { name: b.name, headY: b.headY, top: b.top, height: b.height, neck: pos('Neck'), chest: pos('Chest'), lf: pos('LeftFoot'), rf: pos('RightFoot'), bones: bn.join(',') };
  }),
};
