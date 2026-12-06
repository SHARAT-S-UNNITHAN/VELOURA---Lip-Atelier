import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SHADES } from './data.js';

gsap.registerPlugin(ScrollTrigger);

import { initScroll } from './ui/scroll.js';
import { initNav } from './ui/nav.js';
import { initCursor } from './ui/cursor.js';
import { initBag } from './ui/bag.js';
import { initReveals } from './ui/reveal.js';
import { runPreloader } from './ui/preloader.js';
import { toast } from './ui/toast.js';

import { createHeroScene } from './gl/hero.js';
import { createStoryScene } from './gl/story.js';
import { createEditScene } from './gl/edit.js';
import { prerenderShades } from './gl/prerender.js';

import { initHero } from './sections/hero.js';
import { initInside } from './sections/inside.js';
import { initMuse } from './sections/muse.js';
import { initFilm } from './sections/film.js';
import { initSwatch } from './sections/swatch.js';
import { initReels } from './sections/reels.js';
import { initViewer } from './sections/viewer.js';
import { initFinder } from './sections/finder.js';
import { initEdit } from './sections/edit.js';

/* ═══════════════════════════════════════════════════════════════
   VELOURA — boot sequence
   Designed & built by Sharat S Unnithan
   ═══════════════════════════════════════════════════════════════ */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const { lenis, scrollTo, lock, unlock } = initScroll(reduced);
const bag = initBag({ lock, unlock });

initNav({ scrollTo });
initCursor();

/* ── HUD ─────────────────────────────────────────────────────── */
const hudShade = document.getElementById('hud-shade');
function setHud(shade, twist = 0) {
  if (!hudShade || !shade) return;
  hudShade.textContent = `Shade ${shade.no}/08 · Twist ${String(Math.round(twist)).padStart(3, '0')}°`;
}

/* ── hero ────────────────────────────────────────────────────── */
const heroSection = document.getElementById('sale');
const heroCanvas = document.getElementById('hero-canvas');
const heroScene = createHeroScene(heroCanvas, heroSection);
const hero = initHero({
  scene: heroScene,
  onShade: (shade) => setHud(shade, 0),
});

/* ── story (inside + ribbon share one fixed canvas) ─────────── */
const storyCanvas = document.getElementById('story-canvas');
const story = createStoryScene(storyCanvas);
const inside = initInside({
  scene: story,
  scrollTo,
  canvas: storyCanvas,
  onProgress: (p) => setHud(SHADES[2], p * 360),
});

/* ── the edit ────────────────────────────────────────────────── */
const editStage = document.getElementById('edit-stage');
const editCanvas = document.getElementById('edit-canvas');
const editScene = createEditScene(editCanvas, editStage);
initEdit({ scene: editScene, onAdd: (shade) => bag.add(shade) });

/* ── editorial sections ──────────────────────────────────────── */
initMuse({ onAdd: (shade) => bag.add(shade) });
initFilm();
const swatch = initSwatch({ onAdd: (shade) => bag.add(shade) });

const viewer = initViewer({
  onAdd: (shade) => bag.add(shade),
  lock,
  unlock,
});

initReels({ onOpen: (index) => viewer.open(index) });

const finder = initFinder({
  onSee3D: (shade) => {
    hero.setById(shade.id);
    scrollTo('#sale');
  },
});

/* ── visibility: only render what's on screen ───────────────── */
let ready = false;
let heroInView = true;

const heroIO = new IntersectionObserver(
  (entries) => {
    heroInView = entries[0].isIntersecting;
    if (ready) heroScene.setVisible(heroInView);
  },
  { threshold: 0.02 }
);
heroIO.observe(heroSection);

const editIO = new IntersectionObserver(
  (entries) => editScene.setVisible(entries[0].isIntersecting),
  { threshold: 0.02 }
);
editIO.observe(editStage);

/* ── newsletter ──────────────────────────────────────────────── */
const form = document.getElementById('newsletter');
const note = document.getElementById('newsletter-note');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = form.querySelector('input');
  if (!input?.value || !input.value.includes('@')) {
    if (note) note.textContent = 'A real email, please — the kisses are worth it.';
    return;
  }
  if (note) {
    note.textContent = 'You’re on the list. First dibs, always.';
    note.classList.add('is-ok');
  }
  form.reset();
  toast('Welcome to the list');
});

/* ── swatch pre-render (one render per shade, after boot) ────── */
function warmSwatches() {
  prerenderShades({ width: 440, height: 680 }).then((images) => {
    if (images && Object.keys(images).length) swatch.setImages(images);
  });
}

/* ── preloader → reveal ──────────────────────────────────────── */
runPreloader({
  reduced,
  onDone: () => {
    ready = true;
    heroScene.setVisible(heroInView);
    initReveals();
    inside.refresh();
    ScrollTrigger.refresh();

    const idle = window.requestIdleCallback || ((fn) => window.setTimeout(fn, 900));
    idle(warmSwatches);
  },
});

/* ── keep triggers honest after fonts / images settle ────────── */
window.addEventListener('load', () => {
  ScrollTrigger.refresh();
}, { once: true });
if (document.fonts?.ready) {
  document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
}

/* ── resize: keep Lenis and triggers in sync ─────────────────── */
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    lenis?.resize();
    ScrollTrigger.refresh();
  }, 180);
}, { passive: true });

/* ── close overlays on navigation is handled by ui/nav.js ───── */
window.addEventListener('veloura:close-overlays', () => {
  document.body.classList.remove('is-locked');
});
