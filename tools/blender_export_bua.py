# Uso: Blender -b BUA_Edificio.blend --python tools/blender_export_bua.py -- public/model_bua.glb
# Exporta BUA_Edificio.blend a GLB (Draco) separado por plantas para el visor web.
# Nodos: L0_walls, L0_floor, L1_walls, L1_floor, L2_walls, L2_floor
# (L0 = planta baja, L1 = primera, L2 = segunda). Coordenadas de Blender (Z arriba),
# el exportador glTF las pasa a Y arriba: three.x = x, three.y = z, three.z = -y.
import bpy, bmesh, sys
from mathutils import Vector
out = sys.argv[sys.argv.index("--")+1]
CUT1, CUT2 = 4.33, 10.30
FLOOR_Z = [0.0, 4.37, 10.34]

def mesh_obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob

def world_bm(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world); return bm

def mat_name(o, f):
    m = o.data.materials[f.material_index] if o.data.materials and f.material_index < len(o.data.materials) else None
    return m.name if m else ''

ext = bpy.data.objects["Exterior"]

# ---- Fachada por planta (sin cubiertas ni techos, para ver el interior)
bm = world_bm(ext)
drop = [f for f in bm.faces if abs(f.normal.z) > 0.9 and mat_name(ext, f) in ("Planta baja", "Planta 1 y 2", "Techos interiores")]
bmesh.ops.delete(bm, geom=drop, context='FACES')
for z in (CUT1, CUT2):
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, z), plane_no=(0, 0, 1))
shell = [bmesh.new() for _ in range(3)]
for f in bm.faces:
    cz = f.calc_center_median().z
    lvl = 0 if cz < CUT1 else (1 if cz < CUT2 else 2)
    tgt = shell[lvl]
    vs = [tgt.verts.new(v.co) for v in f.verts]
    try: tgt.faces.new(vs)
    except ValueError: pass
bm.free()

# ---- Suelos (huella del bloque superior y del zócalo, aplanadas)
def footprint(filter_fn, z):
    src = world_bm(ext); tgt = bmesh.new()
    for f in src.faces:
        if abs(f.normal.z) > 0.9 and filter_fn(mat_name(ext, f), f.calc_center_median().z):
            vs = [tgt.verts.new((v.co.x, v.co.y, z)) for v in f.verts]
            try:
                nf = tgt.faces.new(vs)
                nf.normal_update()
                if nf.normal.z < 0: nf.normal_flip()
            except ValueError: pass
    src.free()
    bmesh.ops.remove_doubles(tgt, verts=tgt.verts, dist=0.01)
    return tgt
upper = lambda m, z: m == "Planta 1 y 2" and 4.2 < z < 4.45
lower = lambda m, z: (m == "Planta baja" and 3.9 < z < 4.45) or upper(m, z)
floors = [footprint(lower, FLOOR_Z[0]), footprint(upper, FLOOR_Z[1]), footprint(upper, FLOOR_Z[2])]

# ---- Muros interiores por planta
groups = [["Paredes Planta Baja", "Columna Exterior", "Rampa", "Shelve"], ["Paredes Primera Planta"], ["Paredes Segunda Planta"]]
result = []
for lvl in range(3):
    wb = shell[lvl]
    for name in groups[lvl]:
        o = bpy.data.objects[name]
        tmp = bpy.data.meshes.new("t"); tmp.from_pydata([], [], []); 
        b2 = world_bm(o); b2.to_mesh(tmp); b2.free()
        wb.from_mesh(tmp); bpy.data.meshes.remove(tmp)
    loose = [v for v in wb.verts if not v.link_faces]
    bmesh.ops.delete(wb, geom=loose, context='VERTS')
    bmesh.ops.remove_doubles(wb, verts=wb.verts, dist=0.001)
    result.append(mesh_obj(f"L{lvl}_walls", wb))
    result.append(mesh_obj(f"L{lvl}_floor", floors[lvl]))

for o in list(bpy.data.objects):
    if o not in result: bpy.data.objects.remove(o)
for o in result:
    o.data.materials.clear()
    print(o.name, len(o.data.polygons), [round(c, 1) for c in o.dimensions])
    o["level"] = int(o.name[1])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=7, export_materials='NONE', export_extras=True, export_yup=True, use_selection=False,
    export_apply=True)
