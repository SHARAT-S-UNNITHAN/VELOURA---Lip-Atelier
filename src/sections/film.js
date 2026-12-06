import gsap from 'gsap';
import { SHADES, shadeById, shadeGradient, lipsSvg } from '../data.js';

export function initFilm() {
  const left = document.getElementById('film-stills-l');
  const right = document.getElementById('film-stills-r');
  const screen = document.getElementById('film-screen');
  const lips = document.getElementById('film-lips');
  const caption = screen.querySelector('.film__caption span');
  const sound = document.getElementById('sound-chip');
  const soundLabel = sound.querySelector('[data-sound-label]');

  const pick = ['cherry-kiss', 'ruby-rouge', 'rose-petal', 'berry-noir', 'hot-flamingo', 'coral-crush'];

  function still(shade, i) {
    const el = document.createElement('div');
    el.className = 'film-still';
    el.style.background = `radial-gradient(70% 55% at 50% 40%, ${shade.glow}55, transparent 72%), ${shadeGradient(shade)}`;
    el.style.setProperty('--r', `${i % 2 ? 2.4 : -2.2}deg`);
    el.dataset.shade = shade.id;
    el.innerHTML = lipsSvg(shade.color, shade.deep, shade.glow, { viewBox: '170 185 560 200' });
    return el;
  }

  function buildColumn(target, order) {
    const track = document.createElement('div');
    track.className = 'film__stills-track';
    const set = order.map((id, i) => still(shadeById(id), i));
    set.forEach((el) => track.appendChild(el));
    set.forEach((el) => track.appendChild(el.cloneNode(true)));
    track.addEventListener('click', (e) => {
      const el = e.target.closest('.film-still');
      if (el) setFilm(shadeById(el.dataset.shade));
    });
    target.appendChild(track);
  }

  buildColumn(left, pick);
  buildColumn(right, [...pick].reverse());

  let current = 0;
  let timer = 0;
  let visible = true;

  function setFilm(shade) {
    current = SHADES.findIndex((s) => s.id === shade.id);
    lips.innerHTML = lipsSvg(shade.color, shade.deep, shade.glow, { viewBox: '140 160 620 300' });
    caption.textContent = `${shade.finish} — ${shade.name}`;
    gsap.fromTo(lips, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out', overwrite: true });
  }

  setFilm(shadeById('cherry-kiss'));

  function cycle() {
    clearInterval(timer);
    timer = window.setInterval(() => {
      if (!visible) return;
      const next = (current + 1) % pick.length;
      setFilm(shadeById(pick[next]));
    }, 4800);
  }
  cycle();

  sound.addEventListener('click', () => {
    const off = sound.classList.toggle('is-off');
    soundLabel.textContent = off ? 'Sound off' : 'Sound on';
  });

  const io = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { rootMargin: '15% 0px' });
  io.observe(screen);

  return {
    destroy() {
      clearInterval(timer);
      io.disconnect();
    },
  };
}
