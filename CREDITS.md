# Credits

## Third‑Party Libraries

| Library | Version | Purpose |
|---------|---------|---------|
| [Three.js](https://threejs.org/) | 0.187.0 | 3D rendering — lathed geometry, materials, scene graph, PerspectiveCamera, OrthographicCamera, WebGLRenderer, PMREMGenerator, RoomEnvironment, DirectionalLight, SpotLight, HemisphereLight, MeshStandardMaterial, MeshBasicMaterial, Mesh, Group, CylinderGeometry, LatheGeometry, TorusGeometry, PlaneGeometry, CanvasTexture |
| [GSAP](https://gsap.com/) | 3.15.1 | Animation engine — ScrollTrigger for scroll‑driven poses, gsap.to/fromTo for all tweens, gsap.utils.toArray, overwrite management |
| [Lenis](https://github.com/stschlenker/lenis) | 1.3.30 | Smooth inertial scrolling — lerp-based, wheel/touch multipliers, raf‑synced `lenis.raf()` |
| [Bodoni Moda](https://github.com/google/fonts/) | N/A | Serif typeface — self‑hosted via `@font-face` in `src/style.css` |
| [Inter](https://github.com/rsms/inter) | N/A | Sans typeface — self‑hosted via `@font-face` in `src/style.css` |

## Fonts

- **Bodoni Moda** — Google Fonts, loaded via CSS `font-family: "Bodoni Moda", Georgia, serif`. Used for all headings, chapter titles, shade numbers, and the preloader wordmark.
- **Inter** — Google Fonts, loaded via CSS `font-family: Inter, system-ui, sans-serif`. Used for all UI text, body copy, captions, and the HUD.

## Asset Generation

- **Favicon** (`public/favicon.svg`) — generated from the VELOURA wordmark, 32×32 SVG. Created with a canvas‑based script that draws each letter at 600pt weight.
- **Swatch PNGs** — pre‑rendered once at boot via `prerenderShades()` in `src/gl/prerender.js`. Each shade is rendered to a 440×680 PNG using an isolated Three.js scene + perspective camera + SRGB output. The 8 PNGs are handed to the swatch card UI.
- **All other artwork** — purely procedural: lathed Three.js geometry, SVG lip paths, CSS linear/radial gradients. No stock photos, no model files, no third‑party imagery.

## Design & Build

- **Brand & visual direction** — Sharat S Unnithan
- **Code, 3D geometry, shaders, and interactions** — Sharat S Unnithan
- **Typography** — Google Fonts (Bodoni Moda, Inter)
- **Hosting** — GitHub Pages (project folder: `/home/shrdx/veloura`, unrelated to the Hunter CTF repository)

## Brand Constraints

- The site **must not reference** Roselle, the original repo (`alagappan567/lipstick-3d-site-notes`), or its author anywhere.
- The credits file **must not** mention the original creator or repo.
- The site is “built by me — means Sharat S Unnithan.”
- Brand name: **VELOURA — Lip Atelier**
- Palette: deep wine/ruby/rose gold/cream
- Typeface: Bodoni Moda + Inter

---

*Generated for the VELOURA portfolio project. All code and artwork is original 2026.*