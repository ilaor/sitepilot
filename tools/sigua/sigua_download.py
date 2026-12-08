"""Descarga de SIGUA (UA) las plantas de uno o varios edificios.

Uso: python3 sigua_download.py <carpeta_salida> <codigo> [<codigo> ...]
Por cada edificio y planta guarda el GML original y un GeoJSON con:
  - coordenadas originales ETRS89 / UTM 30N (EPSG:25830)
  - propiedades: codigo, uso, actividad, superficie, denominacion, planta
Además un GeoJSON "local" en metros relativos al centro del edificio (x este, y norte).
"""
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request

BASE = "https://www.sigua.ua.es/cgi-bin/siguawms"
FLOORS = ["PS", "PB", "P1", "P2", "P3", "P4"]
PROPS = ["codigo", "mincod", "superficie", "activresum", "uso", "actividad", "denominacion", "unidad", "centro"]


def wfs(params):
    # curl usa los certificados del sistema (el Python de python.org no trae los suyos)
    url = BASE + "?" + urllib.parse.urlencode(params)
    return subprocess.run(["curl", "-sf", "-m", "180", url], check=True, capture_output=True).stdout.decode("utf-8")


def rings(poly_xml):
    out = []
    for coords in re.findall(r"<gml:coordinates>(.*?)</gml:coordinates>", poly_xml, re.S):
        out.append([[float(v) for v in p.split(",")[:2]] for p in coords.split()])
    return out


def parse(gml, floor):
    feats = []
    for f in re.findall(r"<gml:featureMember>(.*?)</gml:featureMember>", gml, re.S):
        props = {"planta": floor}
        for k in PROPS:
            m = re.search(rf"<ms:{k}>(.*?)</ms:{k}>", f, re.S)
            props[k] = m.group(1).strip() if m else None
        polys = re.findall(r"<gml:Polygon.*?</gml:Polygon>", f, re.S)
        geoms = []
        for p in polys:
            outer = re.search(r"<gml:outerBoundaryIs>(.*?)</gml:outerBoundaryIs>", p, re.S)
            inners = re.findall(r"<gml:innerBoundaryIs>(.*?)</gml:innerBoundaryIs>", p, re.S)
            geoms.append(rings(outer.group(1)) + [r for i in inners for r in rings(i)])
        if not geoms:
            continue
        geom = {"type": "Polygon", "coordinates": geoms[0]} if len(geoms) == 1 else {"type": "MultiPolygon", "coordinates": geoms}
        feats.append({"type": "Feature", "properties": props, "geometry": geom})
    return feats


def shift(geom, cx, cy):
    def r(ring):
        return [[round(x - cx, 3), round(y - cy, 3)] for x, y in ring]
    if geom["type"] == "Polygon":
        return {"type": "Polygon", "coordinates": [r(x) for x in geom["coordinates"]]}
    return {"type": "MultiPolygon", "coordinates": [[r(x) for x in p] for p in geom["coordinates"]]}


def main(out_dir, codes):
    edif = wfs({"service": "WFS", "version": "1.0.0", "request": "GetFeature", "typename": "Edificios"})
    for code in codes:
        block = re.search(rf"<ms:Edificios [^>]*>(?:(?!</ms:Edificios>).)*<ms:codigo>{code}</ms:codigo>.*?</ms:Edificios>", edif, re.S).group(0)
        name = re.search(r"<ms:name>(.*?)</ms:name>", block).group(1).replace("&quot;", '"')
        floors = [p for p in FLOORS if re.search(rf"<ms:tiene_{p.lower()}>t<", block)]
        box = [float(v) for v in re.search(r"<gml:coordinates>(.*?)</gml:coordinates>", block).group(1).replace(" ", ",").split(",")]
        cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
        slug = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")[:40]
        d = os.path.join(out_dir, f"{code}_{slug}")
        os.makedirs(os.path.join(d, "gml_original"), exist_ok=True)
        flt = f'<Filter><PropertyIsLike wildCard="*" singleChar="." escape="!"><PropertyName>codigo</PropertyName><Literal>{code}*</Literal></PropertyIsLike></Filter>'
        summary = {"codigo": code, "nombre": name, "plantas": {}, "centro_utm": [round(cx, 3), round(cy, 3)], "crs": "EPSG:25830",
                   "fuente": "SIGUA - Universidad de Alicante (WFS https://www.sigua.ua.es/cgi-bin/siguawms)"}
        all_local = []
        for p in floors:
            gml = wfs({"service": "WFS", "version": "1.0.0", "request": "GetFeature", "typename": f"{p}_BASICO_BN", "filter": flt})
            open(os.path.join(d, "gml_original", f"{p}.gml"), "w", encoding="utf-8").write(gml)
            feats = parse(gml, p)
            json.dump({"type": "FeatureCollection", "crs": {"type": "name", "properties": {"name": "EPSG:25830"}}, "features": feats},
                      open(os.path.join(d, f"{p}.geojson"), "w", encoding="utf-8"), ensure_ascii=False)
            for f in feats:
                all_local.append({**f, "geometry": shift(f["geometry"], cx, cy)})
            muros = sum(1 for f in feats if f["properties"]["activresum"] == "Muros")
            summary["plantas"][p] = {"elementos": len(feats), "muros": muros, "estancias": len(feats) - muros}
            print(code, p, len(feats), "elementos")
        json.dump({"type": "FeatureCollection", "features": all_local}, open(os.path.join(d, "todas_plantas_local_m.geojson"), "w", encoding="utf-8"), ensure_ascii=False)
        json.dump(summary, open(os.path.join(d, "resumen.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
