# Resonance environment scaffold 0.1

Separate art-development branch based on Prototype 2.1.0 (Attunement). The existing gameplay files are untouched.

## Workflow
1. Serve the repository root using a local static server (e.g. `python -m http.server 8000`).
2. Open `http://localhost:8000/environment-lab.html`. Orbit or pinch, toggle ground view, change the seed and vegetation detail, and export the JSON manifest.
3. Optional Blender round trip: `blender --background --python environment/build_blender.py -- temple-210.json temple.blend temple.glb`. Blender 4.x is expected; its Python export path has not been executed yet.
4. Edit or replace generated visual kits independently; integrate only after comparing against the active gameplay geometry.

## Architecture
- `generator.mjs`: deterministic, dependency-free recipe, material library, modular primitive kits, reserved corridors and anchors. Terrain, surfaces, architecture, vegetation, artifacts and resonance decorations use a common meter-scale manifest.
- `environment-lab.html`: independent Three.js 0.180 preview, mobile orbit/pinch and instancing. Draw-call and triangle stats reflect actual renderer output.
- `build_blender.py`: manifest consumer, shared primitive mesh data, organized collections and GLB export. Converts Y-up coordinates into Blender Z-up.
- `temple-210.json`: generated default reference manifest. Not a collision or navigation mesh.

Fixed landmarks use coordinates from Attunement where appropriate; the preview is not a drop-in gameplay world. Reserved corridors constrain decorative scatter. The preview bridge stones are not a solution or a game-state change. Radial inlays are visual motifs, not computed pressure fields. No explorer mesh included. No paid services or AI generation needed.

## Next integration gate
- Verify rendering on iPhone and Blender output; inspect materials and axes.
- Add reusable weathering textures, beveled/irregular stone variants, foliage silhouettes, terrain contours, and a subtle modern-retro shader.
- Design resonant forms from the actual field solver and expose gameplay anchors without modifying acoustic boundaries.
- Replace selected ImmersionArt scenery in a separate game build, test camera fade and navigation, and preserve 2.1.0's Observer and Attunement mechanics.

## Checks
Seed determinism, different-seed variation, zero-density scatter, positive dimensions, material references and unique IDs checked during generation. Browser and Blender execution not yet verified.
