# Frosted Christmas

A mobile-first, full-screen glyph Christmas experience.

## Run

Open `index.html` through a local static server (for example VS Code Live Server). The flower renderer is preserved as `src/flower-engine.html` and is loaded as its own isolated scene. The parent experience controls the READY → gift → flower → greeting sequence.

## Project layout

- `index.html` — application shell
- `src/styles.css` — full-screen layout and scene transitions
- `src/app.js` — scene state, glyph text, gift reveal and snow particles
- `src/flower-engine.html` — original uploaded UX Pilot flower effect, preserved intact

No build step or external runtime dependency is required.
