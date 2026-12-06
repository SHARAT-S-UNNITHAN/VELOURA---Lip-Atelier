import { shadeById } from '../data.js';
import { toast } from './toast.js';

/* ═══════════════════════════════════════════════════════════════
   The bag — a tiny cart that persists for the session.
   Prices are already 30% off at checkout, so the subtotal is 0.7×.
   ═══════════════════════════════════════════════════════════════ */

const SALE = 0.7;

export function initBag({ lock, unlock } = {}) {
  const root = document.getElementById('bag');
  const scrim = document.getElementById('bag-scrim');
  const list = document.getElementById('bag-items');
  const empty = document.getElementById('bag-empty');
  const totalEl = document.getElementById('bag-total');
  const countEl = document.getElementById('bag-count');
  const counts = [...document.querySelectorAll('[data-bag-count]')];
  const checkout = document.getElementById('bag-checkout');
  const openBtn = document.getElementById('bagbtn');
  const closeBtn = document.getElementById('bag-close');

  const items = new Map(); // shadeId -> qty
  let open = false;

  const money = (n) => `$${n.toFixed(2).replace(/\.00$/, '')}`;

  function totals() {
    let count = 0;
    let sum = 0;
    items.forEach((qty, id) => {
      const shade = shadeById(id);
      if (!shade) return;
      count += qty;
      sum += shade.price * SALE * qty;
    });
    return { count, sum };
  }

  function paint() {
    const { count, sum } = totals();
    if (countEl) countEl.textContent = String(count);
    countEl?.classList.toggle('is-on', count > 0);
    counts.forEach((el) => { el.textContent = String(count); });
    if (totalEl) totalEl.textContent = money(sum);
    if (empty) empty.style.display = count ? 'none' : '';
    if (!list) return;

    list.innerHTML = '';
    items.forEach((qty, id) => {
      const shade = shadeById(id);
      if (!shade) return;
      const li = document.createElement('li');
      li.className = 'bag-item';
      li.innerHTML = `
        <span class="bag-item__swatch" style="background:${shade.color}"></span>
        <span class="bag-item__info">
          <b>${shade.name}</b>
          <span>${shade.finish} · ${qty} × ${money(shade.price * SALE)}</span>
        </span>
        <span class="bag-item__price">${money(shade.price * SALE * qty)}</span>
        <button class="bag-item__remove" type="button" data-remove="${shade.id}" aria-label="Remove ${shade.name}">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>`;
      list.appendChild(li);
    });
  }

  function show() {
    if (open) return;
    open = true;
    root?.classList.add('is-on');
    scrim?.classList.add('is-on');
    root?.setAttribute('aria-hidden', 'false');
    lock?.();
    document.body.classList.add('is-locked');
  }

  function hide() {
    if (!open) return;
    open = false;
    root?.classList.remove('is-on');
    scrim?.classList.remove('is-on');
    root?.setAttribute('aria-hidden', 'true');
    unlock?.();
    document.body.classList.remove('is-locked');
  }

  function add(shade, qty = 1) {
    if (!shade) return;
    items.set(shade.id, (items.get(shade.id) || 0) + qty);
    paint();
    toast(`${shade.name} added — ${money(shade.price * SALE)}`);
  }

  function remove(id) {
    items.delete(id);
    paint();
  }

  openBtn?.addEventListener('click', show);
  closeBtn?.addEventListener('click', hide);
  scrim?.addEventListener('click', hide);

  list?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (btn) remove(btn.dataset.remove);
  });

  checkout?.addEventListener('click', () => {
    const { count } = totals();
    if (!count) {
      toast('Your bag is empty — pick a pout');
      return;
    }
    hide();
    toast('Checkout is a demo — your pout is safe');
  });

  window.addEventListener('veloura:close-overlays', hide);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) hide();
  });

  paint();

  return { add, remove, show, hide, paint, get open() { return open; }, get count() { return totals().count; } };
}
