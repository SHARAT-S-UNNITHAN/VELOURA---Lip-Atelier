import { REELS, shadeById, shadeGradient, lipsSvg } from '../data.js';

/* ═══════════════════════════════════════════════════════════════
   Full-screen reel viewer: auto-advance, hold to pause,
   swipe down to close, add the shade straight to the bag.
   ═══════════════════════════════════════════════════════════════ */

const DURATION = 8200;

export function initViewer({ onAdd, lock, unlock } = {}) {
  const root = document.getElementById('viewer');
  const backdrop = document.getElementById('viewer-backdrop');
  const card = document.getElementById('viewer-card');
  const art = document.getElementById('viewer-art');
  const lips = document.getElementById('viewer-lips');
  const bar = document.querySelector('#viewer-progress i');
  const tagEl = document.querySelector('[data-viewer-tag]');
  const noEl = document.querySelector('[data-viewer-no]');
  const timeEl = document.querySelector('[data-viewer-time]');
  const shadeEl = document.querySelector('[data-viewer-shade]');
  const titleEl = document.querySelector('[data-viewer-title]');
  const lineEl = document.querySelector('[data-viewer-line]');
  const priceEl = document.querySelector('[data-viewer-price]');
  const addBtn = document.querySelector('[data-viewer-add]');
  const prevBtn = document.getElementById('viewer-prev');
  const nextBtn = document.getElementById('viewer-next');
  const closeBtn = document.getElementById('viewer-close');
  const soundBtn = document.getElementById('viewer-sound');
  const peekL = document.getElementById('viewer-peek-l');
  const peekR = document.getElementById('viewer-peek-r');

  if (!root) return { open() {}, close() {}, destroy() {} };

  let index = 0;
  let isOpen = false;
  let paused = false;
  let elapsed = 0;
  let raf = 0;
  let last = 0;
  let soundOn = true;
  let downY = 0;
  let downX = 0;
  let holding = false;

  const current = () => REELS[index];
  const currentShade = () => shadeById(current().shade);

  function paintPeek(el, i) {
    if (!el) return;
    const shade = shadeById(REELS[i].shade);
    el.style.background = `radial-gradient(60% 50% at 50% 40%, ${shade.glow}66, transparent 70%), ${shadeGradient(shade)}`;
    el.innerHTML = lipsSvg(shade.color, shade.deep, shade.glow, { viewBox: '150 180 600 220' });
  }

  function paint() {
    const reel = current();
    const shade = currentShade();

    art.style.setProperty('--v-bg', shadeGradient(shade));
    art.style.setProperty('--v-glow', `${shade.glow}55`);
    lips.innerHTML = lipsSvg(shade.color, shade.deep, shade.glow, { viewBox: '130 155 640 300' });
    tagEl.textContent = shade.name;
    noEl.textContent = `Reel ${reel.no}`;
    timeEl.textContent = reel.time;
    shadeEl.textContent = shade.name;
    titleEl.textContent = reel.title;
    lineEl.textContent = reel.line;
    priceEl.textContent = `$${(shade.price * 0.7).toFixed(2).replace(/\.00$/, '')}`;
    addBtn.dataset.shade = shade.id;
    addBtn.textContent = 'Add to bag';

    const prev = (index - 1 + REELS.length) % REELS.length;
    const next = (index + 1) % REELS.length;
    paintPeek(peekL, prev);
    paintPeek(peekR, next);

    // small entrance
    if (lips.animate) {
      lips.animate(
        [
          { opacity: 0, transform: 'translate(-50%, -50%) scale(0.96)' },
          { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
        ],
        { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
    if (bar) bar.style.width = '0%';
    elapsed = 0;
  }

  function step(now) {
    if (!isOpen) return;
    raf = requestAnimationFrame(step);
    if (!last) last = now;
    const dt = Math.min(64, now - last);
    last = now;
    if (!paused) {
      elapsed += dt;
      if (bar) bar.style.width = `${Math.min(100, (elapsed / DURATION) * 100).toFixed(2)}%`;
      if (elapsed >= DURATION) {
        index = (index + 1) % REELS.length;
        paint();
      }
    }
  }

  function open(i = 0) {
    if (isOpen) { go(i, true); return; }
    isOpen = true;
    index = ((i % REELS.length) + REELS.length) % REELS.length;
    paint();
    paused = false;
    root.classList.add('is-on');
    root.setAttribute('aria-hidden', 'false');
    lock?.();
    document.body.classList.add('is-locked');
    last = 0;
    raf = requestAnimationFrame(step);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    cancelAnimationFrame(raf);
    root.classList.remove('is-on');
    root.setAttribute('aria-hidden', 'true');
    paused = false;
    unlock?.();
    document.body.classList.remove('is-locked');
  }

  function go(dir, absolute = false) {
    if (!isOpen) return;
    index = absolute
      ? ((dir % REELS.length) + REELS.length) % REELS.length
      : (index + dir + REELS.length) % REELS.length;
    paint();
  }

  prevBtn?.addEventListener('click', () => go(-1));
  nextBtn?.addEventListener('click', () => go(1));
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);

  soundBtn?.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.classList.toggle('is-off', !soundOn);
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.setAttribute('aria-label', soundOn ? 'Mute sound' : 'Unmute sound');
  });

  addBtn?.addEventListener('click', () => {
    const shade = currentShade();
    onAdd?.(shade);
    addBtn.textContent = 'Added ✓';
    window.setTimeout(() => { if (addBtn) addBtn.textContent = 'Add to bag'; }, 1400);
  });

  card?.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a')) return;
    holding = true;
    paused = true;
    downY = e.clientY;
    downX = e.clientX;
    card.setPointerCapture?.(e.pointerId);
  });

  card?.addEventListener('pointerup', (e) => {
    if (!holding) return;
    holding = false;
    paused = false;
    card.releasePointerCapture?.(e.pointerId);
    const dy = e.clientY - downY;
    const dx = e.clientX - downX;
    if (dy > 110 && dy > Math.abs(dx) * 1.35) close();
  });

  card?.addEventListener('pointercancel', () => {
    holding = false;
    paused = false;
  });

  window.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) paused = true;
    else if (!holding) paused = false;
  });

  window.addEventListener('veloura:close-overlays', close);

  return {
    open,
    close,
    go,
    get isOpen() { return isOpen; },
    get index() { return index; },
    destroy() { cancelAnimationFrame(raf); },
  };
}
