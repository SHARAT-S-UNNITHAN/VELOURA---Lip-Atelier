import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ── Renderer ─────────────────────────────────────────────────── */
export function createRenderer(canvas, opts = {}) {
  const dpr = window.devicePixelRatio || 1;
  // MSAA is wasted above ~1.5x DPR — the extra pixels already smooth edges.
  const antialias = dpr < 1.5;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias,
    stencil: false,
    powerPreference: 'high-performance',
    ...opts,
  });
  // Cap the backing store: 2x on a full-screen canvas quadruples fragment cost.
  const cap = window.innerWidth < 900 ? 1.35 : 1.6;
  renderer.setPixelRatio(Math.min(dpr, cap));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

/* ── Studio environment + lights ──────────────────────────────── */
export function createStudio(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new RoomEnvironment();
  const envRT = pmrem.fromScene(envScene, 0.045);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.0;

  // Three lights is enough once the PMREM environment is doing the fill.
  // Each extra light costs every fragment of every material, every frame.
  const key = new THREE.DirectionalLight(0xfff1e4, 3.05);
  key.position.set(4.5, 7, 6);
  const rim = new THREE.DirectionalLight(0xff7f9e, 1.7);
  rim.position.set(-5, 3.5, -4);
  const hemi = new THREE.HemisphereLight(0xffe8dc, 0x350512, 0.55);
  scene.add(key, rim, hemi);

  return {
    env: envRT.texture,
    dispose() {
      envRT.dispose();
      pmrem.dispose();
    },
  };
}

/* ── Canvas helpers ───────────────────────────────────────────── */
export function makeRadialTexture(stops = [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [p, col] of stops) g.addColorStop(p, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let wordTex = null;
export function wordmarkTexture() {
  if (wordTex) return wordTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 512);
  ctx.fillStyle = 'rgba(255, 243, 232, 0.85)';
  ctx.font = '600 30px "Bodoni Moda", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const word = 'VELOURA';
  for (let i = 0; i < word.length; i++) {
    ctx.fillText(word[i], 64, 42 + i * 65);
  }
  wordTex = new THREE.CanvasTexture(c);
  wordTex.colorSpace = THREE.SRGBColorSpace;
  wordTex.anisotropy = 4;
  return wordTex;
}

let petalTex = null;
export function petalTexture() {
  if (petalTex) return petalTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  const g = ctx.createLinearGradient(20, 10, 110, 120);
  g.addColorStop(0, 'rgba(255, 214, 214, 0.98)');
  g.addColorStop(0.45, 'rgba(238, 150, 165, 0.95)');
  g.addColorStop(1, 'rgba(150, 35, 62, 0.9)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(64, 6);
  ctx.bezierCurveTo(112, 24, 120, 74, 64, 122);
  ctx.bezierCurveTo(8, 74, 16, 24, 64, 6);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = 'screen';
  const s = ctx.createRadialGradient(48, 38, 0, 48, 38, 52);
  s.addColorStop(0, 'rgba(255,255,255,0.4)');
  s.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = s;
  ctx.fillRect(0, 0, 128, 128);
  petalTex = new THREE.CanvasTexture(c);
  petalTex.colorSpace = THREE.SRGBColorSpace;
  return petalTex;
}

export function numberTexture(text) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = 'rgba(92, 72, 48, 0.55)';
  ctx.font = 'italic 500 46px "Bodoni Moda", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ── Small utilities ──────────────────────────────────────────── */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function setSize(renderer, camera, w, h) {
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  if (camera.isPerspectiveCamera) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  } else if (camera.isOrthographicCamera) {
    const viewH = camera.userData.viewH || 9;
    const viewW = viewH * (w / h);
    camera.left = -viewW / 2;
    camera.right = viewW / 2;
    camera.top = viewH / 2;
    camera.bottom = -viewH / 2;
    camera.updateProjectionMatrix();
  }
}
