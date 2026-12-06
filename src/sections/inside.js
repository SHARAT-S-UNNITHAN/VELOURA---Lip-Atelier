import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS } from '../data.js';

gsap.registerPlugin(ScrollTrigger);

export function initInside({ scene, scrollTo, canvas, onProgress }) {
  const section = document.getElementById('inside');
  const scrollEl = section.querySelector('.inside__scroll');
  const copy = section.querySelector('.inside__copy');
  const titleEl = section.querySelector('[data-chapter-title]');
  const eyebrowEl = section.querySelector('[data-chapter-eyebrow]');
  const bodyEl = section.querySelector('[data-chapter-body]');
  const nowEl = section.querySelector('[data-chapter-now]');
  const fillEl = document.getElementById('chapter-fill');
  const hotspotWrap = document.getElementById('hotspots');
  const chaptersWrap = document.getElementById('chapters');
  const ribbon = document.getElementById('ribbon');

  let active = -1;
  const buttons = [];
  const rings = [];
  const hotspots = [];

  CHAPTERS.forEach((ch, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chapter-btn';
    btn.innerHTML = `
      <span class="chapter-btn__ring">
        <svg viewBox="0 0 32 32">
          <circle class="track" cx="16" cy="16" r="14"></circle>
          <circle class="prog" cx="16" cy="16" r="14"></circle>
        </svg>
        <em>${ch.no}</em>
      </span>
      <span class="chapter-btn__txt"><b>${ch.no} ${ch.short}</b><span>${ch.sub}</span></span>`;
    btn.addEventListener('click', () => {
      const top = scrollEl.getBoundingClientRect().top + window.scrollY;
      const span = scrollEl.offsetHeight - window.innerHeight;
      scrollTo?.(top + span * (i / 4) + 4);
    });
    chaptersWrap.appendChild(btn);
    buttons.push(btn);
    rings.push(btn.querySelector('.prog'));
  });

  CHAPTERS.forEach((ch, ci) => {
    ch.hotspots.forEach((h) => {
      const el = document.createElement('div');
      el.className = `hotspot hotspot--${h.side}`;
      el.innerHTML = `<div class="hotspot__label"><b>${h.label}</b><span>${h.sub}</span></div><span class="hotspot__line"></span>`;
      hotspotWrap.appendChild(el);
      hotspots.push({ el, ci, anchor: h.anchor });
    });
  });

  function renderTitle(text) {
    titleEl.innerHTML = text
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => `<span class="word"><span>${w}</span></span>`)
      .join(' ');
  }

  function showChapter(i, animate = true) {
    active = i;
    const ch = CHAPTERS[i];
    eyebrowEl.textContent = ch.kicker;
    renderTitle(ch.title);
    bodyEl.textContent = ch.body;
    nowEl.textContent = ch.no;
    copy.classList.remove('is-in');
    void copy.offsetWidth;
    copy.classList.add('is-in');
    if (animate) {
      gsap.fromTo(eyebrowEl, { opacity: 0, y: 10 }, { opacity: 0.86, y: 0, duration: 0.55, ease: 'power2.out', overwrite: true });
      gsap.fromTo(bodyEl, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.08, ease: 'power2.out', overwrite: true });
    } else {
      gsap.set(eyebrowEl, { opacity: 0.86, y: 0 });
      gsap.set(bodyEl, { opacity: 1, y: 0 });
    }
    hotspots.forEach((o) => o.el.classList.toggle('is-on', o.ci === i));
    buttons.forEach((b, bi) => b.classList.toggle('is-active', bi === i));
  }

  function updateHotspots() {
    hotspots.forEach((o) => {
      if (o.ci !== active) return;
      const p = scene.project(o.anchor[0], o.anchor[1], o.anchor[2]);
      o.el.style.left = `${p.x}px`;
      o.el.style.top = `${p.y}px`;
      o.el.style.visibility = p.visible ? 'visible' : 'hidden';
    });
  }

  function setProgress(p) {
    scene.setProgress(p);
    const idx = Math.min(3, Math.floor(p * 4 + 0.0001));
    if (idx !== active) showChapter(idx);
    const cp = Math.max(0, Math.min(1, p * 4 - idx));
    rings.forEach((ring, i) => {
      const v = i < idx ? 1 : i > idx ? 0 : cp;
      ring.style.strokeDashoffset = String(88 * (1 - v));
    });
    fillEl.style.transform = `scaleX(${Math.max(0.02, p)})`;
    updateHotspots();
    onProgress?.(p, idx);
  }

  showChapter(0, false);

  const progressTrigger = ScrollTrigger.create({
    trigger: scrollEl,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => setProgress(self.progress),
  });

  const visibleTrigger = ScrollTrigger.create({
    trigger: section,
    start: 'top 94%',
    endTrigger: ribbon,
    end: 'bottom 6%',
    onToggle: (self) => {
      scene.setVisible(self.isActive);
      canvas.classList.toggle('is-on', self.isActive);
    },
  });

  ScrollTrigger.create({
    trigger: ribbon,
    start: 'top 70%',
    onEnter: () => scene.setMode('ribbon'),
    onLeaveBack: () => scene.setMode('inside'),
  });

  const ribbonScroll = ribbon.querySelector('.ribbon__scroll');
  ScrollTrigger.create({
    trigger: ribbonScroll,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => scene.setRibbon(self.progress),
  });

  setProgress(progressTrigger.progress || 0);

  return {
    setProgress,
    refresh: () => ScrollTrigger.refresh(),
    get chapter() { return active; },
    destroy() {
      visibleTrigger.kill();
      progressTrigger.kill();
    },
  };
}
