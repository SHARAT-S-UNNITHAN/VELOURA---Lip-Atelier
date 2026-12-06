import gsap from 'gsap';

/* ═══════════════════════════════════════════════════════════════
   Liquid intro: a glossy ruby flood, the wordmark, then a drain
   that hands the logo to the nav. Coded, no video required.
   ═══════════════════════════════════════════════════════════════ */

export function runPreloader({ reduced = false, onDone } = {}) {
  const root = document.getElementById('preloader');
  const canvas = document.getElementById('liquid-canvas');
  const logo = document.getElementById('preloader-logo');
  const bar = document.getElementById('preloader-bar');
  const pct = document.getElementById('preloader-pct');
  const skip = document.getElementById('preloader-skip');

  if (!root || !canvas) {
    onDone?.();
    return;
  }

  const ctx = canvas.getContext('2d');
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let progress = 0;
  let targetProgress = 0;
  let drain = 0;
  let phase = 'loading';
  let stopped = false;
  let loaded = false;
  let startedAt = performance.now();
  let raf = 0;

  function size() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function wavePath(level, t) {
    ctx.beginPath();
    ctx.moveTo(0, level);
    const step = 14;
    for (let x = 0; x <= w + step; x += step) {
      const y =
        level +
        Math.sin(x * 0.006 + t * 1.6) * 16 +
        Math.sin(x * 0.017 - t * 1.1) * 8 +
        Math.sin(x * 0.041 + t * 2.2) * 3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w + step, h + 20);
    ctx.lineTo(0, h + 20);
    ctx.closePath();
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const level = h * (1.16 - progress * 1.06 + drain * 1.25);
    if (level > h + 40) return;

    wavePath(level, t);
    const grad = ctx.createLinearGradient(0, level, 0, h);
    grad.addColorStop(0, '#d21f46');
    grad.addColorStop(0.16, '#a90f2e');
    grad.addColorStop(0.6, '#6e0a20');
    grad.addColorStop(1, '#3c0513');
    ctx.fillStyle = grad;
    ctx.fill();

    // glossy rim
    ctx.save();
    ctx.shadowColor = 'rgba(255, 140, 165, 0.85)';
    ctx.shadowBlur = 26;
    ctx.strokeStyle = 'rgba(255, 220, 225, 0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // clip to liquid for highlights and petals
    wavePath(level, t);
    ctx.save();
    ctx.clip();

    const blobs = [
      { x: w * 0.24 + Math.sin(t * 0.7) * 90, y: h * 0.55, r: h * 0.5, a: 0.2 },
      { x: w * 0.76 + Math.cos(t * 0.6) * 110, y: h * 0.62, r: h * 0.46, a: 0.16 },
      { x: w * 0.52 + Math.sin(t * 0.9) * 60, y: h * 0.3, r: h * 0.36, a: 0.14 },
    ];
    for (const b of blobs) {
      const rg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      rg.addColorStop(0, `rgba(255, 190, 200, ${b.a})`);
      rg.addColorStop(0.5, `rgba(255, 100, 130, ${b.a * 0.5})`);
      rg.addColorStop(1, 'rgba(255, 80, 120, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
    }

    // drifting petals
    for (let i = 0; i < 22; i++) {
      const seed = i * 12.9898;
      const bx = ((Math.sin(seed) * 0.5 + 0.5) * w + t * (14 + (i % 5) * 7)) % (w + 80) - 40;
      const by = h - ((t * (26 + (i % 7) * 11) + i * 120) % (h + 200)) + 80;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(Math.sin(t * 0.8 + i) * 0.9);
      const s = 5 + (i % 4) * 3;
      const pg = ctx.createLinearGradient(-s, -s, s, s);
      pg.addColorStop(0, 'rgba(255, 220, 220, 0.55)');
      pg.addColorStop(1, 'rgba(255, 130, 155, 0.2)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // long specular streak
    ctx.save();
    ctx.translate(w * 0.5 + Math.sin(t * 0.5) * w * 0.18, h * 0.5);
    ctx.rotate(-0.5);
    const sg = ctx.createLinearGradient(0, -8, 0, 8);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,245,245,0.3)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-w * 0.3, -8, w * 0.6, 16);
    ctx.restore();

    ctx.restore();
  }

  function frame(now) {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    const t = now * 0.001;
    const elapsed = now - startedAt;

    if (phase === 'loading') {
      targetProgress = loaded ? 1 : Math.min(0.88, elapsed / 2100);
      progress += (targetProgress - progress) * 0.07;
      if ((elapsed > 1500 && loaded && progress > 0.988) || elapsed > 3600) {
        finish();
      }
    }

    draw(t);
    const shown = Math.min(100, Math.round(progress * 100));
    bar.style.width = shown + '%';
    pct.textContent = shown + '%';
  }

  function flyLogo() {
    const navWord = document.querySelector('.brand__word');
    if (!navWord || reduced) {
      gsap.to(logo, { opacity: 0, duration: 0.4 });
      return;
    }
    const a = logo.getBoundingClientRect();
    const b = navWord.getBoundingClientRect();
    if (!a.height || !b.height) {
      gsap.to(logo, { opacity: 0, duration: 0.4 });
      return;
    }
    const scale = b.height / a.height;
    gsap.to(logo, {
      x: b.left - a.left,
      y: b.top - a.top,
      scale,
      transformOrigin: 'top left',
      duration: 1.05,
      ease: 'power3.inOut',
      onComplete: () => gsap.set(logo, { opacity: 0 }),
    });
  }

  function finish() {
    if (phase !== 'loading') return;
    phase = 'draining';
    progress = 1;
    if (reduced) {
      gsap.to(root, {
        opacity: 0,
        duration: 0.35,
        onComplete: () => {
          stopped = true;
          cancelAnimationFrame(raf);
          root.style.display = 'none';
          onDone?.();
        },
      });
      return;
    }

    const drainState = { v: 0 };
    gsap.to(drainState, {
      v: 1,
      duration: 1.25,
      ease: 'power3.inOut',
      onUpdate: () => { drain = drainState.v; },
    });

    gsap.to(['.preloader__mark', '.preloader__tag', '.preloader__meter', '.preloader__pct', '.preloader__skip'], {
      opacity: 0,
      y: -8,
      duration: 0.45,
      stagger: 0.03,
      ease: 'power2.in',
    });
    flyLogo();

    gsap.to(root, {
      backgroundColor: 'rgba(56, 5, 15, 0)',
      duration: 0.9,
      delay: 0.35,
      ease: 'power2.inOut',
    });

    gsap.delayedCall(1.55, () => {
      gsap.to(root, {
        opacity: 0,
        duration: 0.45,
        onComplete: () => {
          stopped = true;
          cancelAnimationFrame(raf);
          root.style.display = 'none';
          onDone?.();
        },
      });
    });
  }

  window.addEventListener('resize', size, { passive: true });
  skip?.addEventListener('click', finish, { once: true });

  size();
  if (document.readyState === 'complete') loaded = true;
  else window.addEventListener('load', () => { loaded = true; }, { once: true });
  document.fonts?.ready.then(() => { loaded = true; }).catch(() => {});

  if (reduced) {
    root.style.background = 'var(--wine-deep)';
    phase = 'loading';
    loaded = true;
    progress = 1;
    gsap.delayedCall(0.4, finish);
  }

  raf = requestAnimationFrame(frame);
}
