import gsap from 'gsap';
import { SHADES } from '../data.js';

export function initHero({ scene, onShade }) {
  const el = document.getElementById('sale');
  const nameEl = el.querySelector('[data-hero-name]');
  const noEl = el.querySelector('[data-hero-no]');
  const finishEl = el.querySelector('[data-hero-finish]');
  const oldEl = el.querySelector('[data-hero-old]');
  const priceEl = el.querySelector('[data-hero-price]');
  const swatchWrap = document.getElementById('hero-swatches');
  const prev = document.getElementById('hero-prev');
  const next = document.getElementById('hero-next');

  let index = 0;
  let timer = 0;
  let inView = true;
  let hovered = false;

  const buttons = SHADES.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.background = s.color;
    b.setAttribute('aria-label', `Show ${s.name}`);
    b.addEventListener('click', () => set(i, true));
    swatchWrap.appendChild(b);
    return b;
  });

  function paint() {
    const shade = SHADES[index];
    noEl.textContent = shade.no;
    finishEl.textContent = shade.finish;
    nameEl.textContent = shade.name;
    oldEl.textContent = shade.price;
    priceEl.textContent = (shade.price * 0.7).toFixed(2);
    buttons.forEach((b, i) => b.classList.toggle('is-active', i === index));
    onShade?.(shade);
  }

  function set(i, user = false) {
    index = ((i % SHADES.length) + SHADES.length) % SHADES.length;
    const shade = scene.setShade(index);
    paint();
    gsap.fromTo(
      nameEl,
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: true }
    );
    gsap.fromTo(
      [oldEl.parentElement, priceEl.parentElement],
      { y: 8, opacity: 0.3 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', overwrite: true }
    );
    if (user) restart();
    return shade;
  }

  function restart() {
    clearInterval(timer);
    timer = window.setInterval(() => {
      if (inView && !hovered) set(index + 1);
    }, 6500);
  }

  prev.addEventListener('click', () => set(index - 1, true));
  next.addEventListener('click', () => set(index + 1, true));

  el.addEventListener('pointerenter', () => { hovered = true; });
  el.addEventListener('pointerleave', () => { hovered = false; });

  const io = new IntersectionObserver(
    (entries) => { inView = entries[0].isIntersecting; },
    { threshold: 0.2 }
  );
  io.observe(el);

  set(0);
  restart();

  return {
    set,
    setById(id) {
      const i = SHADES.findIndex((s) => s.id === id);
      if (i >= 0) set(i, true);
    },
    get shade() { return SHADES[index]; },
    destroy() {
      clearInterval(timer);
      io.disconnect();
    },
  };
}
