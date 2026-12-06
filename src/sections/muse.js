import { MUSES, MARQUEE, shadeById, shadeGradient, lipsSvg } from '../data.js';

export function initMuse({ onAdd } = {}) {
  const arc = document.getElementById('arc');
  const ring = document.getElementById('arc-ring');
  const marquee = document.getElementById('marquee-track');

  const RADIUS = 1400;
  const COUNT = MUSES.length * 2;
  const STEP = 360 / COUNT;

  const cards = [];
  for (let i = 0; i < COUNT; i++) {
    const m = MUSES[i % MUSES.length];
    const shade = shadeById(m.shade);
    const card = document.createElement('article');
    card.className = 'arc-card';
    card.style.setProperty('--a', `${i * STEP}deg`);
    card.style.transform = `rotateY(${i * STEP}deg) translateZ(${RADIUS}px)`;
    card.innerHTML = `
      <div class="arc-card__inner">
        <div class="arc-card__art" style="background:radial-gradient(60% 45% at 50% 38%, ${shade.glow}66, transparent 70%), ${shadeGradient(shade)}">
          ${lipsSvg(shade.color, shade.deep, shade.glow, { viewBox: '150 175 600 220' })}
        </div>
        <span class="arc-card__no">${m.no}</span>
        <div class="arc-card__body">
          <p class="arc-card__kicker">${m.kicker}</p>
          <h3 class="arc-card__title">${m.title}</h3>
          <p class="arc-card__blurb">${m.blurb}</p>
          <div class="arc-card__buy">
            <span class="arc-card__shade"><i class="arc-card__dot" style="background:${shade.color}"></i>${shade.name}</span>
            <span class="arc-card__price">$${shade.price}</span>
            <button class="arc-card__add" type="button" data-add="${shade.id}" aria-label="Add ${shade.name} to bag">Add <span>+</span></button>
          </div>
        </div>
      </div>`;
    ring.appendChild(card);
    cards.push({ el: card, angle: i * STEP });
  }

  // marquee, duplicated for a seamless loop
  const line = MARQUEE.map(([text, tag]) =>
    tag === 'star' ? `<span class="star">${text}</span>` : tag === 'em' ? `<em>${text}</em>` : `<b>${text}</b>`
  ).join(' ');
  marquee.innerHTML = `${line} ${line}`;

  let rot = -18;
  let targetRot = -18;
  let dragging = false;
  let paused = false;
  let startX = 0;
  let startRot = 0;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0;
  let moved = 0;
  let visible = true;
  let raf = 0;
  let last = performance.now();

  function updateVisibility() {
    cards.forEach(({ el, angle }) => {
      const world = ((angle + rot) % 360 + 360) % 360;
      const front = Math.cos((world * Math.PI) / 180) > -0.18;
      el.style.visibility = front ? 'visible' : 'hidden';
      el.style.pointerEvents = front ? 'auto' : 'none';
    });
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    if (!dragging && !paused) targetRot -= dt * 2.4;
    if (!dragging && Math.abs(velocity) > 0.01) {
      targetRot += velocity;
      velocity *= 0.94;
    }
    rot += (targetRot - rot) * 0.085;
    ring.style.setProperty('--arc-rot', `${rot}deg`);
    updateVisibility();
  }

  function onDown(e) {
    if (e.target.closest('button')) return;
    dragging = true;
    moved = 0;
    startX = e.clientX;
    lastX = e.clientX;
    lastT = performance.now();
    startRot = targetRot;
    velocity = 0;
    arc.classList.add('is-dragging');
    arc.setPointerCapture?.(e.pointerId);
  }

  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    targetRot = startRot + dx * 0.15;
    const now = performance.now();
    const dt = Math.max(8, now - lastT);
    velocity = ((e.clientX - lastX) / dt) * 2.2;
    lastX = e.clientX;
    lastT = now;
  }

  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    arc.classList.remove('is-dragging');
    arc.releasePointerCapture?.(e.pointerId);
  }

  arc.addEventListener('pointerdown', onDown);
  arc.addEventListener('pointermove', onMove);
  arc.addEventListener('pointerup', onUp);
  arc.addEventListener('pointercancel', onUp);
  arc.addEventListener('pointerenter', () => { paused = true; });
  arc.addEventListener('pointerleave', () => { paused = false; dragging = false; arc.classList.remove('is-dragging'); });
  arc.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      targetRot -= e.deltaX * 0.12;
    }
  }, { passive: false });

  arc.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      e.stopPropagation();
      onAdd?.(shadeById(add.dataset.add));
      return;
    }
    if (moved > 8) return;
  });

  const io = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { rootMargin: '20% 0px' });
  io.observe(arc);

  raf = requestAnimationFrame(tick);
  updateVisibility();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
    },
  };
}
