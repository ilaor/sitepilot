"""Genera el modelo 3D (GLB) simplificado de un edificio de la UA para SitePilot.

Uso: primero `.venv/bin/python simplificar.py <carpeta>` y después (Blender en modo consola):
  "/Applications/Blender.app/Contents/MacOS/Blender" -b --factory-startup \
      --python sigua_to_glb.py -- <carpeta_edificio>

Lee <carpeta>/simplificado.json y crea, por planta i (0 = la más baja):
  - L<i>_slab: forjado con la huella de la planta (30 cm bajo la cota de suelo)
  - L<i>_walls: muros simplificados a toda la altura libre (llegan al forjado de encima)
    y pilares hasta el suelo bajo las zonas sin planta inferior: nada queda volando
  - L<i>_floor__<id>: suelo de cada estancia o zona agrupada, con extras glTF
    (codigo, nombre, tipo, uso, superficie, planta)
  - <carpeta>/modelo_3d.glb (Draco) y <carpeta>/modelo_3d_plantas.json.
Ejes del GLB: Y arriba, X = este, -Z = norte.
"""
import json
import os
import sys

import bpy
from mathutils import geometry

ORDER = ["PS", "PB", "P1", "P2", "P3", "P4"]
LEVEL_OF = {"PS": -1, "PB": 0, "P1": 1, "P2": 2, "P3": 3, "P4": 4}


def clean_ring(ring):
    pts = [(x, y) for x, y in ring]
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts = pts[:-1]
    out = []
    for p in pts:
        if not out or (abs(p[0] - out[-1][0]) > 1e-4 or abs(p[1] - out[-1][1]) > 1e-4):
            out.append(p)
    return out if len(out) >= 3 else None


def prism(verts, faces, rings, z0, z1, sides=True):
    """Añade un prisma (tapa superior, inferior opcional y laterales) en coordenadas Blender (Z arriba)."""
    # Orientación fija: exterior antihorario y agujeros horario, así los laterales miran hacia fuera
    def area2(r):
        return sum(r[k][0] * r[(k + 1) % len(r)][1] - r[(k + 1) % len(r)][0] * r[k][1] for k in range(len(r)))
    rings = [r if (area2(r) > 0) == (k == 0) else r[::-1] for k, r in enumerate(rings)]
    loops = [[(x, y, 0.0) for x, y in r] for r in rings]
    try:
        tris = geometry.tessellate_polygon(loops)
    except Exception:
        return
    flat = [p for r in rings for p in r]

    def ccw(t):  # triángulo de la tapa superior mirando hacia arriba
        (x0, y0), (x1, y1), (x2, y2) = flat[t[0]], flat[t[1]], flat[t[2]]
        return t if (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0) > 0 else (t[0], t[2], t[1])
    tris = [ccw(t) for t in tris]
    base = len(verts)
    # tapa superior
    for x, y in flat:
        verts.append((x, y, z1))
    for t in tris:
        faces.append((base + t[0], base + t[1], base + t[2]))
    if not sides:
        return
    # tapa inferior
    base2 = len(verts)
    for x, y in flat:
        verts.append((x, y, z0))
    for t in tris:
        faces.append((base2 + t[2], base2 + t[1], base2 + t[0]))
    # laterales
    for r in rings:
        n = len(r)
        b = len(verts)
        for x, y in r:
            verts.append((x, y, z0))
            verts.append((x, y, z1))
        for i in range(n):
            j = (i + 1) % n
            faces.append((b + 2 * i, b + 2 * j, b + 2 * j + 1, b + 2 * i + 1))


def make_obj(name, verts, faces, extras=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    for k, v in (extras or {}).items():
        ob[k] = v
    return ob


def rings_of(poly):
    return [r for r in (clean_ring(r) for r in poly) if r]


def main():
    folder = sys.argv[sys.argv.index("--") + 1]
    data = json.load(open(os.path.join(folder, "simplificado.json"), encoding="utf-8"))
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob)
    slab = data["losa"]
    ground = min(0.0, min(p["y"] for p in data["plantas"]))
    levels = []
    for pl in data["plantas"]:
        i, z, wh = pl["index"], pl["y"], pl["wallHeight"]
        levels.append({k: pl[k] for k in ("index", "planta", "y", "wallHeight")})
        sv, sf = [], []
        for poly in pl["huella"]:
            prism(sv, sf, rings_of(poly), z - slab, z)
        if sf:
            make_obj(f"L{i}_slab", sv, sf, {"planta": pl["planta"]})
        wv, wf = [], []
        for poly in pl["muros"]:
            prism(wv, wf, rings_of(poly), z, z + wh)
        base = 0.0 if z > 0 else ground
        for poly in pl["pilares"]:
            prism(wv, wf, rings_of(poly), base, z - slab)
        if wf:
            make_obj(f"L{i}_walls", wv, wf, {"planta": pl["planta"]})
        for e in pl["estancias"]:
            v, fa = [], []
            for poly in e["poligonos"]:
                prism(v, fa, rings_of(poly), z, z + 0.02, sides=False)
            if fa:
                make_obj(f"L{i}_floor__{e['id']}", v, fa, {
                    "codigo": e["id"], "planta": pl["planta"], "nombre": e["nombre"] or "",
                    "tipo": e["tipo"] or "", "uso": e["uso"] or "", "superficie": float(e["superficie"]),
                    "lx": e["label"][0], "lz": -e["label"][1]})

    out = os.path.join(folder, "modelo_3d.glb")
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_extras=True,
                              export_apply=False, export_materials="NONE",
                              export_draco_mesh_compression_enable=True,
                              export_draco_mesh_compression_level=6)
    json.dump({"plantas": levels, "alturaPlanta": data["alturaPlanta"], "losa": slab,
               "ejes": "Y arriba, X = este, -Z = norte; origen en el centro del edificio (ver resumen.json)"},
              open(os.path.join(folder, "modelo_3d_plantas.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("OK", out, os.path.getsize(out), "bytes")


main()
