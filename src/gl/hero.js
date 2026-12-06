import * as THREE from 'three';
import gsap from 'gsap';
import { createRenderer, createStudio, setSize, makeRadialTexture, damp } from './studio.js';
import { createLipstick, createGroundShadow } from './lipstick.js';
import { SHADES } from '../data.js';

export function createHeroScene(canvas, section) {
  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 2.0, 7.7);
  camera.lookAt(0, 1.65, 0);

  const studio = createStudio(renderer, scene);

  /* ── backdrop glow ────────────────────────────────────────── */
  const glowTex = makeRadialTexture([
    [0, 'rgba(255,150,165,0.55)'],
    [0.5, 'rgba(255,90,125,0.16)'],
    [1, 'rgba(255,80,120,0)'],
  ]);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 7),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.8,
    })
  );
  glow.position.set(0, 2.1, -2.6);
  scene.add(glow);

  /* ── pedestals ────────────────────────────────────────────── */
  const pedestal = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({
    color: 0xf0d2c8,
    roughness: 0.2,
    metalness: 0.22,
    envMapIntensity: 1.4,
  });
  const goldRim = new THREE.MeshStandardMaterial({
    color: 0xd9a17b, metalness: 1, roughness: 0.22, envMapIntensity: 1.5,
  });

  const tiers = [
    { r: 1.06, h: 0.07, y: 0.035 },
    { r: 0.92, h: 0.11, y: 0.1 },
    { r: 0.76, h: 0.08, y: 0.185 },
  ];
  tiers.forEach((t) => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r + 0.01, t.h, 48), stone);
    disc.position.y = t.y;
    pedestal.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(t.r + 0.005, 0.012, 8, 48), goldRim);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = t.y + t.h / 2;
    pedestal.add(rim);
  });
  const pedShadow = createGroundShadow(1.9, 0.55);
  pedShadow.position.y = 0.001;
  pedestal.add(pedShadow);
  scene.add(pedestal);

  const pedestalTop = 0.225;

  /* ── central lipstick ─────────────────────────────────────── */
  const central = createLipstick(SHADES[0], { open: 1, twist: 0.86 });
  central.group.position.set(0, pedestalTop, 0.2);
  central.group.rotation.y = -0.16;
  central.group.rotation.z = -0.02;
  central.group.scale.setScalar(0.86);
  scene.add(central.group);

  /* ── fan of shades ────────────────────────────────────────── */
  const fanGroup = new THREE.Group();
  scene.add(fanGroup);
  const fans = [];
  const slots = [
    { x: -2.9, y: 0.55, z: -1.2, rz: 0.3, ry: 0.55, s: 0.52 },
    { x: -3.55, y: 0.95, z: -2.0, rz: 0.26, ry: 0.62, s: 0.46 },
    { x: -4.15, y: 0.42, z: -2.8, rz: 0.34, ry: 0.7, s: 0.4 },
    { x: 2.9, y: 0.55, z: -1.2, rz: -0.3, ry: -0.55, s: 0.52 },
    { x: 3.55, y: 0.95, z: -2.0, rz: -0.26, ry: -0.62, s: 0.46 },
    { x: 4.15, y: 0.42, z: -2.8, rz: -0.34, ry: -0.7, s: 0.4 },
  ];
  for (let i = 0; i < 6; i++) {
    const lip = createLipstick(SHADES[(i + 1) % SHADES.length], { open: 0, twist: 0 });
    const s = slots[i];
    lip.group.userData.slot = s;
    lip.group.userData.base = { x: s.x, y: s.y, z: s.z };
    lip.group.position.set(s.x, s.y, s.z);
    lip.group.rotation.set(0, s.ry, s.rz);
    lip.group.scale.setScalar(s.s);
    fanGroup.add(lip.group);
    fans.push(lip);
  }

  let current = 0;
  let visible = false;
  let running = false;
  let raf = 0;
  let last = performance.now();
  let lastRender = 0;
  const MIN_FRAME = 1000 / 45;
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let introDone = false;
  let centralScale = 0.86;
  const look = new THREE.Vector3(0, 1.65, 0);
  central.group.userData.lift = 0;
  central.group.userData.rotBase = -0.16;

  function applyShade(index, animate = true) {
    current = ((index % SHADES.length) + SHADES.length) % SHADES.length;
    const shade = SHADES[current];
    central.setShade(shade);
    fans.forEach((lip, i) => {
      lip.setShade(SHADES[(current + 1 + i) % SHADES.length]);
    });
    if (animate) {
      gsap.killTweensOf(central.group.scale);
      gsap.fromTo(
        central.group.scale,
        { x: centralScale * 0.9, y: centralScale * 0.9, z: centralScale * 0.9 },
        { x: centralScale, y: centralScale, z: centralScale, duration: 1.15, ease: 'elastic.out(1, 0.45)' }
      );
      gsap.fromTo(
        central.group.userData,
        { rotBase: -0.55 },
        { rotBase: -0.16, duration: 1.1, ease: 'power3.out' }
      );
      fans.forEach((lip, i) => {
        const s = lip.group.userData.slot;
        gsap.fromTo(
          lip.group.position,
          { y: s.y + 0.18 },
          { y: s.y, duration: 0.9, ease: 'power3.out', delay: i * 0.03 }
        );
      });
    }
    return shade;
  }

  function layout() {
    const w = section.clientWidth || window.innerWidth;
    const h = section.clientHeight || window.innerHeight;
    const aspect = w / h;
    const mobile = aspect < 0.92;

    if (mobile) {
      camera.position.set(0, 2.2, 10.4);
      look.set(0, 1.62, 0);
      camera.lookAt(look);
      centralScale = 0.74;
      central.group.scale.setScalar(centralScale);
      central.group.position.set(0, pedestalTop, 0.1);
      const mSlots = [
        { x: -1.45, y: 0.7, z: -1.1, rz: 0.3, ry: 0.6, s: 0.42 },
        { x: -2.0, y: 1.05, z: -1.8, rz: 0.26, ry: 0.7, s: 0.37 },
        { x: -2.45, y: 0.42, z: -2.5, rz: 0.34, ry: 0.8, s: 0.33 },
        { x: 1.45, y: 0.66, z: -1.1, rz: -0.3, ry: -0.6, s: 0.42 },
        { x: 2.0, y: 1.0, z: -1.8, rz: -0.26, ry: -0.7, s: 0.37 },
        { x: 2.45, y: 0.4, z: -2.5, rz: -0.34, ry: -0.8, s: 0.33 },
      ];
      fans.forEach((lip, i) => {
        const s = mSlots[i];
        lip.group.userData.slot = s;
        lip.group.userData.base = { x: s.x, y: s.y, z: s.z };
        lip.group.position.set(s.x, s.y, s.z);
        lip.group.rotation.set(0, s.ry, s.rz);
        lip.group.scale.setScalar(s.s);
      });
    } else {
      camera.position.set(0, 2.0, 7.7);
      look.set(0, 1.65, 0);
      camera.lookAt(look);
      centralScale = 0.86;
      central.group.scale.setScalar(centralScale);
      central.group.position.set(0, pedestalTop, 0.2);
      fans.forEach((lip, i) => {
        const s = slots[i];
        lip.group.userData.slot = s;
        lip.group.userData.base = { x: s.x, y: s.y, z: s.z };
        lip.group.position.set(s.x, s.y, s.z);
        lip.group.rotation.set(0, s.ry, s.rz);
        lip.group.scale.setScalar(s.s);
      });
    }
    setSize(renderer, camera, w, h);
    camera.userData.baseY = camera.position.y;
  }

  function onPointer(e) {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  }

  function tick(now) {
    if (!visible) { running = false; return; }
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Cap at ~45fps: the eye can't tell on a slow drift, the GPU can.
    if (now - lastRender < MIN_FRAME) return;
    lastRender = now;

    targetX = damp(targetX, pointerX, 3.2, dt);
    targetY = damp(targetY, pointerY, 3.2, dt);

    camera.position.x = targetX * 0.34;
    camera.position.y = (camera.userData.baseY || 2.0) - targetY * 0.16;
    camera.lookAt(look);

    fanGroup.rotation.y = targetX * 0.05;
    fanGroup.rotation.x = targetY * 0.02;
    central.group.rotation.y = central.group.userData.rotBase + targetX * 0.1;
    central.group.position.y = pedestalTop + central.group.userData.lift + Math.sin(now * 0.0011) * 0.018;

    glow.position.x = targetX * 0.2;
    glow.position.y = 2.1 - targetY * 0.12;

    renderer.render(scene, camera);
  }

  function setVisible(v) {
    visible = v;
    if (v) {
      last = performance.now();
      lastRender = 0;
      if (!running) { running = true; raf = requestAnimationFrame(tick); }
    } else {
      running = false;
      cancelAnimationFrame(raf);
    }
    if (v && !introDone) {
      introDone = true;
      central.group.userData.lift = -1.4;
      gsap.to(central.group.userData, { lift: 0, duration: 1.7, ease: 'power4.out', delay: 0.15 });
      fans.forEach((lip, i) => {
        const s = lip.group.userData.slot;
        lip.group.position.y = s.y - 1.1;
        gsap.to(lip.group.position, { y: s.y, duration: 1.5, ease: 'power4.out', delay: 0.25 + i * 0.05 });
      });
    }
  }

  function resize() {
    layout();
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });

  layout();
  camera.userData.baseY = camera.position.y;

  // first paint; the loop starts when the section becomes visible
  renderer.render(scene, camera);

  return {
    setShade: applyShade,
    get index() { return current; },
    get shade() { return SHADES[current]; },
    setVisible,
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      fans.forEach((f) => f.dispose());
      central.dispose();
      studio.dispose();
      renderer.dispose();
    },
  };
}
