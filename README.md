# VOLATILE — First Contact

VOLATILE is an original landscape-first mobile military FPS prototype. The browser build now uses a Three.js WebGL 3D scene instead of the earlier 2.5D ray-cast renderer.

## Current build
- Landscape-first phone layout with native orientation-lock request and a rotate-phone fallback.
- Expanded 20 × 18 urban district with connected streets, sidewalks, residential blocks, mansion-style homes, shopfronts, road markings, streetlights and trees.
- Procedural parked and moving cars, vans, buses and trucks.
- Animated pedestrians with walking, street-vending, maintenance and carrying behaviours.
- Articulated hostile soldiers with animated limbs and chase behaviour.
- Three selectable first-person weapons: assault rifle, SMG and tactical shotgun, each with its own model, magazine, reserve ammunition, damage, fire rate and reload timing.
- Weapon sway, recoil, muzzle flash and reload movement.
- Mobile touch movement/look/fire/reload/sprint and weapon cycling; desktop WASD/mouse and number-key weapon selection.

## Controls
- Mobile: hold the left movement pad, drag the right side to look, use FIRE / RELOAD / SPRINT / WEAPON.
- Desktop: WASD to move, mouse to look, click or Space to fire, R to reload, 1/2/3 to switch weapons.

## Run
Serve the repository over HTTP (GitHub Pages works). Three.js is loaded as an ES module from jsDelivr, so an internet connection is required.

## Asset quality note
This is a procedural 3D production blockout, not a finished photorealistic asset pack. Buildings, people, vehicles and weapons are assembled from geometry in code. The new scale, animation, traffic, weapon handling and district layout are functional foundations; detailed licensed GLB/GLTF assets, higher-fidelity textures, voice/audio, vehicle collision and deeper mission content remain future production work.
