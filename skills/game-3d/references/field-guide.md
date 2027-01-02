# 3D game references by decision

Each row suggests an experiment. The labels describe what to try, without implying that a particular library has shipped or will meet a target. For editable meshes and materials, use the [Blender workflow](blender.md).

## World building

For a forest path, mark the path, spawn and exits first. Generate a small patch around them. Save a failing seed so a change in density can be reviewed at the same bend.

| Reference | Try | Check |
|---|---|---|
| [WaveFunctionCollapse](https://github.com/mxgmn/WaveFunctionCollapse) | Pin entrances and propagate allowed neighboring tiles. Bound retries when a cell runs out of options. | Flood-fill from spawn to exit. Local adjacency alone cannot ensure a connected map. |
| [EZ Tree](https://github.com/dgreenheck/ez-tree) | Generate a few tree silhouettes offline and instance them at varied rotations. | Walk the route at head height. Compare canopy coverage and alpha overdraw with a simpler distant tree. |
| [Procedural Terrains](https://github.com/ZyFou/ProceduralTerrains) | Sample adjacent tiles in shared world coordinates. Add detail after the main slope reads. | Cross a tile boundary at two detail levels. Look for cracks, normal seams and collision steps. |
| [Spark](https://github.com/sparkjsdev/spark) | Try a Gaussian splat capture as a backdrop with separate collision geometry. | Move sideways past the edge, measure memory and compare with a textured mesh on the target device. |

## Effects and shaders

For a luminous target, start with a solid readable core. Add one halo or trail at a time. If the halo always has the same shape, try baking it to a transparent texture. Keep the hit instant tied to the game clock. Compare the result on both light and dark backgrounds.

| Reference | Try | Check |
|---|---|---|
| [postprocessing](https://github.com/pmndrs/postprocessing) | Compare a live bloom pass with a baked halo composited at the emitter. | Match exposure, check transparent edges and time both versions with several emitters. |
| [LYGIA](https://github.com/patriciogonzalezvivo/lygia) | Isolate mask, noise and color functions in a tiny shader study. | Animate scale and inspect aliasing. Check license terms before incorporating functions. |
| [00GameDevs VFX Library](https://github.com/00vchannel/00GameDevs-VFX-Library) | Split an impact into ignition, expanding shape and decay. | Disable decorative layers. The hit must still read on the first frame. |
| [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | Compare a low-resolution advected wake with a fixed pool of tracers. | Replay the same fast turn. Watch for lag, fill cost and trails crossing the next cue. |
| [PhotoSkin](https://github.com/EddizEge/photoskin) | Anchor procedural wear to object coordinates on a simple prop. | Rotate it under a fixed light. Look for sliding grain and a highlight that ignores surface shape. |
| [Shaders](https://github.com/shader-effects-inc/shaders) | Prototype two independently adjustable layers, such as a gradient and pointer trail. | Remove one layer and compare frame time, readability and backend support. |
| [Paper Shaders](https://shaders.paper.design) | Bake an abstract color field for a menu or environment accent. | Inspect gradient bands and crop at narrow aspect ratios. Verify rights to distribute the output. |
| [vgpu](https://vgpu.sh) | For a WebGPU project, compare a fixed-time headless bake with the browser output. | Fix seed and color space. Compare representative pixels with a tolerance and test the fallback path. |
| [Distortion Waves](https://libraries.dev/waves) | Center a short transition on the accepted action. | Try rapid repeat, cancellation and reduced motion. Commit the action independently of the wave. |
| [GLSL Studies](https://github.com/gokayfem/glsl-studies) | Study a single material pattern at several spatial frequencies. | Pan at game distance to expose shimmer before choosing a cheaper baked texture. |

## Rendering cost and visibility

**What needs to update?** Study [Justin Ankrom's STILL](https://x.com/jankrom123/status/2138474705061310571) for selective motion. Design an original test with a moving influence region. Bake fixed detail, update local state only where the effect applies and keep authoritative gameplay time independent of presentation. Compare at two refresh rates. Check whether particles jump when the region returns. Profile simulation, transfer and drawing separately before adding workers, compute passes or WebAssembly.

**What needs to draw?** Start with [Krupitskas on culling](https://x.com/krupitskas/status/2138615636863406235). Freeze the visibility camera, move the inspection camera and count submitted objects. Compare with culling disabled on the same route. Try distance and frustum rejection first. Include the widest animated pose, shader displacement, a fast turn, a camera cut and a shadow caster behind the viewer. Keep shadow and reflection visibility separate. Consider GPU occlusion only when the saved drawing exceeds the extra work. Avoid a synchronous readback in the frame loop.

**Where did the time go?** Repeat the route at lower internal resolution with the same UI size. A large change suggests pixel cost. Compare with a run that holds resolution steady and reduces submissions. Record device, build, scene, warm-up and frame durations. Inspect consecutive misses as well as percentiles. A desktop result leaves phone performance open.

## Interaction

For a drag game, replay a press, a fast turn, a second finger, a cancelled pointer and a release outside the play area. Track which input owns the action. Keep scoring and collision coordinates stable when display density changes.

| Reference | Try | Check |
|---|---|---|
| [Rapier](https://github.com/dimforge/rapier) | Compare a swept shape test with endpoint overlap for a fast-moving object. | Cross a thin target between ticks. Include a near miss and verify one hit per crossing. |
| [camera-controls](https://github.com/yomotsu/camera-controls) | Limit orbit and damping around a focal point. | Release near an obstacle and check where the camera settles relative to the next target. |
| [ZzFX](https://github.com/KilledByAPixel/ZzFX) | Prototype a short original confirmation sound, optionally rendered offline. | Check first-input audio unlock, repeated hits, mute and a visual equivalent. |
| [Anime.js](https://github.com/juliangarnier/anime) | Animate a menu accent independently of the simulation. | Interrupt, reopen and enable reduced motion. Input should remain usable throughout. |
| [NippleJS](https://github.com/yoannmoinet/nipplejs) | Compare a floating stick with direct touch for continuous steering. | Test dead zone, thumb occlusion, simultaneous touches and reset on lost capture. |
| [Interactive scene gallery](https://maple-pebble-kite.potetos.workers.dev/?embed=1) | Let a title camera drift until the player takes control. | Check the first gesture for a jump and restore a stable view on release. |
| [Canvas UI](https://canvasui.dev) | Separate an interactive canvas effect from semantic controls. | Check focus order, hit areas and pointer routing over the effect. |

[Sam Rose on interactive presentation](https://x.com/samwho/status/2138314134546440269) suggests a useful resize test. Rotate the device during a transition. Resize the drawing buffer only when necessary, redraw immediately after resizing and remap input from the canvas bounds. Pause offscreen decoration and keep controls where a thumb won't cover the response.

## Engines and delivery

Use the project's engine first. For a new target, test one scene with a known-size mesh, a transparent edge and a clickable landmark. Record cold start, transfer size, first controllable frame and the lowest supported device.

| Reference | Try | Check |
|---|---|---|
| [Three.js](https://github.com/mrdoob/three.js) | Load a GLB and project the landmark into a UI overlay. | Compare axes, tone mapping and pointer alignment after resize. |
| [Babylon.js](https://github.com/BabylonJS/Babylon.js) | Use an isolated scene to cross-check transform conventions. | Set handedness explicitly and compare the same world points in screen space. |
| [PlayCanvas](https://github.com/playcanvas/engine) | Test editor-to-runtime assembly of a reusable prop and material. | Change the source once and verify the expected instances update in the packaged build. |
| [LittleJS](https://github.com/KilledByAPixel/LittleJS) | Build a compact 2D interaction sketch for a proposed 3D mechanic. | Determine whether the timing and feedback work before adding depth and lighting. |
| [Q1K3](https://github.com/phoboslab/q1k3) | Study compact delivery and asset tradeoffs. | Compare download savings against startup work on a constrained device. Keep the content original. |
| [Trystero](https://github.com/dmotz/trystero) | Prototype peer messages only when shared play is needed. | Simulate disconnect and rejoin. Check stale input, authority and recovery. |
| [vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile) | Package a tiny Vite build for one-file sharing. | Open it with the network disabled and a cold cache. Check models, audio, workers and WASM for remaining fetches. |
