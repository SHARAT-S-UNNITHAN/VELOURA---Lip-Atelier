/* ═══════════════════════════════════════════════════════════════
   VELOURA — catalogue, chapters, art
   All artwork is generated in code: no stock photography.
   ═══════════════════════════════════════════════════════════════ */

export const SHADES = [
  {
    id: 'cherry-kiss', no: '01', name: 'Cherry Kiss', short: 'Cherry',
    finish: 'Velvet', ingredients: 'Black cherry · Vitamin E', price: 28,
    color: '#c2173a', deep: '#5c0616', light: '#e2455f', glow: '#ff6b8a',
    bg1: '#d0244a', bg2: '#560615',
    stats: { hydration: 78, shine: 72, pigment: 92, wear: 84 },
    props: ['cherry', 'heart'],
    blurb: 'Black cherry, worn close. A velvet red that reads as red in every light.',
  },
  {
    id: 'barely-blush', no: '02', name: 'Barely Blush', short: 'Blush',
    finish: 'Satin', ingredients: 'Peony · Shea butter', price: 24,
    color: '#d98b95', deep: '#7c414a', light: '#eeb0b7', glow: '#ffc0c6',
    bg1: '#e8a6ad', bg2: '#7d4049',
    stats: { hydration: 84, shine: 58, pigment: 62, wear: 70 },
    props: ['compact', 'heart'],
    blurb: 'A barely-there nude, worn with chrome and a straight face.',
  },
  {
    id: 'ruby-rouge', no: '03', name: 'Ruby Rouge', short: 'Ruby',
    finish: 'Matte', ingredients: 'Red rose · Jojoba', price: 28,
    color: '#a30f2d', deep: '#4a0614', light: '#c92645', glow: '#ff5c74',
    bg1: '#c01838', bg2: '#4c0614',
    stats: { hydration: 70, shine: 40, pigment: 95, wear: 88 },
    props: ['heart', 'cherry'],
    blurb: 'The red that started it. Worn by everyone, owned by you.',
  },
  {
    id: 'berry-noir', no: '04', name: 'Berry Noir', short: 'Noir',
    finish: 'Velvet', ingredients: 'Blackberry · Squalane', price: 28,
    color: '#5e1a2e', deep: '#2a0710', light: '#83304d', glow: '#b4547a',
    bg1: '#7c2542', bg2: '#2c0711',
    stats: { hydration: 82, shine: 65, pigment: 88, wear: 80 },
    props: ['compact', 'heart'],
    blurb: 'Berry noir, close enough to read the finish. A little smoke, a lot of stay.',
  },
  {
    id: 'rose-petal', no: '05', name: 'Rose Petal', short: 'Rose',
    finish: 'Cream', ingredients: 'Rose oil · Shea', price: 26,
    color: '#e2707f', deep: '#8a3b46', light: '#f29aa5', glow: '#ffc2c8',
    bg1: '#f29aa5', bg2: '#94414e',
    stats: { hydration: 88, shine: 74, pigment: 58, wear: 64 },
    props: ['heart', 'compact'],
    blurb: 'A petal-soft rose, pressed into a cream finish. Your lips, only better.',
  },
  {
    id: 'hot-flamingo', no: '06', name: 'Hot Flamingo', short: 'Flamingo',
    finish: 'Gloss', ingredients: 'Hibiscus · Vitamin E', price: 26,
    color: '#ef4d78', deep: '#8c1638', light: '#ff7a9c', glow: '#ffa1ba',
    bg1: '#ff6f95', bg2: '#9c1a42',
    stats: { hydration: 76, shine: 96, pigment: 80, wear: 60 },
    props: ['cherry', 'heart'],
    blurb: 'Mirror gloss in hot fuchsia. Laughing is part of the look.',
  },
  {
    id: 'mauve-velvet', no: '07', name: 'Mauve Velvet', short: 'Mauve',
    finish: 'Velvet', ingredients: 'Mauve orchid · Ceramides', price: 26,
    color: '#a45a74', deep: '#532636', light: '#c07a92', glow: '#e6a6bb',
    bg1: '#c07a92', bg2: '#5c2a3a',
    stats: { hydration: 80, shine: 62, pigment: 74, wear: 78 },
    props: ['compact', 'cherry'],
    blurb: 'Dusty mauve with a little smoke in it. After-dark, before bed.',
  },
  {
    id: 'coral-crush', no: '08', name: 'Coral Crush', short: 'Coral',
    finish: 'Satin', ingredients: 'Coral flower · Shea', price: 24,
    color: '#e0524a', deep: '#7a211d', light: '#f47167', glow: '#ff9c8f',
    bg1: '#f47167', bg2: '#8a2c28',
    stats: { hydration: 86, shine: 70, pigment: 76, wear: 68 },
    props: ['heart', 'cherry'],
    blurb: 'Coral with the heat turned up, for long afternoons.',
  },
];

export const shadeById = (id) => SHADES.find((s) => s.id === id);
export const shadeByNo = (no) => SHADES.find((s) => s.no === no);

export const SKINS = [
  { id: 'porcelain', name: 'Porcelain', color: '#f3d8c6', shadow: '#d9b09a', ink: '#8a5a44' },
  { id: 'fair', name: 'Fair', color: '#e9c3a8', shadow: '#c9977a', ink: '#7a4a34' },
  { id: 'honey', name: 'Honey', color: '#cf9c78', shadow: '#a97550', ink: '#5f3623' },
  { id: 'golden', name: 'Golden', color: '#b37c52', shadow: '#8d5c38', ink: '#4c2a17' },
  { id: 'amber', name: 'Amber', color: '#8a5836', shadow: '#683d24', ink: '#371c10' },
  { id: 'espresso', name: 'Espresso', color: '#5b3725', shadow: '#3f2417', ink: '#24120b' },
];

export const CHAPTERS = [
  {
    no: '01', kicker: 'Chapter 01 — The case', title: 'Dressed in gold', short: 'The case', sub: 'Rose-gold case',
    body: 'A weighted rose-gold case, lacquered in the shade it holds. The cap shuts with a magnetic click you can feel.',
    hotspots: [
      { label: 'Magnetic click', sub: 'No snap, no wear', side: 'left', anchor: [-0.3, 2.32, 0.12] },
      { label: 'Seven coats', sub: 'Hand-polished lacquer', side: 'left', anchor: [-0.3, 1.66, 0.12] },
      { label: 'Weighted base', sub: 'Solid zinc core', side: 'left', anchor: [-0.28, 0.22, 0.12] },
    ],
  },
  {
    no: '02', kicker: 'Chapter 02 — The twist', title: 'Twist it up', short: 'The twist', sub: 'Twist it up',
    body: 'One turn and the bullet rises on a brass screw. No wobble, no rattle — just the exact amount you want, every time.',
    hotspots: [
      { label: 'One-hand twist', sub: 'Brass screw drive', side: 'right', anchor: [0.3, 2.12, 0.12] },
      { label: 'Sculpted tip', sub: 'Carved, not moulded', side: 'right', anchor: [0.3, 1.18, 0.12] },
      { label: 'Eight-hour hold', sub: 'Set, not slippery', side: 'right', anchor: [0.28, 0.42, 0.12] },
    ],
  },
  {
    no: '03', kicker: 'Chapter 03 — The formula', title: 'Ruby Rouge', short: 'The formula', sub: 'Ruby Rouge',
    body: 'Twelve per cent pigment, suspended in shea and rose-hip oil. Dense enough to blur the lip, light enough to forget.',
    hotspots: [
      { label: '12% pigment', sub: 'Suspended, not chalky', side: 'left', anchor: [-0.3, 2.24, 0.12] },
      { label: 'Shea butter', sub: 'Cushion, not slip', side: 'left', anchor: [-0.3, 1.1, 0.12] },
      { label: 'Rose-hip oil', sub: 'Cold-pressed', side: 'left', anchor: [-0.28, 0.38, 0.12] },
    ],
  },
  {
    no: '04', kicker: 'Chapter 04 — The finish', title: 'Matte to gloss', short: 'The finish', sub: 'Matte to gloss',
    body: 'A velvet matte that blurs the edge, then catches the light where you move. Featherlight. Never flat.',
    hotspots: [
      { label: 'Blurred edge', sub: 'Soft-focus finish', side: 'right', anchor: [0.3, 2.22, 0.12] },
      { label: 'Mirror gloss', sub: 'Light-reactive', side: 'right', anchor: [0.3, 1.14, 0.12] },
      { label: 'Featherlight', sub: '3.4 g, all day', side: 'right', anchor: [0.28, 0.4, 0.12] },
    ],
  },
];

export const MUSES = [
  { no: '01', title: 'Bare, with bite', shade: 'barely-blush', kicker: 'Off duty · Satin', blurb: 'A barely-there nude, worn with chrome and a straight face.' },
  { no: '02', title: 'Red carpet, red mouth', shade: 'cherry-kiss', kicker: 'Evening · Velvet', blurb: 'Satin dress, velvet lip. Same red, head to toe.' },
  { no: '03', title: 'Hush', shade: 'berry-noir', kicker: 'Macro · Matte', blurb: 'Berry noir, close enough to read the finish.' },
  { no: '04', title: 'Loud & glossy', shade: 'hot-flamingo', kicker: 'Play · Gloss', blurb: 'Mirror gloss in hot fuchsia. Laughing is part of the look.' },
  { no: '05', title: 'The eternal red', shade: 'ruby-rouge', kicker: 'Icon · Matte', blurb: 'The red that started it. Worn by everyone, owned by you.' },
  { no: '06', title: 'Rose, pressed', shade: 'rose-petal', kicker: 'Studio · Cream', blurb: 'A petal-soft rose, pressed into a cream finish.' },
  { no: '07', title: 'Mauve, after dark', shade: 'mauve-velvet', kicker: 'Evening · Velvet', blurb: 'Dusty mauve with a little smoke in it.' },
  { no: '08', title: 'Sun-warmed', shade: 'coral-crush', kicker: 'Day · Satin', blurb: 'Coral with the heat turned up, for long afternoons.' },
  { no: '09', title: 'Pink, on purpose', shade: 'hot-flamingo', kicker: 'Play · Gloss', blurb: 'The pink you can hear from across the room.' },
  { no: '10', title: 'A quiet nude', shade: 'barely-blush', kicker: 'Off duty · Satin', blurb: 'Your lips, only better. Nothing to prove.' },
];

export const REELS = [
  { no: '01', title: 'Love at first swipe', sub: 'Five muses', shade: 'cherry-kiss', time: '0:19', line: 'The red that gets worn, not saved. Five faces, one shade.' },
  { no: '02', title: 'Velvet, two ways', sub: 'Studio pink', shade: 'rose-petal', time: '0:15', line: 'Studio pink, worn two ways — blotted, then glossed.' },
  { no: '03', title: 'Nude, off duty', sub: 'Leather & liner', shade: 'barely-blush', time: '0:29', line: 'A nude that holds its own against leather and a sharp line.' },
  { no: '04', title: 'Fuchsia, up close', sub: 'White room', shade: 'hot-flamingo', time: '0:24', line: 'Mirror gloss, macro lens, no filter. The shine is the story.' },
  { no: '05', title: 'The eternal red', sub: 'Gold & black', shade: 'ruby-rouge', time: '0:27', line: 'A matte red that survives dinner, a kiss, and the walk home.' },
  { no: '06', title: 'Six on one arm', sub: 'The swatch bar', shade: 'mauve-velvet', time: '0:15', line: 'Six shades, one arm, natural light. Pick the one that stays.' },
];

export const MARQUEE = [
  ['One swipe.', 'em'], ['All eyes.', 'b'], ['✦', 'star'], ['Kiss often.', 'b'], ['Stay bold.', 'em'], ['✦', 'star'],
  ['Ten muses.', 'b'], ['Eight shades.', 'em'], ['✦', 'star'], ['One velvet obsession.', 'em'], ['✦', 'star'],
];

export const shadeGradient = (s) => `linear-gradient(158deg, ${s.bg1} 0%, ${s.color} 42%, ${s.bg2} 100%)`;

/* ── Procedural lips artwork ─────────────────────────────────── */
let uid = 0;

const LIP_PATH = 'M450 268c-26-22-58-34-96-31-26 2-49 12-74 16-19 3-37 1-54-5 10 30 30 55 58 72 34 21 75 31 116 28 20-1 36-6 50-13 14 7 30 12 50 13 41 3 82-7 116-28 28-17 48-42 58-72-17 6-35 8-54 5-25-4-48-14-74-16-38-3-70 9-96 31Z';

export function lipsSvg(color, deep, glow, opts = {}) {
  const id = `lp${++uid}`;
  const vb = opts.viewBox || '120 150 660 260';
  const shine = opts.shine !== false;
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0" stop-color="${color}"/>
        <stop offset="0.52" stop-color="${color}"/>
        <stop offset="1" stop-color="${deep}"/>
      </linearGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.5"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${id}o" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${glow}" stop-opacity="0.5"/>
        <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="7"/>
      </filter>
      <clipPath id="${id}c"><path d="${LIP_PATH}"/></clipPath>
    </defs>
    <ellipse cx="450" cy="300" rx="300" ry="120" fill="url(#${id}o)"/>
    <path d="${LIP_PATH}" fill="url(#${id}g)"/>
    <g clip-path="url(#${id}c)" opacity="0.22">
      <path d="M300 240c-4 30-2 62 4 92" stroke="${deep}" stroke-width="3" fill="none"/>
      <path d="M344 232c-4 34-2 70 4 104" stroke="${deep}" stroke-width="2.4" fill="none"/>
      <path d="M386 226c-3 36-1 76 4 112" stroke="${deep}" stroke-width="2.2" fill="none"/>
      <path d="M424 222c-2 40 0 82 3 120" stroke="${deep}" stroke-width="2" fill="none"/>
      <path d="M476 222c2 40 0 82-3 120" stroke="${deep}" stroke-width="2" fill="none"/>
      <path d="M514 226c3 36 1 76-4 112" stroke="${deep}" stroke-width="2.2" fill="none"/>
      <path d="M556 232c4 34 2 70-4 104" stroke="${deep}" stroke-width="2.4" fill="none"/>
      <path d="M600 240c4 30 2 62-4 92" stroke="${deep}" stroke-width="3" fill="none"/>
    </g>
    ${shine ? `
      <ellipse cx="372" cy="322" rx="44" ry="15" fill="#fff" opacity="0.24" filter="url(#${id}b)"/>
      <ellipse cx="542" cy="322" rx="48" ry="14" fill="#fff" opacity="0.22" filter="url(#${id}b)"/>
      <ellipse cx="450" cy="352" rx="72" ry="11" fill="#fff" opacity="0.16" filter="url(#${id}b)"/>
      <path d="M300 260c38 6 74 16 108 33" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.2" filter="url(#${id}b)"/>
      <path d="M600 260c-38 6-74 16-108 33" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.2" filter="url(#${id}b)"/>
      <path d="${LIP_PATH}" fill="url(#${id}h)" opacity="0.1" style="mix-blend-mode:screen"/>
    ` : ''}
    <path d="${LIP_PATH}" fill="none" stroke="${deep}" stroke-opacity="0.55" stroke-width="2.4"/>
  </svg>`;
}

/* ── Procedural props ────────────────────────────────────────── */
export function propSvg(kind) {
  const id = `pr${++uid}`;
  if (kind === 'cherry') {
    return `<svg viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="${id}a" cx="35%" cy="28%" r="75%">
          <stop offset="0" stop-color="#ff8a92"/><stop offset="0.45" stop-color="#c2173a"/><stop offset="1" stop-color="#52040f"/>
        </radialGradient>
        <radialGradient id="${id}b" cx="32%" cy="26%" r="75%">
          <stop offset="0" stop-color="#ff9aa1"/><stop offset="0.45" stop-color="#a30f2d"/><stop offset="1" stop-color="#3f030c"/>
        </radialGradient>
      </defs>
      <path d="M30 50C26 32 34 20 48 14" stroke="#6a8a3e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M47 48C49 33 56 24 68 20" stroke="#6a8a3e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M45 14c6-6 14-6 18 0-6 5-13 5-18 0Z" fill="#7fa64b"/>
      <circle cx="28" cy="62" r="19" fill="url(#${id}a)"/>
      <circle cx="52" cy="66" r="16" fill="url(#${id}b)"/>
      <ellipse cx="22" cy="55" rx="6" ry="4" fill="#fff" opacity="0.45" transform="rotate(-25 22 55)"/>
      <ellipse cx="47" cy="59" rx="5" ry="3.4" fill="#fff" opacity="0.4" transform="rotate(-25 47 59)"/>
    </svg>`;
  }
  if (kind === 'heart') {
    return `<svg viewBox="0 0 90 84" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="${id}a" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stop-color="#ff9aab"/><stop offset="0.4" stop-color="#d42a4c"/><stop offset="1" stop-color="#5e0718"/>
        </linearGradient>
      </defs>
      <path d="M45 78C20 60 6 46 6 28 6 15 16 6 28 6c8 0 14 4 17 9 3-5 9-9 17-9 12 0 22 9 22 22 0 18-14 32-39 50Z" fill="url(#${id}a)"/>
      <ellipse cx="29" cy="24" rx="10" ry="6" fill="#fff" opacity="0.42" transform="rotate(-28 29 24)"/>
      <path d="M45 78C20 60 6 46 6 28 6 15 16 6 28 6c8 0 14 4 17 9 3-5 9-9 17-9 12 0 22 9 22 22 0 18-14 32-39 50Z" fill="none" stroke="#ffd0d8" stroke-opacity="0.35" stroke-width="1.5"/>
    </svg>`;
  }
  // powder compact
  return `<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="${id}a" cx="35%" cy="30%" r="80%">
        <stop offset="0" stop-color="#f6d6b4"/><stop offset="0.5" stop-color="#c98b5e"/><stop offset="1" stop-color="#6e3a1f"/>
      </radialGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0" stop-color="#f3cba6"/><stop offset="0.55" stop-color="#c78a5f"/><stop offset="1" stop-color="#7b4526"/>
      </linearGradient>
    </defs>
    <ellipse cx="45" cy="52" rx="34" ry="16" fill="#3a0a12" opacity="0.35"/>
    <circle cx="45" cy="45" r="33" fill="url(#${id}b)"/>
    <circle cx="45" cy="43" r="27" fill="url(#${id}a)"/>
    <circle cx="45" cy="43" r="27" fill="none" stroke="#7a3f22" stroke-opacity="0.35" stroke-width="1"/>
    <circle cx="45" cy="43" r="18" fill="#e8b98f" opacity="0.5"/>
    <ellipse cx="34" cy="30" rx="9" ry="4" fill="#fff" opacity="0.3" transform="rotate(-25 34 30)"/>
    <circle cx="45" cy="43" r="33" fill="none" stroke="#ffdcb9" stroke-opacity="0.4" stroke-width="1.5"/>
  </svg>`;
}
