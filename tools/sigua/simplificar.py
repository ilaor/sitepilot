"""Simplifica las plantas de SIGUA de un edificio para el visor 3D de SitePilot.

Uso: .venv/bin/python simplificar.py <carpeta_edificio> [<carpeta_edificio> ...]
Lee todas_plantas_local_m.geojson y escribe simplificado.json con, por planta:
  - huella (forjado), muros simplificados y estancias agrupadas;
  - pilares bajo las zonas de la planta que no tienen otra planta debajo (nada queda volando).

Agrupación de estancias:
  - Estancias de 12 m² o más: se mantienen una a una con su nombre real.
  - Pasillos, escaleras y vestíbulos («Accesos»): una zona «Pasillos y accesos».
  - Cuartos pequeños contiguos (aseos, almacenes, instalaciones...): un bloque por grupo,
    sin los tabiques interiores.
"""
import json
import math
import os
import sys
from collections import Counter

from shapely import affinity
from shapely.geometry import Polygon, box, mapping, shape
from shapely.ops import unary_union

ORDER = ["PS", "PB", "P1", "P2", "P3", "P4"]
LEVEL_OF = {"PS": -1, "PB": 0, "P1": 1, "P2": 2, "P3": 3, "P4": 4}
FLOOR_H = 4.0
SMALL = 12.0          # m²: por debajo, la estancia se agrupa
PILLAR_STEP = 6.0     # m entre pilares
PILLAR_SIZE = 0.45

NAMES = {"Aseos": "Aseos", "Varios": "Instalaciones y servicios", "Conserjería": "Conserjería",
         "Despacho": "Despachos", "Administración": "Administración", "Laboratorio": "Laboratorios",
         "Docencia": "Docencia", "Salas": "Salas", "Biblioteca": "Biblioteca"}


def polys(g):
    if g.is_empty:
        return []
    if g.geom_type == "Polygon":
        return [g]
    return [p for p in getattr(g, "geoms", []) if p.geom_type == "Polygon"]


def clean(g, tol=0.05):
    return g.buffer(0).simplify(tol, preserve_topology=True)


def drop_small_holes(p, min_area):
    return Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area >= min_area])


def to_json(g):
    # Sin agujeros degenerados (área ~0): rompen la triangulación y rellenan el polígono entero
    out = []
    for p in polys(g):
        p = drop_small_holes(p, 0.3).buffer(0)
        for q in polys(p):
            if q.area > 0.01:
                out.append(mapping(q)["coordinates"])
    return out


def label(p):
    pt = p.representative_point()
    return [round(pt.x, 2), round(pt.y, 2)]


def process(folder):
    fc = json.load(open(os.path.join(folder, "todas_plantas_local_m.geojson"), encoding="utf-8"))
    present = [p for p in ORDER if any(f["properties"]["planta"] == p for f in fc["features"])]
    out = {"alturaPlanta": FLOOR_H, "losa": 0.3, "plantas": []}
    below = []  # huellas de las plantas sobre rasante ya procesadas
    for i, planta in enumerate(present):
        feats = [f for f in fc["features"] if f["properties"]["planta"] == planta]
        geoms = [(f["properties"], clean(shape(f["geometry"]), 0.02)) for f in feats]
        geoms = [(pr, g) for pr, g in geoms if not g.is_empty and g.area > 0.05]
        walls = [g for pr, g in geoms if pr["activresum"] == "Muros"]
        rooms = [(pr, g) for pr, g in geoms if pr["activresum"] != "Muros"]

        # Huella: todo junto, cerrando las juntas y sin agujeros pequeños (sí los patios)
        foot = unary_union([g for _, g in geoms]).buffer(0.4, join_style=2).buffer(-0.4, join_style=2)
        foot = unary_union([drop_small_holes(p, 25) for p in polys(foot) if p.area > 4]).simplify(0.15)

        big = [(pr, g) for pr, g in rooms if pr["activresum"] != "Accesos" and g.area >= SMALL]
        small = [(pr, g) for pr, g in rooms if pr["activresum"] != "Accesos" and g.area < SMALL]
        access = [g for pr, g in rooms if pr["activresum"] == "Accesos"]

        zones = []
        for pr, g in big:
            zones.append({"id": pr["codigo"], "nombre": pr["denominacion"] or pr["uso"] or pr["activresum"],
                          "tipo": pr["activresum"], "uso": pr["uso"], "superficie": round(g.area, 1), "geom": g})
        if access:
            acc = unary_union([g.buffer(0.2, join_style=2) for g in access]).buffer(-0.2, join_style=2)
            acc = acc.simplify(0.1)
            for k, p in enumerate(sorted(polys(acc), key=lambda p: -p.area)):
                if p.area < 3:
                    continue
                zones.append({"id": f"{planta}-ACC-{k + 1}", "nombre": "Pasillos y accesos", "tipo": "Accesos",
                              "uso": "Circulación", "superficie": round(p.area, 1), "geom": p})
        blocks = []
        if small:
            merged = unary_union([g.buffer(0.3, join_style=2) for _, g in small]).buffer(-0.3, join_style=2)
            for k, p in enumerate(sorted(polys(merged), key=lambda p: -p.area)):
                if p.area < 2:
                    continue
                tipos = Counter(pr["activresum"] for pr, g in small if g.intersects(p))
                main = tipos.most_common(1)[0][0] if tipos else "Varios"
                blocks.append(p)
                zones.append({"id": f"{planta}-BLQ-{k + 1}", "nombre": NAMES.get(main, main), "tipo": main,
                              "uso": "Agrupación de cuartos pequeños", "superficie": round(p.area, 1),
                              "geom": p.simplify(0.1)})

        # Muros: fuera los tabiques interiores de los bloques y los restos sueltos
        block_zone = unary_union([b.buffer(0.35, join_style=2) for b in blocks]) if blocks else None
        edge = foot.boundary.buffer(0.6)
        keep = []
        for w in walls:
            if w.area < 0.25:
                continue
            if block_zone is not None and not w.intersects(edge):
                inside = w.intersection(block_zone).area / w.area
                touches_big = any(w.distance(z["geom"]) < 0.35 for z in zones if not z["id"].startswith(planta + "-BLQ"))
                if inside > 0.8 and not touches_big:
                    continue
            keep.append(w)
        wall_u = unary_union(keep)
        # Pilares sueltos (piezas pequeñas sin contacto con la fachada): fuera
        wall_u = unary_union([p for p in polys(wall_u) if p.area >= 1.2 or p.intersects(edge)])
        # Fachada continua por la huella
        shell = unary_union([p.exterior.buffer(0.15, join_style=2) for p in polys(foot)]).intersection(foot)
        wall_u = unary_union([wall_u, shell]).intersection(foot.buffer(0.01)).simplify(0.04)
        # Macizos de más de 1,5 m (cubiertas o pasarelas marcadas como muro en SIGUA): solo su contorno
        mass = wall_u.buffer(-0.75, join_style=2).buffer(0.75, join_style=2)
        if mass.area > 1:
            rim = mass.difference(mass.buffer(-0.2, join_style=2))
            wall_u = unary_union([wall_u.difference(mass), rim])

        # Pilares bajo lo que vuela (solo plantas por encima de la baja)
        lv = LEVEL_OF[planta]
        pillars = []
        if lv >= 1 and below:
            support = unary_union(below)
            fly = foot.difference(support.buffer(0.5)).buffer(-0.6, join_style=2)
            for p in polys(fly):
                if p.area < 4:
                    continue
                # rejilla alineada con el lado más largo del contorno
                rect = p.minimum_rotated_rectangle
                xs, ys = rect.exterior.coords.xy
                ang = max(((xs[k + 1] - xs[k], ys[k + 1] - ys[k]) for k in range(4)), key=lambda v: math.hypot(*v))
                deg = math.degrees(math.atan2(ang[1], ang[0]))
                r0 = affinity.rotate(p, -deg, origin=(0, 0))
                x0, y0, x1, y1 = r0.bounds
                nx = max(1, round((x1 - x0) / PILLAR_STEP))
                ny = max(1, round((y1 - y0) / PILLAR_STEP))
                for a in range(nx + 1):
                    for b in range(ny + 1):
                        cx = x0 + (x1 - x0) * a / nx
                        cy = y0 + (y1 - y0) * b / ny
                        sq = box(cx - PILLAR_SIZE / 2, cy - PILLAR_SIZE / 2, cx + PILLAR_SIZE / 2, cy + PILLAR_SIZE / 2)
                        if r0.buffer(0.01).contains(sq):
                            pillars.append(affinity.rotate(sq, deg, origin=(0, 0)))
        if lv >= 0:
            below.append(foot)

        out["plantas"].append({
            "index": i, "planta": planta, "y": round(lv * FLOOR_H, 3), "wallHeight": round(FLOOR_H - 0.3, 3),
            "huella": to_json(foot), "muros": to_json(wall_u), "pilares": to_json(unary_union(pillars)) if pillars else [],
            "estancias": [{**{k: v for k, v in z.items() if k != "geom"}, "label": label(z["geom"]), "poligonos": to_json(z["geom"])}
                          for z in zones],
        })
        print(os.path.basename(folder), planta, f"{len(rooms)} estancias -> {len(zones)} zonas,", f"{len(walls)} muros,", f"{len(pillars)} pilares")
    json.dump(out, open(os.path.join(folder, "simplificado.json"), "w", encoding="utf-8"), ensure_ascii=False)


if __name__ == "__main__":
    for f in sys.argv[1:]:
        process(f)
