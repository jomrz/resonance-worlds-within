# Resonance: Worlds Within | Project handoff

**December 29, 2026 · Build 63 · Green Study and mansion**

Start with the [live study](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62&quality=fine). The current priority is making exploration feel effortless and the house feel like a physical place. Preserve the contrast between a believable, slightly unsettling mansion and Blue, a silly creature who loves being there.

**Build 63 · Green Study furnishings**

[Desk view](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=63&desk=1). Choose convincing silhouettes, scale, wear and light response from gameplay distance. The mansion uses late Victorian through 1940s references. Keep other worlds grounded but distinct. Source free assets directly first. Use tools/pack.mjs with Node 24 and ImageMagick 6 to fetch or read the two reviewed Khronos assets from an external cache, then run node tests/desk.mjs and node tests/route.mjs. The generated dist/writing-desk.glb contains five material groups. Retain dist/credits.html and its link for the Wayfair license. Fit and loader checks passed. Visual review and phone performance remain open.

**Build 62 · Observer**

[Try Observer](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62&observer=1). Fresh players start with the field in the study. Once the cat has answered, this opens the pump tuner. Observe or O switches the mansion field while walking. The pump remains tunable after crossing. Bubble vision now uses the original resonance.js lens and echo.js sheet with live return points. The route test checks pass selection and inputs with a stub renderer. GPU visuals and phone performance still need review.

**Build 61 · The pump room**

[Begin in the study](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62). Turn around and walk down the Long Hall to the cat at the opening (z 14). Call, follow the brass tacks, lift the hatch at x -15.7, descend to the water and Observe. Match the waves at 4 Hz for 1.25 seconds. The bridge rises, then control returns to Blue. Cross to the round light and use Baths. Dreams includes Return to mansion.

The browser stores progress under `resonance.undertone.1`. Fresh Baths links route through the mansion until the first crossing. Mall links remain direct. Use a fresh browser profile to replay. `dist/undertone.js` manages state and walkable boundaries. `dist/pumps.js` builds the new wing and drives its action prompts. GitHub development is canonical. The laptop is for Blender.

Run `node tests/route.mjs` from the repo root with Node 24 for geometry, movement, gating, camera sightlines, persistence and return checks. It stubs rendering and model loads. Browser preview was declined. Next verify the rendered journey and mobile controls, then record real phone performance before adding expensive lighting.

## Get running

- [GitHub development branch](https://github.com/jomrz/resonance-worlds-within/tree/development) · [v59 game commit](https://github.com/jomrz/resonance-worlds-within/commit/60e9cb09aef9933ab133c475c9598017647ef412). The active code is under `dist/`. Root HTML files and `environment/` are older prototypes. The root index launches a different game.
- Work on `development`. Check for newer commits and local edits before starting. The last verified game commit was `60e9cb0`, following movement update `0d3c068` and wandering halls `51085c1`.
- From the repository root, run the following with Python 3. There is no bundler or installation step.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [localhost study](http://127.0.0.1:8080/study.html). Use HTTP so WebGL can load the local Three.js modules, textures and GLB models. For local test links, append the query strings below to `study.html`.

| Where to start | What to try |
| --- | --- |
| [Green Study](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62) | Walk to the desk, climb the spiral and inspect the glowing circular opening by the books. Turn around from spawn for the Long Hall. |
| [Portrait hall](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62&hall=1) | Check camera clearance and the changing light along the runner. |
| [Wandering Hall doors](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62&wander=1) | Use Open. Take the glowing round-pane exit, then try a second trip and backtrack. |
| [Inside the walls](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62&walls=1) | Find the coat button. The lower path runs under the ramp to the gallery. The far sloping beam leads up to the window nook. Face the broken lath to peek through. |
| [Round-window room](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62&window=1) | Test Look, Back, the doorway button and walking around the books, spool and seat. |
| [Upper gallery](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62&dream=1) | Follow the surreal wing. Test the pages, Pulse and Through. |
| [Mobile diagnostics](https://resonance-baths.etherealfrond3.chatgpt.site/study?v=62&quality=balanced&fps=1) | Watch frame rate, slowest frame time and movement speed. |
| [Scribble lab](https://resonance-baths.etherealfrond3.chatgpt.site/nook.html?from=study) | Separate 2D scene reached from the study. Distinct from the 3D window room. |

The query parameter `v` helps refresh cached files. It does **not** pin an old deployment. For an exact comparison, serve the corresponding Git commit in a separate checkout.

**Mansion controls.** WASD or arrow keys move. Left Shift runs. Drag to look. C recenters. E, Space or F triggers the current action. P toggles diagnostics. On touch, steer with the left stick, drag to look and tap the labeled action. Push the stick farther to run. The quality button cycles Light, Balanced and Fine in place.

## What matters creatively

The house should feel familiar until its proportions stop making sense. A human-scale hall can lead into the gap behind plaster without an obvious shrinking effect. Leave negative space. The mouse routes should feel forgotten, with joists, nail tips, cables and glimpses of other rooms. The little round-window nook is a rare place of comfort. Keep its window and the spiral staircase.

The green study sets the visual standard. Think tall, turn-of-the-century architecture with scientific equipment from the 1940s or earlier. Keep it furnished and used, somewhere between opulent and bare. Cool rain outside, warm lamps and dark green recesses should guide the eye. Preserve enough floor contrast to navigate. The surreal elements work best when a player notices them without an announcement.

Blue has a pear-shaped body, flat eyes, a small head accent, floppy feet and long winglike arms. His excited walk comes from springy ankles, fairly straight knees, loose arms and a little sideways jiggle. Keep animation reactions independent of collision movement. The black cat should be elusive, usually upright in a trench coat, then dropping to all fours to slip away.

### Story fragments, still open

- Four scribble friends are blue, green and two subtly different maroons. Their luminous lines organize and scatter to convey expression. Whether Blue is also a scribble in another state remains undecided.
- In the tall-building dream, the cat gives the group an entry code and sneaks away. The friends search different floors for test answers. When they fail, they cross out teachers’ portraits by the doors. Blue witnesses this while heading toward the roof. An elevator may matter. Leave the mission unresolved.
- Possible future places include the courtyard tower, a mountainside slide and a basement descent into the Baths. The basement connection is still a concept. A natural next mansion extension is the gap between floors, with distant footsteps and glimpses through boards.

## Where to change things

All paths below are relative to `dist/`.

| Files | Responsibility and cautions |
| --- | --- |
| `study.html`, `study.js` | Entry point, HUD, room construction, input ownership, collision cells, stairs, camera, render loop, quality and diagnostics. Static blockers must be registered before the cell index is built. |
| `atelier.js` | Study surface shaders, window landscape, fixture details and additional character poses. Keep the order of undo, base rig animation and additive pose. |
| `mansion.js`, `wallspace.js` | Main hall, stair gallery, nook, wall routes, heights, movement limits and camera limits. The same X/Z can be above or below the ramp. Preserve the incoming height when choosing a floor. |
| `wandering.js` | Generates a fresh connected corridor with four to eight turns per visit. Distance drives progression. Backtracking returns to the original entrance. The final door varies among four familiar places and avoids consecutive repeats. |
| `reverie.js`, `joinery.js` | Surreal upper wing and lighting transitions, plus geometry helpers for overlapping surfaces. Check material seams at grazing angles. |
| `poses.js`, `blue.glb` | Base movement rig. Check other scenes before changing shared animation. |
| `messenger.js`, `messenger.glb`, `cat.html` | Cat encounters, model and preview. Preserve character-space animation. |
| `fittings.glb` | Authored furniture and props. Material assignment depends on mesh names. Check the finish lookup before re-exporting. Use Blender only on Joe’s laptop. |
| `nook.html`, `nook.js` | Scribble experiments and return to the study. |
| `index.html`, `bath.js`, `mall.js` | Separate Baths and Mall runtime. Mansion controls and rendering changes do not automatically apply here. |

### Other worlds

[Sunken Baths](https://resonance-baths.etherealfrond3.chatgpt.site/?world=baths&seed=221332) and [Mall World](https://resonance-baths.etherealfrond3.chatgpt.site/?world=mall&seed=221332) share a repeatable test seed. The [Baths plan editor](https://sunken-baths-plan.etherealfrond3.chatgpt.site/) is a separate project.

The Baths emphasize vertical sightlines, a sparse column grid, suspended crossings, streams, waterfalls and a deep flooded bottom with a perimeter climb. Observer mode is intended to reveal resonance from Blue’s current position. The bubble idea connects smooth steering, pulse and a well-timed burst. Mall World draws on dream reports, with unstable lettering, humanlike NPCs, distinct mannequins and a Ferris wheel deck. Verify current controls in these scenes before assuming a design idea shipped.

## Engineering baseline and known gaps

**Fixed in v60.** In v59, `study.js` changes the home label to “To doorway” when `inNook()` is true, but assigns `$('home').onclick=reset`. The existing `doorway()` helper clears input and places Blue at approximately (-12.36, 4.1, 27). Test by clicking the real button while standing in the nook and again during Look. Expect the ramp facing out. Outside the nook, Reset should still return to the study. The previous test called the helper directly, so it could miss this wiring bug.

**Movement.** v58 added continuous input scaling, acceleration, braking, a rounded body, short collision steps, more constrained doorway assistance and smoother stair camera transitions. Earlier controlled tests covered 432 direction and location combinations. Frames with motion opposing input fell from 32 to zero. At the former joystick threshold, the steady-speed change fell from about 75% to 0.5%. Remaining risks include stops against solid walls, camera clipping and mobile pointer interruptions.

**Rendering.** v59 adds surface relief, a window reflection approximation, localized contact shading, selected physically based finishes on Fine, moving curtains, dust and extra pose reactions. It does not include fully baked indirect lighting or full skeletal foot planting. Fine defaults on desktop. Coarse-pointer devices default to Balanced and can adjust render resolution. The phone-sized browser preview did not measure performance on a physical iPhone.

**Testing gap.** The prior browser harness was in a sibling scratch folder named `wall52`, outside the repository. If available, inspect `show.cjs`, `cases.txt`, `feel.cjs` and `clock.cjs`. They inject test code into local builds. Recreate portable tests in the repo before relying on those results. Earlier checks covered the spiral both ways, two wall paths at walk and sprint, nook exits, the gallery, nine generated journeys and quality switching. No fresh gameplay run was performed for this handoff.

## Suggested next session

1. Run node tests/study.cjs to retest the v60 doorway fix. Check the v61 route in a fresh browser profile.
2. Record a one-minute phone route from the study to the spiral, through the portrait hall and into the wall. Compare Balanced with Light, including frame spikes and unexpected movement. Keep camera and input symptoms separate from slow rendering.
3. Capture matching study views at the desk, window chair, staircase and doorway. Prioritize light falloff, shelf depth, book variation and contact shadows. Test one carefully authored replacement prop before rebuilding the room.
4. Once the benchmark is stable, carry the improvements into the hall and nook. Preserve the unfinished wall cavities and the changing routes.

## Release checklist

- Inspect the working tree and remote branch. Keep unrelated edits intact. Check modified JavaScript with `node --check` and review `git diff --check`.
- Serve `dist/` and run the relevant routes. Check actual buttons, console errors, model loading, movement and camera clearance. Test quality changes without losing position. Bump affected import and entry script query versions together.
- Commit the tested files to `development`. GitHub and Sites have separate histories. A push alone does not update the live site.
- For a release, open the current Resonance Baths Sites project (`appgprj_6b1d838a894081919de21dbd4202a2e5`), compare its source with the Git baseline and reconcile any drift. Transfer only the tested changes. Preserve public access, publish, verify the reported version and open the affected live route.
- Record the game commit, deployed version, direct play link, checks performed and any device or visual caveats. Keep this handoff outside the published game directory.
