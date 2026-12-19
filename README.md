# Frosted Christmas

A responsive, full-screen Three.js Christmas experience built around a screen-space glyph renderer.

## Experience

- READY → OPEN → flower reveal and bloom → Merry Christmas → ACCEPT.
- Procedural 3D gift box, ribbon, bow, flower petals, stem and leaves.
- Screen-space character rendering with a brightness-mapped glyph atlas and depth-aware edge accents.
- Secondary glyph-like detail points attached to the flower petals.
- Procedural 3D snowfall.
- Touch-friendly, mouse-click and keyboard-accessible action button.
- Responsive camera framing for portrait phones, landscape devices, tablets and desktop screens.
- Respects reduced-motion preferences and pauses rendering while the page is hidden.

## Run

Serve the repository root with any static HTTP server, then open `index.html`. The project uses an import map to load Three.js from jsDelivr; no build step is required.

GitHub Pages can serve the repository directly from the configured branch and folder.

## Structure

- `index.html` — app shell and Three.js import map.
- `Src/app.js` — 3D scene, animation state machine and screen-space glyph renderer.
- `Src/styles.css` — full-screen responsive layout and accessible interaction target.
- `Src/flower-engine.html` — preserved earlier flower experiment; not loaded by the current experience.

## Notes

The current implementation is an initial integrated build. The shader and procedural models are intentionally kept modular for further refinement of petal geometry, glyph density, lighting, depth outlines and device-specific performance.
