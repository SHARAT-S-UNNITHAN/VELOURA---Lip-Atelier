import * as THREE from 'three';
import { createRenderer, createStudio, setSize, numberTexture, damp } from './studio.js';
import { createLipstick, createGroundShadow } from './lipstick.js';
import { shadeById } from '../data.js';

/* ═══════════════════════════════════════════════════════════════
   The Edit — a still life of real 3D lipsticks on cream plinths.
   ═══════════════════════════════════════════════════════════════ */

const LAYOUT = [
  { x: -5.55, h: 1.65, w: 1.02, d: 1.0, z: -0.7, shade: 'mauve-velvet', open: 0, twist: 0, num: 'N° 07', ry: 0.2 },
  { x: -4.2, h: 2.55, w: 1.12, d: 1.05, z: 0.25, shade: 'rose-petal', open: 1, twist: 0.86, num: 'N° 05', ry: -0.14 },
  { x: -2.35, h: 3.15, w: 1.18, d: 1.05, z: -0.35, shade: 'barely-blush', open: 1, twist: 0.95, num: 'N° 02', ry: 0.12 },
  { x: -0.35, h: 2.2, w: 1.0, d: 1.05, z: 0.45, shade: 'cherry-kiss', open: 0, twist: 0, num: 'N° 01', ry: -0.2 },
  { x: 1.55, h: 3.4, w: 1.28, d: 1.12, z: -0.45, shade: 'ruby-rouge', open: 1, twist: 0.84, num: 'N° 03', ry: 0.16 },
  { x: 3.55, h: 2.35, w: 1.0, d: 1.0, z: 0.2, shade: 'berry-noir', open: 0, twist: 0, num: 'N° 04', ry: -0.12 },
  { x: 5.35, h: 2.95, w: 1.12, d: 1.05, z: -0.6, shade: 'hot-flamingo', open: 1, twist: 1, num: 'N° 06', ry: 0.22 },
];

const MOBILE_LAYOUT = [
  { x: -2.35, h: 2.2, w: 1.0, d: 1.0, z: -0.5, shade: 'rose-petal', open: 1, twist: 0.86, num: 'N° 05', ry: -0.12 },
  { x: -1.15, h: 3.0, w: 1.05, d: 1.0, z: -0.2, shade: 'barely-blush', open: 1, twist: 0.95, num: 'N° 02', ry: 0.1 },
  { x: 0.05, h: 2.0, w: 1.0, d: 1.05, z: 0.35, shade: 'cherry-kiss', open: 0, twist: 0, num: 'N° 01', ry: -0.16 },
  { x: 1.25, h: 3.2, w: 1.1, d: 1.05, z: -0.35, shade: 'ruby-rouge', open: 1, twist: 0.84, num: 'N° 03', ry: 0.14 },
  { x: 2.4, h: 2.4, w: 1.0, d: 1.0, z: 0.2, shade: 'hot-flamingo', open: 1, twist: 1, num: 'N° 06', ry: -0.1 },
];

export function createEditScene(canvas, stage) {
  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-6, 6, 4.5, -4.5, 0.1, 80);
  camera.position.set(0, 4.4, 14);
  camera.lookAt(0, 3.3, 0);
  camera.userData.viewH = 9.6;

  const studio = createStudio(renderer, scene);

  const cream = new THREE.MeshStandardMaterial({
    color: 0xc9ab8b,
    roughness: 0.56,
    metalness: 0.04,
    envMapIntensity: 0.9,
  });
  const creamTop = new THREE.MeshStandardMaterial({
    color: 0xe3cfb0,
    roughness: 0.48,
    metalness: 0.04,
    envMapIntensity: 0.95,
  });

  const sceneRoot = new THREE.Group();
  scene.add(sceneRoot);

  let items = [];
  let pickTargets = [];
  let hovered = -1;
  let pointerDirty = false;
  let pointerActive = false;
  let onHover = null;
  let onSelect = null;
  let visible = false;
  let running = false;
  let raf = 0;
  let last = performance.now();
  let lastRender = 0;
  const MIN_FRAME = 1000 / 45;
  let time = 0;
  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  let camBaseY = 4.4;
  let lookY = 3.3;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const proj = new THREE.Vector3();

  function build(layout, mobile) {
    // clear old
    items.forEach((it) => {
      sceneRoot.remove(it.root);
      it.lip.dispose();
      it.pedestalGeo?.dispose();
      it.topGeo?.dispose();
      it.numberGeo?.dispose();
      it.numberMat?.map?.dispose();
      it.numberMat?.dispose();
      it.shadowGeo?.dispose();
      it.shadowMat?.dispose();
      it.lipShadowGeo?.dispose();
      it.lipShadowMat?.dispose();
    });
    items = [];
    pickTargets = [];

    layout.forEach((cfg, index) => {
      const root = new THREE.Group();
      root.position.set(cfg.x, 0, cfg.z);

      const shade = shadeById(cfg.shade);

      const pedGeo = new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d);
      const ped = new THREE.Mesh(pedGeo, cream);
      ped.position.y = cfg.h / 2;
      root.add(ped);

      const topGeo = new THREE.BoxGeometry(cfg.w + 0.07, 0.06, cfg.d + 0.07);
      const top = new THREE.Mesh(topGeo, creamTop);
      top.position.y = cfg.h - 0.02;
      root.add(top);

      // number on the front face
      const tex = numberTexture(cfg.num);
      const numberMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      });
      const numberGeo = new THREE.PlaneGeometry(Math.min(cfg.w * 0.85, 1.15), 0.28);
      const number = new THREE.Mesh(numberGeo, numberMat);
      number.position.set(0, cfg.h * 0.42, cfg.d / 2 + 0.008);
      root.add(number);

      // floor shadow
      const shadow = createGroundShadow(cfg.w * 0.72, 0.5);
      shadow.position.y = 0.008;
      root.add(shadow);

      // product
      const lip = createLipstick(shade, { open: cfg.open, twist: cfg.twist });
      const scale = mobile ? 0.78 : 0.96;
      lip.group.position.set(0, cfg.h + 0.03, 0.02);
      lip.group.rotation.y = cfg.ry;
      lip.group.scale.setScalar(scale);
      lip.group.userData.index = index;
      root.add(lip.group);

      const lipShadow = createGroundShadow(0.55, 0.4);
      lipShadow.position.y = cfg.h + 0.008;
      lipShadow.position.z = 0.02;
      root.add(lipShadow);

      sceneRoot.add(root);
      items.push({
        cfg, shade, root, lip, scale,
        baseY: cfg.h + 0.03,
        baseRy: cfg.ry,
        hoverT: 0,
        pedestalGeo: pedGeo,
        topGeo,
        numberGeo,
        numberMat,
        shadowGeo: shadow.geometry,
        shadowMat: shadow.material,
        lipShadowGeo: lipShadow.geometry,
        lipShadowMat: lipShadow.material,
      });
      pickTargets.push(lip.group);
    });
  }

  function applyLayout() {
    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || window.innerHeight;
    const aspect = w / h;
    const mobile = aspect < 0.98;
    if (mobile) {
      camera.userData.viewH = 8.4;
      camBaseY = 4.1;
      lookY = 3.0;
      camera.position.set(0, camBaseY, 14);
      camera.lookAt(0, lookY, 0);
      build(MOBILE_LAYOUT, true);
    } else {
      camera.userData.viewH = 8.8;
      camBaseY = 4.3;
      lookY = 3.15;
      camera.position.set(0, camBaseY, 14);
      camera.lookAt(0, lookY, 0);
      build(LAYOUT, false);
    }
    setSize(renderer, camera, w, h);
    camera.updateMatrixWorld(true);
    renderer.render(scene, camera);
  }

  function findIndex(obj) {
    let o = obj;
    while (o) {
      if (o.userData && typeof o.userData.index === 'number') return o.userData.index;
      o = o.parent;
    }
    return -1;
  }

  function emit(index) {
    if (index === hovered) {
      if (index >= 0 && onHover) {
        const it = items[index];
        const pos = screenPos(it);
        onHover(index, pos);
      }
      return;
    }
    hovered = index;
    if (onHover) {
      if (index < 0) onHover(-1, null);
      else onHover(index, screenPos(items[index]));
    }
  }

  function screenPos(it) {
    proj.set(it.cfg.x, it.cfg.h + 2.6, it.cfg.z + 0.2);
    proj.project(camera);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    return {
      x: (proj.x * 0.5 + 0.5) * w,
      y: (-proj.y * 0.5 + 0.5) * h,
    };
  }

  function onPointerMove(e) {
    const r = canvas.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    py = ((e.clientY - r.top) / r.height - 0.5) * 2;
    ndc.set(px, -py);
    pointerActive = true;
    pointerDirty = true;
  }

  function onPointerDown(e) {
    onPointerMove(e);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(pickTargets, true)[0];
    const idx = hit ? findIndex(hit.object) : -1;
    if (idx >= 0 && onSelect) onSelect(idx);
  }

  function onPointerLeave() {
    pointerActive = false;
    pointerDirty = true;
    emit(-1);
  }

  function tick(now) {
    if (!visible) { running = false; return; }
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (now - lastRender < MIN_FRAME) return;
    lastRender = now;
    time += dt;

    tx = damp(tx, px, 2.2, dt);
    ty = damp(ty, py, 2.2, dt);
    camera.position.x = tx * 0.28;
    camera.position.y = camBaseY - ty * 0.18;
    camera.lookAt(0, lookY, 0);

    if (pointerActive && pointerDirty) {
      pointerDirty = false;
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickTargets, true)[0];
      emit(hit ? findIndex(hit.object) : -1);
    }

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      it.hoverT = damp(it.hoverT, hovered === i ? 1 : 0, 7, dt);
      const s = it.scale * (1 + it.hoverT * 0.055);
      it.lip.group.scale.setScalar(s);
      it.lip.group.rotation.y = it.baseRy + it.hoverT * 0.28 + Math.sin(time * 0.5 + i) * 0.012;
      it.lip.group.position.y = it.baseY + it.hoverT * 0.04 + Math.sin(time * 0.7 + i * 1.3) * 0.006;
    }

    // keep the card following the hovered product
    if (hovered >= 0 && onHover) onHover(hovered, screenPos(items[hovered]));

    renderer.render(scene, camera);
  }

  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
  canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('resize', applyLayout, { passive: true });

  applyLayout();

  return {
    setVisible(v) {
      visible = v;
      if (v) {
        last = performance.now();
        lastRender = 0;
        renderer.render(scene, camera);
        if (!running) { running = true; raf = requestAnimationFrame(tick); }
      } else {
        running = false;
        cancelAnimationFrame(raf);
        emit(-1);
      }
    },
    setHoverCallback(fn) { onHover = fn; },
    setSelectCallback(fn) { onSelect = fn; },
    get shade() { return hovered >= 0 ? items[hovered].shade : null; },
    get index() { return hovered; },
    resize: applyLayout,
    dispose() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', applyLayout);
      items.forEach((it) => it.lip.dispose());
      studio.dispose();
      renderer.dispose();
    },
  };
}
