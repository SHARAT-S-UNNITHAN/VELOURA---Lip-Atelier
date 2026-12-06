import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScroll(reduced = false) {
  let lenis = null;

  if (!reduced) {
    lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 1,
      touchMultiplier: 1.25,
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const scrollTo = (target, opts = {}) => {
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.35, easing: (t) => 1 - Math.pow(1 - t, 3), ...opts });
    } else {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const lock = () => lenis?.stop();
  const unlock = () => lenis?.start();

  return { lenis, scrollTo, lock, unlock };
}
