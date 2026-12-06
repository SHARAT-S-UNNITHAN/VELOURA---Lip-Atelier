import { SHADES, shadeGradient, propSvg, lipsSvg } from '../data.js';

const TILTS = [-6, 4, -3, 5, -5, 3, -4, 6];

export function initSwatch({ images = {}, onAdd } = {}) {
  const viewport = document.getElementById('swatch-viewport');
  const track = document.getElementById('swatch-track');
  const cards = [];

  const stat = (label, val) =>
    `<div class="stat"><div class="stat__top"><span>${label}</span><span>${val}</span></div><div class="stat__bar"><i style="--w:${val}%"></i></div></div>`;

  SHADES.forEach((shade, i) => {
    const card = document.createElement('article');
    card.className = 'swatch-card';
    card.style.setProperty('--tilt', `${TILTS[i]}deg`);
    card.style.setProperty('--card-bg', shadeGradient(shade));
    card.style.setProperty('--paint', shade.glow);
    card.dataset.shade = shade.id;
    const [a, b] = shade.props;
    card.innerHTML = `
      <div class="swatch-card__top"><span>${shade.no} / 08</span><span>${shade.finish}</span></div>
      <h3 class="swatch-card__name">${shade.name.split(' ').join('<br>')}</h3>
      <div class="swatch-card__lip" data-lip="${shade.id}"></div>
      <div class="swatch-card__prop swatch-card__prop--a">${propSvg(a)}</div>
      <div class="swatch-card__prop swatch-card__prop--b">${propSvg(b)}</div>
      <div class="swatch-card__stats">
        ${stat('Hydration', shade.stats.hydration)}
        ${stat('Shine', shade.stats.shine)}
        ${stat('Pigment', shade.stats.pigment)}
        ${stat('Wear', shade.stats.wear)}
      </div>
      <div class="swatch-card__foot">
        <span class="swatch-card__price">$${shade.price}</span>
        <button class="swatch-card__add" type="button" data-add="${shade.id}" aria-label="Add ${shade.name} to bag">+</button>
      </div>`;
    track.appendChild(card);
    cards.push({ el: card, shade });
  });

  function setImages(map) {
    cards.forEach(({ el, shade }) => {
      const holder = el.querySelector(`[data-lip="${shade.id}"]`);
      if (!holder) return;
      if (map[shade.id]) {
        holder.innerHTML = `<img src="${map[shade.id]}" alt="${shade.name} lipstick, uncapped" loading="lazy" decoding="async" />`;
      } else {
        holder.innerHTML = lipsSvg(shade.color, shade.deep, shade.glow, { viewBox: '150 170 600 230' });
      }
    });
  }
  setImages(images);

  let x = 0;
  let targetX = 0;
  let minX = 0;
  let dragging = false;
  let hovered = false;
  let startX = 0;
  let startTarget = 0;
  let moved = 0;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0;
  let lastDragEnd = 0;
  let autoDir = -1;
  let raf = 0;
  let last = performance.now();
  let frame = 0;

  function measure() {
    minX = Math.min(0, viewport.clientWidth - track.scrollWidth);
    targetX = Math.max(minX, Math.min(0, targetX));
  }

  function clamp(v) {
    return Math.max(minX, Math.min(0, v));
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!dragging && !hovered) {
      targetX += autoDir * dt * 9;
      if (targetX <= minX) { targetX = minX; autoDir = 1; }
      if (targetX >= 0) { targetX = 0; autoDir = -1; }
    }

    x += (targetX - x) * 0.09;
    track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;

    frame++;
    if (frame % 6 === 0) {
      const mid = window.innerWidth / 2;
      let best = null;
      let bestD = Infinity;
      cards.forEach(({ el }) => {
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) { bestD = d; best = el; }
      });
      cards.forEach(({ el }) => el.classList.toggle('is-center', el === best));
    }
  }

  function onDown(e) {
    if (e.target.closest('button')) return;
    dragging = true;
    moved = 0;
    startX = e.clientX;
    startTarget = targetX;
    lastX = e.clientX;
    lastT = performance.now();
    velocity = 0;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture?.(e.pointerId);
  }

  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    targetX = clamp(startTarget + dx);
    const now = performance.now();
    const dt = Math.max(8, now - lastT);
    velocity = ((e.clientX - lastX) / dt) * 1.6;
    lastX = e.clientX;
    lastT = now;
  }

  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove('is-dragging');
    viewport.releasePointerCapture?.(e.pointerId);
    targetX = clamp(targetX + velocity * 9);
    lastDragEnd = performance.now();
  }

  viewport.addEventListener('pointerdown', onDown);
  viewport.addEventListener('pointermove', onMove);
  viewport.addEventListener('pointerup', onUp);
  viewport.addEventListener('pointercancel', onUp);
  viewport.addEventListener('pointerenter', () => { hovered = true; });
  viewport.addEventListener('pointerleave', () => {
    hovered = false;
    dragging = false;
    viewport.classList.remove('is-dragging');
  });
  viewport.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      targetX = clamp(targetX - e.deltaX);
    }
  }, { passive: false });

  cards.forEach(({ el }) => {
    el.addEventListener('pointermove', (e) => {
      if (dragging) return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--mx', `${(nx + 0.5) * 100}%`);
      el.style.setProperty('--my', `${(ny + 0.5) * 100}%`);
      el.style.transform = `rotate(0deg) translateY(-8px) perspective(900px) rotateX(${(-ny * 7).toFixed(2)}deg) rotateY(${(nx * 9).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  track.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (!add) return;
    if (moved > 8 && performance.now() - lastDragEnd < 320) return;
    const shade = SHADES.find((s) => s.id === add.dataset.add);
    if (shade) onAdd?.(shade);
  });

  window.addEventListener('resize', measure, { passive: true });
  measure();
  raf = requestAnimationFrame(tick);

  return {
    setImages,
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    },
  };
}
