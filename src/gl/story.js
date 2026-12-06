import * as THREE from 'three';
import gsap from 'gsap';
import { createRenderer, createStudio, setSize, petalTexture, lerp, clamp, easeInOut, damp } from './studio.js';
import { createLipstick } from './lipstick.js';
import { SHADES } from '../data.js';

/* ═══════════════════════════════════════════════════════════════
   One fixed canvas carries the whole "inside" story and the swirl.
   Every scroll value writes a pose; the scene only reads numbers.
   ═══════════════════════════════════════════════════════════════ */

const POSES = [
  { x: -1.06, y: 0.0, z: 0.0, ry: -0.62, rz: -0.12, open: 0.0, twist: 0.0, scale: 1.0 },
  { x: -1.06, y: 0.02, z: 0.0, ry: 0.06, rz: 0.07, open: 1.0, twist: 0.24, scale: 1.0 },
  { x: -1.02, y: 0.0, z: 0.0, ry: 0.56, rz: 0.12, open: 1.0, twist: 1.0, scale: 1.0 },
  { x: -1.0, y: 0.0, z: 0.0, ry: 0.98, rz: -0.05, open: 1.0, twist: 0.86, scale: 1.0 },
];

export function createStoryScene(canvas) {
  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 1.55, 6.7);
  const look = new THREE.Vector3(0, 1.38, 0);
  camera.lookAt(look);

  const studio = createStudio(renderer, scene);

  /* ── rose-gold arch ───────────────────────────────────────── */
  const archGroup = new THREE.Group();
  const archMat = new THREE.MeshStandardMaterial({
    color: 0xe2b493,
    metalness: 1,
    roughness: 0.28,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 0.62,
  });
  const archOuter = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.014, 8, 100, Math.PI), archMat);
  archOuter.position.set(0, 1.16, 0);
  archGroup.add(archOuter);

  const archInnerMat = archMat.clone();
  archInnerMat.opacity = 0.24;
  const archInner = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.01, 8, 100, Math.PI), archInnerMat);
  archInner.position.set(0, 1.16, 0);
  archGroup.add(archInner);

  const legGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.18, 8);
  [-1.52, 1.52].forEach((x) => {
    const leg = new THREE.Mesh(legGeo, archMat);
    leg.position.set(x, 0.59, 0);
    archGroup.add(leg);
    const leg2 = new THREE.Mesh(legGeo, archInnerMat);
    leg2.position.set(x * 0.894, 0.58, 0);
    archGroup.add(leg2);
  });
  archGroup.position.set(-1.05, 0, -1.7);
  scene.add(archGroup);

  /* ── the lipstick ─────────────────────────────────────────── */
  const lip = createLipstick(SHADES[2], { open: 0, twist: 0 });
  const group = lip.group;
  group.position.set(POSES[0].x, 0, 0);
  scene.add(group);
  group.userData.baseRy = POSES[0].ry;
  group.userData.baseY = 0;

  /* ── petal field ──────────────────────────────────────────── */
  const PETALS = 84;
  const petalGeo = new THREE.PlaneGeometry(0.16, 0.2);
  const petalMat = new THREE.MeshStandardMaterial({
    map: petalTexture(),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    roughness: 0.55,
    metalness: 0,
    emissive: new THREE.Color(0x4a0a1c),
    emissiveIntensity: 0.25,
    opacity: 0.92,
  });
  const petals = new THREE.InstancedMesh(petalGeo, petalMat, PETALS);
  petals.frustumCulled = false;
  scene.add(petals);

  const petalData = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < PETALS; i++) {
    petalData.push({
      x: rnd(-3.4, 3.4),
      y: rnd(-0.4, 4.6),
      z: rnd(-2.4, 1.4),
      radius: rnd(0.7, 2.7),
      angle: rnd(0, Math.PI * 2),
      speed: rnd(0.18, 0.6),
      spin: rnd(-1.6, 1.6),
      rx: rnd(0, Math.PI * 2),
      ry: rnd(0, Math.PI * 2),
      rz: rnd(0, Math.PI * 2),
      drift: rnd(0.05, 0.35),
      phase: rnd(0, Math.PI * 2),
      scale: rnd(0.6, 1.5),
    });
  }
  const dummy = new THREE.Object3D();

  /* ── S-ribbon ─────────────────────────────────────────────── */
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.35, 2.95, 0.35),
      new THREE.Vector3(-0.85, 2.62, 0.15),
      new THREE.Vector3(-1.18, 2.08, -0.35),
      new THREE.Vector3(-0.45, 1.62, 0.45),
      new THREE.Vector3(0.85, 1.24, 0.25),
      new THREE.Vector3(1.06, 0.78, -0.42),
      new THREE.Vector3(0.2, 0.42, 0.46),
      new THREE.Vector3(-0.92, 0.02, 0.1),
      new THREE.Vector3(-1.1, -0.5, -0.25),
    ],
    false,
    'centripetal',
    0.5
  );

  const SEG = 420;
  const positions = [];
  const uvs = [];
  const indices = [];
  const up = new THREE.Vector3(0, 1, 0);
  const tan = new THREE.Vector3();
  const bin = new THREE.Vector3();

  for (let i = 0; i <= SEG; i++) {
    const t = i / SEG;
    const p = curve.getPointAt(t);
    curve.getTangentAt(t, tan).normalize();
    bin.crossVectors(tan, up);
    if (bin.lengthSq() < 1e-5) bin.set(1, 0, 0);
    bin.normalize();
    bin.applyAxisAngle(tan, t * Math.PI * 2.35 + 0.5);
    const w = 0.145 + 0.032 * Math.sin(t * Math.PI * 6);
    positions.push(p.x + bin.x * w, p.y + bin.y * w, p.z + bin.z * w);
    positions.push(p.x - bin.x * w, p.y - bin.y * w, p.z - bin.z * w);
    uvs.push(0, t * 4, 1, t * 4);
    if (i < SEG) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const ribbonGeo = new THREE.BufferGeometry();
  ribbonGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  ribbonGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  ribbonGeo.setIndex(indices);
  ribbonGeo.computeVertexNormals();
  ribbonGeo.setDrawRange(0, 0);

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xa80f2d,
    roughness: 0.2,
    metalness: 0.3,
    envMapIntensity: 1.8,
    side: THREE.DoubleSide,
  });
  const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbon.position.set(0, 0.12, 0);
  ribbon.visible = false;
  scene.add(ribbon);

  // a soft glow behind the swirl
  const swirlGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 7),
    new THREE.MeshBasicMaterial({
      color: 0xff5f85,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  swirlGlow.position.set(0, 1.5, -2.6);
  swirlGlow.visible = false;
  scene.add(swirlGlow);

  /* ── state ────────────────────────────────────────────────── */
  let mode = 'inside';
  let visible = false;
  let running = false;
  let raf = 0;
  let last = performance.now();
  let lastRender = 0;
  const MIN_FRAME = 1000 / 45;
  let time = 0;
  let insideProgress = 0;
  let ribbonReveal = 0;
  let morphing = false;
  let spin = 0;
  let isMobile = false;
  let hoverX = 0;
  let hoverY = 0;
  let tx = 0;
  let ty = 0;

  function setShade(shade) {
    lip.setShade(shade);
  }

  function applyInside(p) {
    const local = clamp(p, 0, 1) * 3;
    const i = Math.min(2, Math.floor(local));
    const f = clamp(local - i, 0, 1);
    const e = easeInOut(f);
    const a = POSES[i];
    const b = POSES[i + 1];
    const mobile = isMobile;
    const baseX = mobile ? 0 : lerp(a.x, b.x, e);
    const baseY = (mobile ? 0.42 : 0) + lerp(a.y, b.y, e);
    const baseZ = lerp(a.z, b.z, e);
    const ry = lerp(a.ry, b.ry, e);
    const rz = lerp(a.rz, b.rz, e);
    const scale = (mobile ? 0.82 : 1) * lerp(a.scale, b.scale, e);

    group.position.set(baseX, baseY, baseZ);
    group.rotation.set(0, ry, rz);
    group.scale.setScalar(scale);
    group.userData.baseRy = ry;
    group.userData.baseY = baseY;
    lip.setOpen(lerp(a.open, b.open, e));
    lip.setTwist(lerp(a.twist, b.twist, e));
    group.updateMatrixWorld(true);
  }

  function setProgress(p) {
    insideProgress = p;
    if (mode === 'inside' && !morphing) applyInside(p);
  }

  function setRibbon(p) {
    ribbonReveal = clamp(p, 0, 1);
    const count = Math.floor(indices.length * ribbonReveal);
    ribbonGeo.setDrawRange(0, count);
  }

  function setMode(next) {
    if (next === mode) return;
    if (next === 'ribbon') {
      mode = 'ribbon';
      archGroup.visible = false;
      ribbon.visible = true;
      swirlGlow.visible = true;
      lip.setOpen(0);
      lip.setTwist(0);
      morphing = true;
      const from = {
        x: group.position.x,
        y: group.position.y,
        z: group.position.z,
        ry: group.rotation.y,
        rz: group.rotation.z,
        scale: group.scale.x,
      };
      const target = { x: 0, y: 0.55, z: 0.15, ry: from.ry + Math.PI * 0.6, rz: 0, scale: 0.82 };
      gsap.killTweensOf(from);
      gsap.to(from, {
        ...target,
        duration: 1.05,
        ease: 'power3.inOut',
        onUpdate: () => {
          group.position.set(from.x, from.y, from.z);
          group.rotation.set(0, from.ry, from.rz);
          group.scale.setScalar(from.scale);
          group.updateMatrixWorld(true);
        },
        onComplete: () => {
          morphing = false;
          spin = 0;
          group.userData.spinBase = group.rotation.y;
        },
      });
    } else {
      mode = 'inside';
      morphing = false;
      gsap.killTweensOf(group.position);
      archGroup.visible = true;
      ribbon.visible = false;
      swirlGlow.visible = false;
      applyInside(insideProgress);
    }
  }

  function layout() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const aspect = w / h;
    isMobile = aspect < 0.95;
    if (isMobile) {
      camera.position.set(0, 1.6, 8.4);
      look.set(0, 1.5, 0);
      archGroup.scale.setScalar(0.85);
      archGroup.position.set(0, 0.2, -1.9);
    } else {
      camera.position.set(0, 1.55, 6.7);
      look.set(0, 1.38, 0);
      archGroup.scale.setScalar(1);
      archGroup.position.set(-1.05, 0, -1.7);
    }
    camera.lookAt(look);
    setSize(renderer, camera, w, h);
    if (mode === 'inside' && !morphing) applyInside(insideProgress);
  }

  function updatePetals(dt) {
    const vortex = mode === 'ribbon';
    for (let i = 0; i < PETALS; i++) {
      const p = petalData[i];
      if (vortex) {
        p.angle += dt * (0.35 + p.speed * 0.4);
        p.y -= dt * (0.22 + p.speed * 0.5);
        if (p.y < -0.3) p.y = 4.6;
        const r = p.radius;
        dummy.position.set(Math.cos(p.angle) * r, p.y, Math.sin(p.angle) * r * 0.55 - 0.2);
        dummy.rotation.set(p.rx + time * 0.5, p.ry + p.angle, p.rz);
      } else {
        p.y -= dt * p.speed * 0.6;
        if (p.y < -0.5) p.y = 4.6;
        dummy.position.set(
          p.x + Math.sin(time * 0.4 + p.phase) * p.drift,
          p.y,
          p.z + Math.cos(time * 0.32 + p.phase) * p.drift * 0.6
        );
        dummy.rotation.set(p.rx + time * 0.25, p.ry + time * 0.2, p.rz + time * 0.15);
      }
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      petals.setMatrixAt(i, dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
  }

  function tick(now) {
    if (!visible) { running = false; return; }
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (now - lastRender < MIN_FRAME) return;
    lastRender = now;
    time += dt;

    tx = damp(tx, hoverX, 2.4, dt);
    ty = damp(ty, hoverY, 2.4, dt);

    updatePetals(dt);

    if (mode === 'inside' && !morphing) {
      group.rotation.y = group.userData.baseRy + Math.sin(time * 0.55) * 0.03 + tx * 0.08;
      group.position.y = group.userData.baseY + Math.sin(time * 0.9) * 0.015 - ty * 0.03;
      camera.position.x = tx * 0.16;
      camera.position.y = (isMobile ? 1.6 : 1.55) - ty * 0.1;
      camera.lookAt(look);
    } else if (mode === 'ribbon' && !morphing) {
      spin += dt;
      group.rotation.y = (group.userData.spinBase ?? 0.3) + spin * 0.55;
      group.position.y = 0.55 + Math.sin(time * 0.8) * 0.03;
      ribbon.rotation.y = Math.sin(time * 0.25) * 0.04;
      camera.position.x = tx * 0.2;
      camera.position.y = 1.5 - ty * 0.1;
      camera.lookAt(look);
    }

    renderer.render(scene, camera);
  }

  function onPointer(e) {
    hoverX = (e.clientX / window.innerWidth - 0.5) * 2;
    hoverY = (e.clientY / window.innerHeight - 0.5) * 2;
  }

  const proj = new THREE.Vector3();
  function project(x, y, z) {
    group.updateMatrixWorld(true);
    proj.set(x, y, z);
    group.localToWorld(proj);
    proj.project(camera);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    return {
      x: (proj.x * 0.5 + 0.5) * w,
      y: (-proj.y * 0.5 + 0.5) * h,
      visible: proj.z < 1,
    };
  }

  function setVisible(v) {
    visible = v;
    if (v) {
      last = performance.now();
      lastRender = 0;
      renderer.render(scene, camera);
      if (!running) { running = true; raf = requestAnimationFrame(tick); }
    } else {
      running = false;
      cancelAnimationFrame(raf);
    }
  }

  window.addEventListener('resize', layout, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });

  layout();
  applyInside(0);

  return {
    setProgress,
    setRibbon,
    setMode,
    setShade,
    setVisible,
    project,
    resize: layout,
    get mode() { return mode; },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onPointer);
      lip.dispose();
      studio.dispose();
      renderer.dispose();
      ribbonGeo.dispose();
      ribbonMat.dispose();
      petalGeo.dispose();
      petalMat.dispose();
      archMat.dispose();
      archInnerMat.dispose();
    },
  };
}
