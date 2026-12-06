import * as THREE from 'three';
import { wordmarkTexture, makeRadialTexture } from './studio.js';

/* ═══════════════════════════════════════════════════════════════
   A lipstick built entirely from lathed profiles and primitives.
   No model files, no photography — every shade is just a colour set.

   Proportions (world units):
     base  0.00 – 0.30
     body  0.315 – 1.265
     bullet 1.27 – 2.08 (rises with twist)
     cap   0.95 – 2.455 (lifts and fades when opened)
   ═══════════════════════════════════════════════════════════════ */

const geo = {};
let goldMat = null;
let goldDarkMat = null;
let wordMat = null;
let shadowTex = null;

function geometries() {
  if (geo.ready) return geo;

  geo.body = new THREE.CylinderGeometry(0.42, 0.428, 0.95, 48, 1);

  const capPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.44, 0),
    new THREE.Vector2(0.462, 0.05),
    new THREE.Vector2(0.462, 1.3),
    new THREE.Vector2(0.45, 1.39),
    new THREE.Vector2(0.39, 1.45),
    new THREE.Vector2(0.28, 1.485),
    new THREE.Vector2(0.14, 1.5),
    new THREE.Vector2(0.001, 1.505),
  ];
  geo.cap = new THREE.LatheGeometry(capPts, 48);

  geo.base = new THREE.CylinderGeometry(0.44, 0.456, 0.3, 48, 1);
  geo.ring = new THREE.TorusGeometry(0.428, 0.02, 10, 48);
  geo.capRing = new THREE.TorusGeometry(0.458, 0.018, 10, 48);
  geo.inner = new THREE.CylinderGeometry(0.335, 0.335, 0.18, 40, 1);
  geo.word = new THREE.CylinderGeometry(0.424, 0.424, 0.48, 24, 1, true, -0.3, 0.6);
  geo.capWord = new THREE.CylinderGeometry(0.464, 0.464, 0.56, 24, 1, true, -0.3, 0.6);
  geo.seam = new THREE.TorusGeometry(0.446, 0.006, 6, 48);

  const bulletPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.3, 0),
    new THREE.Vector2(0.32, 0.03),
    new THREE.Vector2(0.322, 0.56),
    new THREE.Vector2(0.318, 0.64),
    new THREE.Vector2(0.3, 0.7),
    new THREE.Vector2(0.26, 0.75),
    new THREE.Vector2(0.18, 0.785),
    new THREE.Vector2(0.09, 0.8),
    new THREE.Vector2(0.001, 0.81),
  ];
  const bullet = new THREE.LatheGeometry(bulletPts, 48);
  const pos = bullet.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    if (y > 0.3) {
      const side = 0.5 + 0.5 * (x / 0.322);
      const k = 0.34 + 0.66 * side;
      pos.setY(i, 0.3 + (y - 0.3) * k);
    }
  }
  bullet.computeVertexNormals();
  geo.bullet = bullet;

  geo.ready = true;
  return geo;
}

function gold() {
  if (!goldMat) {
    goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9a17b,
      metalness: 1,
      roughness: 0.23,
      envMapIntensity: 1.55,
    });
  }
  return goldMat;
}

function goldDark() {
  if (!goldDarkMat) {
    goldDarkMat = new THREE.MeshStandardMaterial({
      color: 0xa9714e,
      metalness: 1,
      roughness: 0.34,
      envMapIntensity: 1.2,
    });
  }
  return goldDarkMat;
}

function wordMaterial() {
  if (!wordMat) {
    const tex = wordmarkTexture();
    wordMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      roughness: 0.4,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  }
  return wordMat;
}

let seamMat = null;
function seamMaterial() {
  if (!seamMat) {
    seamMat = new THREE.MeshBasicMaterial({ color: 0x1c0209, transparent: true, opacity: 0.35 });
  }
  return seamMat;
}

function shadowTexture() {
  if (!shadowTex) {
    shadowTex = makeRadialTexture([
      [0, 'rgba(12,0,4,0.55)'],
      [0.45, 'rgba(12,0,4,0.28)'],
      [1, 'rgba(12,0,4,0)'],
    ]);
  }
  return shadowTex;
}

export function addContactShadow(parent, radius = 0.9, opacity = 0.7) {
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012;
  mesh.renderOrder = -1;
  parent.add(mesh);
  return mesh;
}

export function createLipstick(shade, opts = {}) {
  const g = geometries();
  const color = new THREE.Color(shade.color);
  const group = new THREE.Group();

  // Standard materials, not Physical: clearcoat + sheen roughly double the
  // fragment cost for a difference you cannot see at this size.
  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.22,
    metalness: 0.14,
    envMapIntensity: 1.45,
  });

  const capMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.18,
    metalness: 0.16,
    envMapIntensity: 1.55,
    transparent: true,
    opacity: 1,
  });

  const bulletMat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.bulletRoughness ?? 0.3,
    metalness: 0.05,
    envMapIntensity: 1.2,
  });

  const base = new THREE.Mesh(g.base, gold());
  base.position.y = 0.15;
  group.add(base);

  const body = new THREE.Mesh(g.body, bodyMat);
  body.position.y = 0.79;
  group.add(body);

  const ringBottom = new THREE.Mesh(g.ring, gold());
  ringBottom.rotation.x = Math.PI / 2;
  ringBottom.position.y = 0.315;
  group.add(ringBottom);

  const ringTop = new THREE.Mesh(g.ring, gold());
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 1.265;
  group.add(ringTop);

  const inner = new THREE.Mesh(g.inner, goldDark());
  inner.position.y = 1.2;
  group.add(inner);

  const word = new THREE.Mesh(g.word, wordMaterial());
  word.position.y = 0.8;
  group.add(word);

  const bulletGroup = new THREE.Group();
  bulletGroup.position.y = 1.27;
  const bullet = new THREE.Mesh(g.bullet, bulletMat);
  bulletGroup.add(bullet);
  group.add(bulletGroup);

  const capGroup = new THREE.Group();
  capGroup.position.y = 0.95;
  const cap = new THREE.Mesh(g.cap, capMat);
  capGroup.add(cap);
  const capRing = new THREE.Mesh(g.capRing, gold());
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = 0.02;
  capGroup.add(capRing);

  const capWordMat = wordMaterial().clone();
  capWordMat.transparent = true;
  const capWord = new THREE.Mesh(g.capWord, capWordMat);
  capWord.position.y = 0.6;
  capGroup.add(capWord);
  group.add(capGroup);

  // subtle dark line where cap meets body
  const seam = new THREE.Mesh(g.seam, seamMaterial());
  seam.rotation.x = Math.PI / 2;
  seam.position.y = 0.948;
  group.add(seam);

  const api = {
    group,
    shade,
    parts: { body, cap, bullet, bulletGroup, capGroup, base, inner, word, capWord, ringTop, ringBottom },
    setShade(next) {
      shade = next;
      const c = new THREE.Color(next.color);
      bodyMat.color.copy(c);
      capMat.color.copy(c);
      bulletMat.color.copy(c);
      api.shade = next;
    },
    setOpen(v) {
      const o = Math.max(0, Math.min(1, v));
      capGroup.position.y = 0.95 + o * 1.3;
      capGroup.position.x = o * 0.2;
      capGroup.rotation.z = o * 0.13;
      capGroup.rotation.x = o * 0.05;
      const fade = Math.max(0, Math.min(1, (o - 0.3) / 0.42));
      capMat.opacity = 1 - fade;
      capWordMat.opacity = 1 - fade;
      capGroup.visible = capMat.opacity > 0.02;
    },
    setTwist(v) {
      const t = Math.max(0, Math.min(1, v));
      bulletGroup.position.y = 1.27 + t * 0.55;
    },
    dispose() {
      bodyMat.dispose();
      capMat.dispose();
      bulletMat.dispose();
      capWordMat.dispose();
    },
  };

  api.setOpen(opts.open ?? 0);
  api.setTwist(opts.twist ?? 0);
  group.userData.lipstick = api;
  group.userData.shade = shade;
  return api;
}

/* A soft ground shadow for a product group. */
export function createGroundShadow(radius = 1.1, opacity = 0.55) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: shadowTexture(),
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.005;
  return mesh;
}
