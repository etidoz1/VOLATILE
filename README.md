# VOLATILE

**VOLATILE** is an original mobile-first military first-person shooter project. This repository starts with a playable browser prototype so we can build and test the core gameplay before moving the project into Godot for full 3D production.

## Current build
- First-person ray-cast environment (2.5D prototype renderer)
- Keyboard and touch controls
- Movement, collision, aiming, firing and reloading
- Enemy patrol/chase behaviour and hit detection
- Player health, ammunition and mission objective
- Extraction-zone win condition and game-over/restart flow
- Responsive HUD designed for phones and desktop

> This is the first playable foundation, not the finished 3D game. The ray-cast renderer is deliberately lightweight. Godot will be used later for true 3D models, animation, physics, sound and expanded levels.

## Run
Open `index.html` in a modern browser, or enable GitHub Pages from **Settings → Pages → Deploy from a branch → main / root** and open the published URL. No build tools or external libraries are required.

## Controls
- **Desktop:** W/A/S/D move, mouse or ←/→ turn, click/Space fire, R reload, Shift sprint, Esc releases pointer lock.
- **Mobile:** left pad moves, drag the right side of the screen to look, FIRE shoots, RELOAD reloads, SPRINT toggles faster movement.

## Project structure
- `index.html` — game shell and HUD
- `styles.css` — responsive interface and touch controls
- `src/config.js` — gameplay tuning
- `src/world.js` — map, collision and enemy spawn data
- `src/engine.js` — ray-cast renderer and world projection
- `src/input.js` — keyboard, pointer and touch input
- `src/game.js` — game loop, combat, AI and mission state
- `tests/core.test.js` — basic automated logic tests

## Development plan
1. Play-test this browser prototype and fix issues.
2. Improve enemy behaviours, mission flow, weapons and level design.
3. Port the proven mechanics into Godot as a true 3D Android game.
4. Add original 3D assets, animation, audio, optimisation and later multiplayer.

## Original IP
VOLATILE is an independent original project. It is inspired by the first-person military shooter genre, not a copy of another game's maps, characters, branding or assets.
