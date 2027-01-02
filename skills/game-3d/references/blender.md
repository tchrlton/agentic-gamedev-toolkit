# From Blender to a playable prop

Use the project's exporter when it has one. The optional helper below covers a static GLB trial. Blender is only needed on the authoring machine.

## Model against the game camera

1. Match a known asset's height, axes, origin and import scale. Set up a camera with the game's projection and viewing angle. Mark the contact point, collision envelope and any socket before detailing the mesh.
2. Block out the largest shapes first. For a lantern, compare the solid dark outline of the hood, light chamber and foot against the background. If the handle closes up at playing distance, widen the gap before adding bevels. For HD-2D, include a sprite at its real pixel height and check feet, foreground overlap and camera movement.
3. Script repeated, measurable parts such as posts or window bays. Keep dimensions and seed in the script. For an organic silhouette, use an editable mesh or sculpt and check deformation by hand. Preserve the .blend, referenced textures and generation settings.
4. Place the pivot at the actual hinge or contact point. Check normals, UV seams, mirrored scale and smooth shading. Apply transforms deliberately on a copy if the importer needs it. Keep a separate collision proxy if the game uses one.

## Decide what survives export

- **Material.** Start with a simple base color and roughness under the game's lights. Bake unsupported procedural layers to UV maps. Use color data for base color and non-color data for roughness, metallic and normals. Check tangent direction and channel packing in the target shader.
- **Surface detail.** If the outline already works, try one local change such as grime at a joint, a broken highlight or a contact shadow. Compare under two light angles. Reserve geometry for details that move the outline or cast a visible shadow.
- **Motion.** Keep armatures, hierarchy, bind pose, root motion and named clips in the project pipeline. Test a loop seam and the widest pose in engine. Expand bounds for wind and displaced vertices.

## Export a static trial

In a fresh output directory, run this from the skill folder with Blender on PATH. Quote each exact object name separately. The example expects a saved scene with two visible, unparented meshes called Hood and Foot in Object Mode.

```sh
blender --background --factory-startup --disable-autoexec lantern.blend --python-exit-code 1 --python scripts/export_prop.py -- trial.glb Hood Foot
```

[export_prop.py](../scripts/export_prop.py) needs Blender's glTF importer and exporter. It selects the named meshes, evaluates modifiers and writes a temporary Y-up GLB. It clears the disposable background session, imports the result and checks the mesh names and nonzero triangle counts before creating a new output file. It refuses to overwrite an existing file. The JSON line reports bytes, triangles, material slot names and dimensions in the reimported Blender scene's XYZ axes. Compare these to your reference. A missing material slot can be intentional for a runtime shader.

For scripted authoring, a separate build command such as `blender --background --factory-startup --python-exit-code 1 --python build_lantern.py` can create the source. Save the scene explicitly with `bpy.ops.wm.save_as_mainfile` to a new path. Review any script you run. The export helper targets static mesh snapshots and skips animation export. Use the project pipeline for rigs, instances, custom attributes or drivers.

## Check in the target engine

Load the trial through the real importer, next to the known asset. Rotate at the pivot, walk past both sides and check contact shadows, texture seams and collision. If the prop is tiny, check unit conversion at both ends before rescaling vertices. If it looks flat, compare a neutral material and isolate the missing texture or lighting pass. Measure the total cost with a typical number of copies in view.

Authoring references include [Rhino's Blender walkthrough](https://x.com/0xRhinoX/status/2126313938870522306) for part-by-part construction and [Thomas Ricouard's material priorities](https://x.com/Dimillian/status/2138877186463404281) for hypotheses to test against your own scene. The latter is a priority list without comparative measurements.
