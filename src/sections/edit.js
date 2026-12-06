import gsap from 'gsap';

/* ═══════════════════════════════════════════════════════════════
   The Edit — a hoverable still life. The 3D scene reports which
   plinth the pointer is on; this module owns the floating card.
   ═══════════════════════════════════════════════════════════════ */

function branchSvg() {
  return `<svg class="edit__branches" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="brGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f6e0bb" stop-opacity="0.7"/>
        <stop offset="0.55" stop-color="#d9a97e" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#a9714e" stop-opacity="0.25"/>
      </linearGradient>
      <linearGradient id="brLeaf" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0" stop-color="#f2d3a4" stop-opacity="0.5"/>
        <stop offset="1" stop-color="#b9825a" stop-opacity="0.18"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke="url(#brGold)" stroke-linecap="round">
      <path d="M-40 690C220 620 330 470 430 330c90-126 210-210 360-238" stroke-width="2.2"/>
      <path d="M120 650c-50-96-38-186 22-266" stroke-width="1.5"/>
      <path d="M300 540c20-92 82-158 168-190" stroke-width="1.4"/>
      <path d="M-20 250C180 300 300 250 400 160" stroke-width="1.3"/>
      <path d="M1640 120c-240 10-380 120-470 250-70 102-160 180-286 224" stroke-width="2"/>
      <path d="M1510 190c40 100 20 192-54 264" stroke-width="1.4"/>
      <path d="M1350 330c-30-96-100-160-190-186" stroke-width="1.2"/>
      <path d="M1640 640c-210-10-360-90-460-210" stroke-width="1.3"/>
    </g>
    <g fill="url(#brLeaf)">
      <path d="M430 330c-46-30-78-70-86-118 52 8 92 34 112 78 8 18 4 34-26 40Z"/>
      <path d="M790 92c14-46 44-82 88-102 6 48-12 88-50 116-16 12-30 6-38-14Z"/>
      <path d="M142 384c-48 2-90-14-124-46 44-20 88-18 124 10 14 12 12 28 0 36Z"/>
      <path d="M300 540c-52 8-96-2-132-30 40-26 84-28 124-4 16 10 18 24 8 34Z"/>
      <path d="M1170 370c52 2 94 24 122 60-48 12-92 2-124-30-12-14-10-26 2-30Z"/>
      <path d="M1510 190c-8-48 8-90 42-122 18 44 14 88-14 124-10 14-24 12-28-2Z"/>
      <path d="M1180 430c-46-4-84-24-108-56 42-14 82-6 112 24 12 12 10 26-4 32Z"/>
      <path d="M1350 330c46 10 82 36 100 74-44 8-84-6-110-40-10-12-6-26 10-34Z"/>
    </g>
    <g fill="#f7e3c2" opacity="0.5">
      <circle cx="470" cy="300" r="4"/><circle cx="520" cy="262" r="3"/><circle cx="600" cy="220" r="3.4"/>
      <circle cx="1250" cy="340" r="3.6"/><circle cx="1300" cy="296" r="2.8"/><circle cx="1150" cy="410" r="3"/>
      <circle cx="240" cy="580" r="3.2"/><circle cx="190" cy="520" r="2.6"/>
    </g>
  </svg>`;
}

export function initEdit({ scene, onAdd } = {}) {
  const stage = document.getElementById('edit-stage');
  const card = document.getElementById('edit-card');
  const addBtn = document.getElementById('edit-add');
  const noEl = document.querySelector('[data-edit-no]');
  const finishEl = document.querySelector('[data-edit-finish]');
  const nameEl = document.querySelector('[data-edit-name]');
  const ingEl = document.querySelector('[data-edit-ing]');
  const priceEl = document.querySelector('[data-edit-price]');

  if (!stage || !scene) return {};

  stage.insertAdjacentHTML('afterbegin', branchSvg());

  let pinned = null;
  let current = null;
  let lastPos = null;
  let hideTimer = 0;

  function place(pos) {
    if (!pos) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const x = Math.min(Math.max(pos.x, 136), Math.max(136, w - 136));
    const y = Math.min(Math.max(pos.y, 150), Math.max(150, h - 18));
    card.style.left = `${x.toFixed(1)}px`;
    card.style.top = `${y.toFixed(1)}px`;
    lastPos = { x, y };
  }

  function render(shade, pos) {
    if (!shade) return;
    current = shade;
    noEl.textContent = shade.no;
    finishEl.textContent = shade.finish;
    nameEl.textContent = shade.name;
    ingEl.textContent = shade.ingredients;
    priceEl.textContent = `$${(shade.price * 0.7).toFixed(2).replace(/\.00$/, '')}`;
    addBtn.dataset.shade = shade.id;
    place(pos || lastPos);
    card.classList.add('is-on');
    card.setAttribute('aria-hidden', 'false');
  }

  function hide() {
    card.classList.remove('is-on');
    card.setAttribute('aria-hidden', 'true');
    current = null;
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      if (!pinned) hide();
    }, 280);
  }

  scene.setHoverCallback((index, pos) => {
    if (index < 0) {
      if (pinned) {
        render(pinned, lastPos);
      } else {
        scheduleHide();
      }
      return;
    }
    clearTimeout(hideTimer);
    render(scene.shade, pos);
  });

  scene.setSelectCallback((index) => {
    const shade = scene.shade;
    if (!shade) return;
    pinned = shade;
    render(shade, lastPos);
    gsap.fromTo(card, { scale: 0.97 }, { scale: 1, duration: 0.45, ease: 'back.out(2)' });
  });

  addBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const shade = pinned || current;
    if (!shade) return;
    onAdd?.(shade);
    gsap.fromTo(addBtn, { scale: 0.8 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
  });

  stage.addEventListener('pointerleave', () => {
    if (!pinned) scheduleHide();
  });

  // tap outside the card clears a pinned card
  stage.addEventListener('pointerdown', (e) => {
    if (!pinned) return;
    if (e.target.closest('#edit-card')) return;
    const rect = stage.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    // clicking the stage but not near a product unpins
    if (Math.abs(x) > 0.86 || y < -0.7) {
      pinned = null;
      hide();
    }
  });

  window.addEventListener('resize', () => {
    if (lastPos) place(lastPos);
  }, { passive: true });

  return {
    hide,
    get pinned() { return pinned; },
  };
}
