import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* Split text into word masks while preserving inline tags like <em>. */
export function splitWords(el) {
  if (!el || el.dataset.split === '1') return el ? el.querySelectorAll('.split-word > span') : [];
  el.dataset.split = '1';

  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const text = child.textContent;
        if (!text.trim()) return;
        const parts = text.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const outer = document.createElement('span');
            outer.className = 'split-word';
            const inner = document.createElement('span');
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          }
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !child.classList.contains('split-word')) {
        walk(child);
      }
    });
  };

  walk(el);
  return el.querySelectorAll('.split-word > span');
}

export function initReveals() {
  const headings = gsap.utils.toArray('.display, .ribbon__title, .footer__cta .display');
  headings.forEach((el) => {
    if (el.closest('.inside__copy')) return;
    const words = splitWords(el);
    if (!words.length) return;
    gsap.set(words, { yPercent: 112 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        gsap.to(words, {
          yPercent: 0,
          duration: 1.05,
          stagger: 0.045,
          ease: 'power3.out',
          overwrite: true,
        });
      },
    });
  });

  const fades = gsap.utils.toArray('.section-note, .section-actions, .film__cta, .finder__panel, .edit__stage, .footer__form, .footer__note');
  fades.forEach((el) => {
    gsap.set(el, { opacity: 0, y: 26 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }),
    });
  });

  // tiny labels
  gsap.utils.toArray('.eyebrow').forEach((el) => {
    if (el.closest('.preloader')) return;
    gsap.fromTo(
      el,
      { opacity: 0, y: 10 },
      {
        opacity: 0.86,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 94%', once: true },
      }
    );
  });

  ScrollTrigger.refresh();
}
