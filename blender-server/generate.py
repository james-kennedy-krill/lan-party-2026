"""Build a validated prop and export it as a standalone GLB."""
import json
import sys

import bpy


def material(name, rgb, metallic=0.0, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = 0.32
    if emission:
        shader.inputs["Emission Color"].default_value = (*rgb, 1)
        shader.inputs["Emission Strength"].default_value = emission
    return mat


def finish(name, mat, smooth=False):
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    if smooth:
        for face in obj.data.polygons:
            face.use_smooth = True
    return obj


def box(name, dims, position, mat, bevel=0.025):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position)
    bpy.context.object.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj = finish(name, mat)
    modifier = obj.modifiers.new("Rounded edges", "BEVEL")
    modifier.width = bevel
    modifier.segments = 3
    obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return obj


def cone(name, lower, upper, depth, z, mat):
    bpy.ops.mesh.primitive_cone_add(
        vertices=48, radius1=lower, radius2=upper, depth=depth, location=(0, 0, z)
    )
    finish(name, mat, smooth=True)


def lamp(accent, trim):
    glow = material("Illuminated wax", accent, emission=0.55)
    cone("Weighted base", 0.21, 0.125, 0.25, 0.125, trim)
    cone("Color chamber", 0.124, 0.077, 0.62, 0.56, glow)
    cone("Cap", 0.079, 0.046, 0.13, 0.935, trim)
    for index, (x, z, radius) in enumerate([
        (-0.045, 0.36, 0.047), (0.035, 0.56, 0.058), (-0.021, 0.74, 0.035),
    ]):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, location=(x, -0.088, z))
        obj = finish(f"Wax detail {index + 1}", trim, smooth=True)
        obj.scale = (0.85, 0.35, 1.25)


def arcade(accent, trim):
    paint = material("Cabinet paint", accent)
    screen = material("CRT glow", (0.11, 0.68, 0.45), emission=0.45)
    box("Lower cabinet", (0.48, 0.37, 0.53), (0, 0, 0.265), paint)
    box("Monitor housing", (0.48, 0.31, 0.43), (0, 0.03, 0.785), paint)
    box("Screen bezel", (0.4, 0.035, 0.28), (0, -0.132, 0.76), trim)
    box("Screen", (0.32, 0.02, 0.2), (0, -0.154, 0.76), screen)
    box("Marquee", (0.38, 0.025, 0.06), (0, -0.133, 0.941), screen)
    box("Control panel", (0.49, 0.46, 0.07), (0, -0.047, 0.555), trim)
    for x in (-0.13, 0.07, 0.15):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.026, location=(x, -0.21, 0.595))
        finish("Control", screen, smooth=True)


output, serialized = sys.argv[sys.argv.index("--") + 1:]
spec = json.loads(serialized)
channels = [int(spec["color"][i:i + 2], 16) / 255 for i in (1, 3, 5)]
accent = tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
trim = material("Dark metal", (0.07, 0.08, 0.11), metallic=0.45)
{"lava-lamp": lamp, "arcade-cabinet": arcade}[spec["type"]](accent, trim)

# The GLB origin stays at floor level so the caller can place it directly.
prop = bpy.data.objects.new("Generated prop", None)
bpy.context.collection.objects.link(prop)
for obj in list(bpy.context.scene.objects):
    if obj != prop:
        obj.parent = prop
prop.scale = (spec["height"],) * 3
result = bpy.ops.export_scene.gltf(filepath=output, export_format="GLB", export_apply=True)
if "FINISHED" not in result:
    raise RuntimeError("GLB export failed")
