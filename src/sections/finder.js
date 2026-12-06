import gsap from 'gsap';
import { SHADES, SKINS, shadeById } from '../data.js';

/* ═══════════════════════════════════════════════════════════════
   Shade finder — recolours a procedural lip study for six skin
   tones and eight shades, and hands the pick to the 3D hero.
   ═══════════════════════════════════════════════════════════════ */

export function initFinder({ onSee3D } = {}) {
  const tonesWrap = document.getElementById('tones');
  const pillsWrap = document.getElementById('shade-pills');
  const seeBtn = document.getElementById('see-3d');
  const lipSvg = document.getElementById('lip-svg');
  const stage = document.getElementById('finder-stage');
  const nameEl = document.querySelector('[data-finder-name]');
  const metaEl = document.querySelector('[data-finder-meta]');
  const armPath = document.getElementById('arm-swatch-path');

  if (!tonesWrap || !pillsWrap) return { selectShade() {}, selectSkin() {} };

  const skinStops = [...document.querySelectorAll('#skinGrad stop')];
  const lipStops = [...document.querySelectorAll('#lipGrad stop')];
  const creases = [...document.querySelectorAll('#mouthClip path')];

  let skinIndex = 1;
  let shade = shadeById('cherry-kiss');

  const toneButtons = SKINS.map((skin, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tone';
    b.style.background = `radial-gradient(circle at 35% 30%, ${skin.color}, ${skin.shadow} 78%)`;
    b.setAttribute('aria-label', `Skin tone ${skin.name}`);
    b.innerHTML = `<span>${skin.name}</span>`;
    b.addEventListener('click', () => selectSkin(i));
    tonesWrap.appendChild(b);
    return b;
  });

  const pillButtons = SHADES.map((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pill';
    b.innerHTML = `<i style="background:${s.color}"></i>${s.short}`;
    b.setAttribute('aria-label', `Shade ${s.name}`);
    b.addEventListener('click', () => selectShade(s.id));
    pillsWrap.appendChild(b);
    return b;
  });

  function paintSkin(skin, animate = true) {
    const stops = [skin.color, skin.shadow, skin.ink];
    skinStops.forEach((stop, i) => {
      if (animate) gsap.to(stop, { attr: { 'stop-color': stops[i] }, duration: 0.6, ease: 'power2.out', overwrite: true });
      else stop.setAttribute('stop-color', stops[i]);
    });
    if (stage) {
      if (animate) gsap.to(stage, { backgroundColor: skin.shadow, duration: 0.6, ease: 'power2.out', overwrite: true });
      else stage.style.backgroundColor = skin.shadow;
    }
    toneButtons.forEach((b, i) => b.classList.toggle('is-active', i === skinIndex));
  }

  function paintShade(next, animate = true) {
    const stops = [next.light, next.color, next.deep];
    lipStops.forEach((stop, i) => {
      if (animate) gsap.to(stop, { attr: { 'stop-color': stops[i] }, duration: 0.55, ease: 'power2.out', overwrite: true });
      else stop.setAttribute('stop-color', stops[i]);
    });
    creases.forEach((p) => {
      if (animate) gsap.to(p, { attr: { stroke: next.deep }, duration: 0.55, overwrite: true });
      else p.setAttribute('stroke', next.deep);
    });
    if (armPath) {
      if (animate) gsap.to(armPath, { attr: { stroke: next.color }, duration: 0.55, overwrite: true });
      else armPath.setAttribute('stroke', next.color);
    }

    nameEl.textContent = next.name;
    metaEl.innerHTML = `${next.finish} <span class="dot">·</span> ${next.ingredients} <span class="dot">·</span> $${next.price}`;
    if (animate) {
      gsap.fromTo(nameEl, { y: 8, opacity: 0.2 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', overwrite: true });
    }
    pillButtons.forEach((b, i) => b.classList.toggle('is-active', SHADES[i].id === next.id));
    shade = next;
  }

  function selectSkin(i) {
    skinIndex = ((i % SKINS.length) + SKINS.length) % SKINS.length;
    paintSkin(SKINS[skinIndex]);
  }

  function selectShade(id) {
    const next = typeof id === 'string' ? shadeById(id) : id;
    if (!next) return;
    paintShade(next);
  }

  seeBtn?.addEventListener('click', () => onSee3D?.(shade));

  paintSkin(SKINS[skinIndex], false);
  paintShade(shade, false);

  return {
    selectShade,
    selectSkin,
    get shade() { return shade; },
  };
}
