"""Copia los modelos a SitePilot: public/models/<codigo>.glb + <codigo>.json (plantas y estancias).

Uso: python3 -I exportar_web.py <carpeta_public_models> <carpeta_edificio> [...]
El JSON usa coordenadas de mundo del visor (Three.js): x = este, z = -norte, y = cota.
Cada estancia: id, level, code, name, use, tipo, area, center, rect [x0,z0,x1,z1] y poly (contornos exteriores).
"""
import json
import os
import shutil
import sys

NAMES = {"PS": ("Sótano", "PS"), "PB": ("Planta baja", "PB"), "P1": ("Primera planta", "P1"),
         "P2": ("Segunda planta", "P2"), "P3": ("Tercera planta", "P3"), "P4": ("Cuarta planta", "P4")}


def main():
    out_dir = sys.argv[1]
    os.makedirs(out_dir, exist_ok=True)
    index = []
    for folder in sys.argv[2:]:
        res = json.load(open(os.path.join(folder, "resumen.json"), encoding="utf-8"))
        simp = json.load(open(os.path.join(folder, "simplificado.json"), encoding="utf-8"))
        code = res["codigo"]
        levels, rooms = [], []
        for pl in simp["plantas"]:
            name, short = NAMES[pl["planta"]]
            levels.append({"id": pl["planta"], "index": pl["index"], "short": short, "name": name,
                           "y": pl["y"], "wallHeight": pl["wallHeight"]})
            for e in pl["estancias"]:
                rings = [[[round(x, 1), round(-y, 1)] for x, y in poly[0]] for poly in e["poligonos"]]
                xs = [p[0] for r in rings for p in r]
                zs = [p[1] for r in rings for p in r]
                code_short = e["id"][4:] if e["id"].startswith(code) else e["id"]
                rooms.append({
                    "id": e["id"], "level": pl["planta"], "code": code_short, "name": e["nombre"],
                    "use": e["uso"] or e["tipo"], "tipo": e["tipo"], "area": round(e["superficie"]),
                    "center": {"x": e["label"][0], "y": round(pl["y"] + 0.05, 2), "z": -e["label"][1]},
                    "rect": [min(xs), min(zs), max(xs), max(zs)], "poly": rings})
        json.dump({"code": code, "name": res["nombre"], "url": f"/models/{code}.glb", "levels": levels, "rooms": rooms},
                  open(os.path.join(out_dir, f"{code}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        shutil.copyfile(os.path.join(folder, "modelo_3d.glb"), os.path.join(out_dir, f"{code}.glb"))
        index.append({"code": code, "name": res["nombre"], "floors": len(levels),
                      "area": round(sum(r["area"] for r in rooms))})
        print(code, res["nombre"], len(levels), "plantas", len(rooms), "zonas")
    json.dump(index, open(os.path.join(out_dir, "index.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


main()
