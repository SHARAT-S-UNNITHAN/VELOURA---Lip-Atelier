import gsap from 'gsap';
import { REELS, shadeById, shadeGradient, lipsSvg } from '../data.js';

export function initReels({ onOpen } = {}) {
  const stage = document.getElementById('reels-stage');
  const track = document.getElementById('reels-track');
  const prevBtn = document.getElementById('reel-prev');
  const nextBtn = document.getElementById('reel-next');
  const toggle = document.getElementById('reel-toggle');

  const cards = [];
  const COPIES = 3;
  const unique = REELS.length;

  for (let copy = 0; copy < COPIES; copy++) {
    REELS.forEach((reel, i) => {
      const shade = shadeById(reel.shade);
      const card = document.createElement('article');
      card.className = 'reel-card';
      card.dataset.reel = String(i);
      card.innerHTML = `
        <div class="reel-card__art" style="background:radial-gradient(60% 50% at 50% 45%, ${shade.glow}55, transparent 70%), ${shadeGradient(shade)}">
          ${lipsSvg(shade.color, shade.deep, shade.glow, { viewBox: '160 180 580 240' })}
        </div>
        <div class="reel-card__top">
          <span class="reel-card__tag"><i></i>Reel ${reel.no}</span>
          <span class="reel-card__time">${reel.time}</span>
        </div>
        <span class="reel-card__play" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>
        </span>
        <div class="reel-card__body">
          <span class="reel-card__shade"><i style="background:${shade.color}"></i>${shade.name}</span>
          <h3 class="reel-card__title">${reel.title}</h3>
          <span class="reel-card__sub">${reel.sub}</span>
        </div>
        <div class="reel-card__bar"><i></i></div>`;
      track.appendChild(card);
      cards.push({ el: card, index: i, shade });
    });
  }

  let offset = 0;
  let spacing = 320;
  let total = spacing * cards.length;
  let dragging = false;
  let hovered = false;
  let userPaused = false;
  let visible = true;
  let startX = 0;
  let startOffset = 0;
  let moved = 0;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0;
  let lastDragEnd = 0;
  const nudge = { v: 0 };
  let raf = 0;
  let last = performance.now();
  let reduce = false;

  try {
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {}

  function measure() {
    const first = cards[0]?.el;
    if (!first) return;
    spacing = first.offsetWidth + Math.max(24, window.innerWidth * 0.018);
    total = spacing * cards.length;
  }

  function wrap(v) {
    return (((v % total) + total + total / 2) % total) - total / 2;
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;

    if (!dragging && !hovered && !userPaused && !reduce) offset += dt * 26;
    if (!dragging && Math.abs(velocity) > 0.01) {
      offset += velocity;
      velocity *= 0.93;
    }

    const base = offset + nudge.v;
    cards.forEach(({ el }, i) => {
      const x = wrap(i * spacing - base);
      const n = x / spacing;
      const a = Math.min(Math.abs(n), 5);
      const scale = 1 - a * 0.085;
      const rot = -n * 15;
      const y = a * 24;
      const z = -a * 95;
      const opacity = Math.max(0, 1 - a * 0.22);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.pointerEvents = Math.abs(n) > 3.4 ? 'none' : 'auto';
      el.classList.toggle('is-center', Math.abs(x) < spacing * 0.5);
    });
  }

  function onDown(e) {
    if (e.target.closest('button')) return;
    dragging = true;
    moved = 0;
    startX = e.clientX;
    startOffset = offset;
    lastX = e.clientX;
    lastT = performance.now();
    velocity = 0;
    stage.classList.add('is-dragging');
    stage.setPointerCapture?.(e.pointerId);
  }

  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    offset = startOffset - dx;
    const now = performance.now();
    const dt = Math.max(8, now - lastT);
    velocity = -((e.clientX - lastX) / dt) * 1.8;
    lastX = e.clientX;
    lastT = now;
  }

  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    stage.releasePointerCapture?.(e.pointerId);
    offset += velocity * 10;
    lastDragEnd = performance.now();
  }

  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  stage.addEventListener('pointerenter', () => { hovered = true; });
  stage.addEventListener('pointerleave', () => {
    hovered = false;
    dragging = false;
    stage.classList.remove('is-dragging');
  });
  stage.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      offset += e.deltaX;
    }
  }, { passive: false });

  track.addEventListener('click', (e) => {
    if (moved > 8 && performance.now() - lastDragEnd < 320) return;
    const card = e.target.closest('.reel-card');
    if (!card) return;
    onOpen?.(Number(card.dataset.reel));
  });

  function go(dir) {
    gsap.to(nudge, { v: nudge.v + dir * spacing, duration: 0.85, ease: 'power3.out' });
  }

  prevBtn.addEventListener('click', () => go(1));
  nextBtn.addEventListener('click', () => go(-1));
  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    toggle.classList.toggle('is-paused', userPaused);
    toggle.setAttribute('aria-label', userPaused ? 'Play' : 'Pause');
  });

  const io = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { rootMargin: '15% 0px' });
  io.observe(stage);

  window.addEventListener('resize', measure, { passive: true });
  measure();
  raf = requestAnimationFrame(tick);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      io.disconnect();
    },
  };
}
