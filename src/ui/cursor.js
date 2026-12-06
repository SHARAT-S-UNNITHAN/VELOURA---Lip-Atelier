export function initCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cursor = document.getElementById('cursor');
  if (!cursor) return;
  const dot = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;
  let raf = 0;

  document.body.classList.add('has-cursor');

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
  }, { passive: true });

  function loop() {
    raf = requestAnimationFrame(loop);
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
  }
  raf = requestAnimationFrame(loop);

  const hoverable = 'a, button, input, .arc-card, .swatch-card, .reel-card, .tone, .pill, .chapter-btn, .lightbox';
  document.addEventListener('pointerover', (e) => {
    if (e.target.closest(hoverable)) cursor.classList.add('is-active');
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    if (e.target.closest(hoverable) && !e.relatedTarget?.closest?.(hoverable)) cursor.classList.remove('is-active');
  }, { passive: true });
  window.addEventListener('pointerdown', () => cursor.classList.add('is-down'), { passive: true });
  window.addEventListener('pointerup', () => cursor.classList.remove('is-down'), { passive: true });

  window.addEventListener('pagehide', () => cancelAnimationFrame(raf), { once: true });
}
