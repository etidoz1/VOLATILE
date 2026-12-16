# VOLATILE — First Contact

An original mobile-first military FPS prototype. The current visual foundation uses a real-time Three.js WebGL scene rather than the previous 2.5D ray-cast renderer.

## Current urban 3D pass
- Landscape-first mobile layout with a rotate-to-landscape prompt.
- 3D urban blockout: building facades, windows, rooftops, street surface, road markings, street furniture, lamps and trees.
- Procedural parked cars, vans and trucks, plus civilian pedestrians.
- First-person camera, 3D rifle model, lighting, shadows and distance fog.
- Existing movement, touch look, firing, reload and enemy gameplay systems are retained.

## Run
Serve the repository over HTTP (GitHub Pages works). Three.js is loaded as an ES module from jsDelivr, so an internet connection is required.

## Important
This is an early procedural 3D environment pass, not a finished AAA asset pack. The people, vehicles and buildings are procedural low-poly placeholders. The next production pass should replace them with licensed, detailed GLB/GLTF models, character animations, vehicle movement, sound and expanded city districts.
