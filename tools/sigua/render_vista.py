"""Render de comprobación: "Blender" -b --factory-startup --python render_vista.py -- <modelo.glb> <salida.png>"""
import sys

import bpy
from mathutils import Vector

glb, out = sys.argv[sys.argv.index("--") + 1:][:2]
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob)
bpy.ops.import_scene.gltf(filepath=glb)
mins, maxs = Vector((1e9,) * 3), Vector((-1e9,) * 3)
for ob in bpy.context.scene.objects:
    if ob.type != "MESH":
        continue
    for c in ob.bound_box:
        w = ob.matrix_world @ Vector(c)
        mins, maxs = Vector(map(min, mins, w)), Vector(map(max, maxs, w))
    n = ob.name
    ob.color = (0.97, 0.98, 1, 1) if "_walls" in n else (0.82, 0.85, 0.9, 1) if "_slab" in n else \
        (0.86, 0.9, 0.98, 1) if "ACC" in n else (0.62, 0.72, 0.97, 1)
center, size = (maxs + mins) / 2, (maxs - mins).length
cd = bpy.data.cameras.new("cam"); cd.type = "ORTHO"; cd.ortho_scale = size * 0.9
cam = bpy.data.objects.new("cam", cd); bpy.context.scene.collection.objects.link(cam)
cam.location = center + Vector((1, -1.2, 1.1)).normalized() * size * 2
cam.rotation_euler = (center - cam.location).to_track_quat("-Z", "Y").to_euler()
sc = bpy.context.scene; sc.camera = cam
sc.render.engine = "BLENDER_WORKBENCH"
sh = sc.display.shading
sh.light = "FLAT"; sh.color_type = "OBJECT"; sh.show_cavity = True; sh.cavity_type = "BOTH"
sh.show_object_outline = True; sh.object_outline_color = (0.06, 0.09, 0.16)
sc.world = sc.world or bpy.data.worlds.new("w"); sc.world.color = (1, 1, 1)
sc.view_settings.view_transform = "Standard"
sc.render.resolution_x, sc.render.resolution_y = 1400, 900
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
