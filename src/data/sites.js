// ============================================================
// «Site» = modelo 3D de un edificio + sus plantas + sus estancias.
// - BUA (Biblioteca General, demo con incidencias): model_bua.glb y
//   estancias dibujadas a mano en rooms.js.
// - Edificios de la UA generados desde SIGUA (planos oficiales por planta):
//   public/models/<codigo>.glb y <codigo>.json con plantas y estancias
//   (polígonos reales, agrupados: pasillos juntos y cuartos pequeños en bloques).
// ============================================================
import { useEffect, useState } from 'react';
import { LEVELS as BUA_LEVELS, ROOMS as BUA_ROOMS } from './rooms';

const inPoly = (x, z, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
};

export const makeSite = ({ key, url, name = '', levels, rooms }) => {
  const sorted = [...levels].sort((a, b) => a.index - b.index);
  const byId = new Map(sorted.map((l) => [l.id, l]));
  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const ground = sorted.find((l) => l.y === 0) || sorted[0];
  return {
    key,
    url,
    name,
    levels: sorted,
    rooms,
    ground,
    levelById: (id) => byId.get(id) || ground,
    // Planta de una cota: la más alta cuyo suelo queda por debajo (+ margen)
    levelOfY: (y = 0) => sorted.reduce((acc, l) => (y >= l.y - 0.5 ? l : acc), sorted[0]),
    roomById: (id) => roomMap.get(id) || null,
    roomAt: (x, z, levelId) =>
      rooms.find((r) => {
        if (r.level !== levelId) return false;
        const [x0, z0, x1, z1] = r.rect;
        if (x < Math.min(x0, x1) || x > Math.max(x0, x1) || z < Math.min(z0, z1) || z > Math.max(z0, z1)) return false;
        return r.poly ? r.poly.some((ring) => inPoly(x, z, ring)) : true;
      }) || null
  };
};

export const BUA_SITE = makeSite({ key: 'bua', url: '/model_bua.glb', name: 'Biblioteca General', levels: BUA_LEVELS, rooms: BUA_ROOMS });

const cache = new Map();
const loadSite = (code) => {
  if (!cache.has(code)) {
    cache.set(
      code,
      fetch(`/models/${code}.json`)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((d) => makeSite({ key: code, url: d.url, name: d.name, levels: d.levels, rooms: d.rooms }))
        .catch((err) => {
          cache.delete(code);
          throw err;
        })
    );
  }
  return cache.get(code);
};

// Clave del modelo de un edificio: 'bua' o el código SIGUA (p. ej. '0039')
export const siteKeyOf = (building) => building?.modelKey || 'bua';

export const getSiteSync = (key) => (key === 'bua' ? BUA_SITE : null);

/** Devuelve el site del edificio; mientras se carga el JSON, null. */
export const useSite = (building) => {
  const key = siteKeyOf(building);
  const [site, setSite] = useState(() => getSiteSync(key));
  useEffect(() => {
    let alive = true;
    if (key === 'bua') {
      setSite(BUA_SITE);
      return undefined;
    }
    setSite((prev) => (prev && prev.key === key ? prev : null));
    loadSite(key)
      .then((s) => alive && setSite(s))
      .catch((err) => {
        console.warn('No se pudo cargar el edificio', key, err);
        if (alive) setSite(BUA_SITE);
      });
    return () => {
      alive = false;
    };
  }, [key]);
  return site;
};
