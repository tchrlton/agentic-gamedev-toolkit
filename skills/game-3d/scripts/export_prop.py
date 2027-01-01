"""Export named static meshes and inspect a fresh import in a disposable Blender process."""

import argparse
import json
import shutil
import sys
import tempfile
from pathlib import Path

import bpy


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("objects", nargs="+")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    output = args.output.resolve()
    if not bpy.app.background or not bpy.data.filepath:
        parser.error("Run Blender in background mode with a saved .blend file.")
    if output.suffix.lower() != ".glb" or output.exists():
        parser.error("Choose a new .glb path.")
    if bpy.context.mode != "OBJECT":
        parser.error("Save the source in Object Mode first.")

    layer = bpy.context.view_layer
    bpy.ops.object.select_all(action="DESELECT")
    for name in args.objects:
        obj = layer.objects.get(name)
        if obj is None or obj.type != "MESH" or not obj.visible_get():
            parser.error(f"Expected a visible mesh in the active view layer: {name}")
        if (obj.parent or obj.animation_data or obj.data.animation_data or obj.data.shape_keys
                or obj.constraints or obj.find_armature()):
            parser.error(f"Use the project exporter for hierarchical, rigged or animated objects: {name}")
        obj.select_set(True)
    expected = set(args.objects)
    if {obj.name for obj in bpy.context.selected_objects} != expected:
        parser.error("Could not select exactly the requested meshes.")

    with tempfile.TemporaryDirectory() as directory:
        staged = Path(directory) / "prop.glb"
        result = bpy.ops.export_scene.gltf(
            filepath=str(staged), export_format="GLB", use_selection=True,
            export_apply=True, export_animations=False, export_yup=True,
        )
        if "FINISHED" not in result:
            raise RuntimeError("glTF export failed")

        # This process is throwaway. Never save changes to the open project.
        bpy.ops.wm.read_factory_settings(use_empty=True)
        if "FINISHED" not in bpy.ops.import_scene.gltf(filepath=str(staged)):
            raise RuntimeError("Could not import the exported GLB")
        meshes = {obj.name: obj for obj in bpy.context.scene.objects if obj.type == "MESH"}
        if meshes.keys() != expected:
            raise ValueError(f"Mesh names changed during export: expected {sorted(expected)}, got {sorted(meshes)}")
        report = {}
        for name, obj in meshes.items():
            triangles = len(obj.data.loop_triangles)
            if not triangles:
                raise ValueError(f"No triangles in {name}")
            report[name] = {
                "triangles": triangles,
                "dimensions_xyz": list(obj.dimensions),
                "materials": [slot.name for slot in obj.material_slots],
            }

        with staged.open("rb") as source, output.open("xb") as dest:
            shutil.copyfileobj(source, dest)
        print(json.dumps({"path": str(output), "bytes": output.stat().st_size, "meshes": report}))


if __name__ == "__main__":
    main()
