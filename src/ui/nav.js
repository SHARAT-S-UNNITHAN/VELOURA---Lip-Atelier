export function initNav({ scrollTo } = {}) {
  const nav = document.getElementById('nav');
  const links = [...document.querySelectorAll('.nav__pill a')];
  const scrollPct = document.getElementById('scroll-pct');

  const map = {
    sale: 'sale',
    inside: 'inside',
    ribbon: 'inside',
    shop: 'shop',
    film: 'shop',
    swatch: 'shop',
    reels: 'reels',
    finder: 'finder',
    edit: 'edit',
    footer: 'edit',
  };

  const sections = [...document.querySelectorAll('[data-section], footer')];
  let active = 'sale';

  function setActive(name) {
    if (!name || name === active) return;
    active = name;
    links.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === name));
  }

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) {
        const id = visible[0].target.dataset.section || visible[0].target.id || 'footer';
        setActive(map[id] || 'sale');
      }
    },
    { rootMargin: '-42% 0px -50% 0px', threshold: [0, 0.2, 0.6] }
  );
  sections.forEach((s) => io.observe(s));

  function onScroll() {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24);
    if (scrollPct) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      scrollPct.textContent = `Scroll ${String(Math.round(p * 100)).padStart(3, '0')}%`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('veloura:close-overlays'));
    const navName = a.dataset.nav;
    if (navName) setActive(navName);
    scrollTo?.(target);
  });

  setActive('sale');

  return {
    refresh: () => io.takeRecords(),
  };
}
