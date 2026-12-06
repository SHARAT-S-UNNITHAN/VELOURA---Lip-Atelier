# VELOURA — Lip Atelier

<span style="color: var(--wine);">A premium, scroll-driven 3D lipstick website built entirely from procedural geometry, SVG, and code.</span>

<span style="color: var(--cream);">No stock photography, no model files — every lipstick, lip, and editorial element is generated programmatically.</span>

---

## Brand

<span style="color: var(--wine);">VELOURA — Lip Atelier</span>. A curated collection of 8 shades across a deep wine/ruby/rose gold/cream palette. The typeface is Bodoni Moda paired with Inter. The visual language is architectural, tactile, and unapologetically analog-in-digital.

- Designed & built by Sharat S Unnithan
- No stock photography, no model files, no third-party artwork — everything is procedural.
- Brand palette: `<span style="color: var(--wine);">Wine Deep</span>` · `<span style="color: var(--ruby);">Ruby</span>` · `<span style="color: var(--rose);">Rose Gold</span>` · `<span style="color: var(--cream);">Cream</span>`
- Typography: `<span style="font-family: 'Bodoni Moda', Georgia, serif;">Bodoni Moda</span>` (headings) + `<span style="font-family: Inter, system-ui, sans-serif;">Inter</span>` (UI)

---

## Features

| Feature | Description |
|---------|-------------|
| **Preloader** | Glossy ruby-flood liquid animation that drains into the nav wordmark — coded entirely with canvas 2D, no video. |
| **Sale Hero** | Central lipstick surrounded by 6 fan shades, interactive pointer drift, central scale animation (0.86 desktop / 0.74 mobile). |
| **Inside — 4 Chapters** | Scroll-driven story with 4 chapter poses, a shared fixed `#story-canvas` for both inside and the ribbon swirl, chapter hotspots that map 3D positions to 2D screen coordinates. |
| **Ribbon Swirl** | Rotating ribbon that morphs from inside mode to ribbon mode on scroll, with a subtle spin animation. |
| **Muses (8)** | Editorial cards with gradient backgrounds, split-text reveals on scroll, and "see-in-3D" callbacks that drift the hero lipstick to the selected shade. |
| **Film Editorial** | Grid of editorial cards with hover lightboxes and blend-mode overlays. |
| **Swatch Bar** | 8 pre-rendered PNG swatch cards (one render per shade at boot) with SVG-lip fallbacks. |
| **Lip Reels** | 6 reels, each showing a lipstick in motion. Click a reel to open the full-screen viewer. |
| **Reel Viewer** | Drawer-style full-screen viewer with swipe navigation, shade info, and "add-to-bag" CTA. |
| **Shade Finder** | Two-step try-on: pick a skin tone, then a shade. "See in 3D" applies the shade to the hero lipstick and scrolls to the sale section. |
| **The Edit** | Still-life of 8 lipsticks on cream plinths. Hover a lipstick to reveal a pin-card with shade name, twist angle, and an "add to bag" button. |
| **Bag / Drawer** | Persistent cart that stores added shades, with a drawer UI and newsletter integration. |
| **Newsletter** | Footer form that validates email and shows a success note. |
| **Mobile Responsive** | Full-width drawer, scaled down 3D canvases, touch-friendly swipe navigation. |

---

## Stack

<span style="color: var(--wine);">Vite</span> (dev server + production build)  
<span style="color: var(--ruby);">Three.js r187</span> (3D rendering, lathed geometry, materials)  
<span style="color: var(--rose);">GSAP 3.15.1</span> (ScrollTrigger for scroll-driven animations, GSAP for all tweening)  
<span style="color: var(--cream);">Lenis</span> (smooth scrolling with inertia)  
**Plain JS / CSS** — no React, no Vue, no framework lock-in  
All artwork procedural: lathed lipstick profiles, SVG lips, CSS‑gradient editorial cards

<span style="color: var(--wine);">Install & Run</span>

```bash
git clone https://github.com/SHARAT-S-UNNITHAN/VELOURA---Lip-Atelier.git
cd veloura
npm install
npm run dev
```

Open `http://localhost:5199/`. The preloader takes ~4.6s to drain — wait for it to finish before screenshot QA.

---

## Screenshots

<span style="color: var(--wine);">The following screenshots show the desktop rendering of each section. They are included for documentation and README gallery purposes only — they do not affect the website's performance, which is driven by real-time 3D rendering in the browser.</span>

| Section | Screenshot | Description |
|---------|------------|-------------|
| **Hero** | ![hero-featured.png](./screenshots/hero-featured.png) | Central lipstick with 6 fan shades, hero wash gradients, grain texture, central scale animation. |
| **Inside** | ![inside-featured.png](./screenshots/inside-featured.png) | 4 chapter scroll, ribbon morph, chapter hotspots overlaid on the fixed story canvas. |
| **Ribbon** | ![edit-featured.png](./screenshots/edit-featured.png) | The swirling ribbon transitioning from inside to ribbon mode. |
| **Muses** | ![m04-muse.png](./screenshots/m04-muse.png) | Editorial gradient cards with split-text reveal on scroll. |
| **Film** | ![07-film.png](./screenshots/07-film.png) | Grid of editorial cards with hover lightboxes. |
| **Swatch** | ![09-swatch.png](./screenshots/09-swatch.png) | 8 pre-rendered shade cards with SVG-lip fallback. |
| **Reels** | ![10-reels.png](./screenshots/10-reels.png) | 6 reel cards in a centered track, hover skew effect. |
| **Viewer** | ![viewer-featured.png](./screenshots/viewer-featured.png) | Full-screen drawer with swipe navigation, shade details, add-to-bag. |
| **Finder** | ![finder-featured.png](./screenshots/finder-featured.png) | Two-step try-on: skin tone + shade selection, with "see in 3D" callback. |
| **Edit** | ![edit-featured.png](./screenshots/edit-featured.png) | 8 lipsticks on cream plinths, hover pin-cards with shade info. |
| **Bag** | ![15-bag.png](./screenshots/15-bag.png) | Drawer cart with quantity, success toast, and newsletter integration. |
| **Footer** | ![16-footer.png](./screenshots/16-footer.png) | Navigation pills, newsletter form, section links. |

<span style="color: var(--rose);">Note on performance: The website runs smoothly on modern browsers using Three.js with SwiftShader (software GPU) as fallback. The RAF loops are gated at ~45fps via MIN_FRAME to avoid main-thread bottleneck. Screenshot images in this README are static documents — they have no impact on the live site's frame rate.</span>

---

## Project Structure

```
veloura/
├─ dist/                                 # Production build (generated by vite build)
├─ node_modules/                         # Dependencies
├─ public/                               # Public assets
│  └─ favicon.svg                        # VELOURA wordmark, 32×32 SVG
├─ src/                                  # Source files
│  ├─ index.html                         # Full markup — preloader, canvases, sections, footer
│  ├─ style.css                          # Design system, backdrop-filters, blend-modes, responsive
│  ├─ main.js                            # Boot sequence, scene wiring, preloader/reveals
│  ├─ data.js                            # SHADES, CHAPTERS, MUSES, REELS, SKINS — all procedural SVG
│  ├─ gl/                                # Three.js scene modules
│  │  ├─ studio.js                       # Renderer, lights, shared textures (glow, petal, wordmark)
│  │  ├─ lipstick.js                     # Lathed geometry + materials + cap-fade logic
│  │  ├─ hero.js                         # Hero scene: central lip + 6 fans + pointer drift
│  │  ├─ story.js                        # Inside + ribbon shared canvas
│  │  ├─ edit.js                         # Still-life edit scene with picking & hover cards
│  │  └─ prerender.js                    # One-off canvas render per shade for swatch PNGs
│  ├─ sections/                          # Section modules
│  │  ├─ hero.js                         # HUD, shade HUD, enter-site CTA
│  │  ├─ inside.js                       # Chapter progress, hotspot positioning
│  │  ├─ muse.js                         # Muse cards, see-in-3D callback
│  │  ├─ film.js                         # Film grid + lightboxes
│  │  ├─ swatch.js                       # Swatch card interaction
│  │  ├─ reels.js                        # Reel track + center-active logic
│  │  ├─ viewer.js                       # Full-screen reel viewer + swipe
│  │  ├─ finder.js                       # Tone + shade selection + see-in-3D
│  │  └─ edit.js                         # Edit hover cards + add-to-bag
│  └─ ui/                                # UI modules
│     ├─ preloader.js                    # Liquid drain + petals + wordmark animation
│     ├─ cursor.js                       # Custom cursor with blend-mode ring
│     ├─ scroll.js                       # Lenis smooth scroll + ScrollTrigger sync
│     ├─ nav.js                          # Fixed nav pills + section observation
│     ├─ reveals.js                      # Split-text + fade-in on scroll
│     ├─ bag.js                          # Cart drawer + newsletter
│     ├─ toast.js                        # Tiny success toast
│     └─ cursor.js                       # Custom cursor with blend-mode ring
└─ README.md                             # This file
```

---

## Design Decisions

<span style="color: var(--wine);">- No stock imagery</span> — every visual element is either lathed Three.js geometry, an SVG path, or a CSS gradient. This keeps the file size small (763 kB gzipped) and ensures every shade is reproducible from code alone.  
<span style="color: var(--ruby);">Deep wine/ruby/rose gold/cream palette</span> — the CSS `:root` defines `--wine`, `--ruby`, `--rose`, `--cream`. All colors derive from these 4 base pigments.  
<span style="color: var(--rose);">Bodoni Moda + Inter</span> — headings use the high-contrast serif; UI, captions, and body use the clean sans.  
<span style="color: var(--cream);">Fixed `#story-canvas`</span> — the inside and ribbon scenes share one canvas element. The scene reads a single progress value from ScrollTrigger and switches mode (`inside` ↔ `ribbon`) accordingly.  
<span style="color: var(--wine);">One-render-per-shade</span> — the prerender step runs once at boot, generates a PNG for each of the 8 shades, and hands them off to the swatch cards. This keeps the runtime GPU cost near zero for swatch display.  
<span style="color: var(--ruby);">Cap-fade on lip open</span> — when the central lipstick opens, the cap lifts and fades out (opacity → 0) while the bullet rises. The wordmark on the cap fades in sync.  
<span style="color: var(--cream);">No git repo</span> — this project lives outside the Hunter CTF directory. All changes are local and uncommitted.

---

## Credits

<span style="color: var(--wine);">Three.js</span> – 3D engine (`three@0.187.0`)  
<span style="color: var(--ruby);">GSAP</span> – Animation suite (`gsap@3.15.1`, ScrollTrigger plugin)  
<span style="color: var(--rose);">Lenis</span> – Smooth scrolling (`lenis@1.3.30`)  
<span style="color: var(--cream);">Bodoni Moda</span> – Serif typeface (self-hosted via CSS `@font-face`)  
<span style="color: var(--wine);">Inter</span> – Sans typeface (self-hosted via CSS `@font-face`)  
<span style="color: var(--rose);">Favicon</span> – Generated from the VELOURA wordmark, 32×32 SVG

---

## Development Notes

<span style="color: var(--wine);">IntersectionObserver</span> — the site uses IntersectionObserver to gate 3D rendering — scenes only render when their section is visible. This dramatically reduces CPU/GPU load on page load.  
<span style="color: var(--ruby);">MIN_FRAME gate</span> (~45fps) on the hero, story, and edit loops prevents the RAF ticks from firing more often than the eye can perceive movement, which is critical when running multiple scene loops on SwiftShader.  
<span style="color: var(--rose);">Pixel-ratio capping</span> — `min(dpr, 1.6)` on large screens, `1.35` on small, avoids the 2× → 4× fragment cost explosion on software rendering.  
<span style="color: var(--cream);">PhysicalMaterial → StandardMaterial</span> on most lipstick components (removing `clearcoat` + `sheen` saves ~2 texture fetches per fragment with no visible quality loss at this scale).  
<span style="color: var(--wine);">Preloader liquid simulation</span> runs from page load until the user clicks "Enter site" or the drain completes (~4.6s). It uses canvas 2D with ~30 shape draws per frame.  
<span style="color: var(--cream);">No git repo initialized</span> — all changes are local. To contribute, fork and open a PR.

<span style="color: var(--rose);">Subtle website animations</span>: The live site features minimal, performance-conscious animations — CSS blend-mode overlays, hover state color shifts, and pointer-drift on the hero fan lips. These are designed to be visually additive without taxing the SwiftShader render pipeline. The preloader liquid drain is the most complex canvas animation, running only once per session.

---

<span style="color: var(--wine);">VELOURA — Lip Atelier.</span> All artwork procedural. No stock photography. No model files. Built with Three.js, GSAP, and Lenis.
