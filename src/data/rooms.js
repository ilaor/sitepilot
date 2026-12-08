// ============================================================
// Plantas y estancias del modelo de la Biblioteca General (BUA)
// El GLB (public/model_bua.glb) se exporta desde BUA_Edificio.blend
// con un nodo de muros y otro de suelo por planta (L0, L1, L2).
// Las estancias se definen aquí como rectángulos en coordenadas de
// mundo [x0, z0, x1, z1] (metros, origen en el centro del edificio,
// -z = norte). Si dos se solapan manda la primera de la lista.
// En producción se sustituirán por los IfcSpace del modelo IFC
// (ver CLAUDE.md, sección 8.5).
// ============================================================

// y = cota del suelo de cada planta (m); index = nodo L<index> del GLB
export const LEVELS = [
  { id: 'PB', index: 0, short: 'PB', name: 'Planta baja', y: 0, wallHeight: 2.4 },
  { id: 'P1', index: 1, short: 'P1', name: 'Primera planta', y: 4.37, wallHeight: 2.16 },
  { id: 'P2', index: 2, short: 'P2', name: 'Segunda planta', y: 10.34, wallHeight: 2.16 }
];

export const levelById = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];
// Planta a la que pertenece una cota (los puntos se guardan a ras de suelo)
export const levelOfY = (y = 0) => (y >= 10 ? LEVELS[2] : y >= 4 ? LEVELS[1] : LEVELS[0]);

const r = (id, level, code, name, use, rect) => {
  const [x0, z0, x1, z1] = rect;
  const area = Math.round(Math.abs(x1 - x0) * Math.abs(z1 - z0));
  const y = levelById(level).y + 0.05;
  return { id, level, code, name, use, rect, area, center: { x: +((x0 + x1) / 2).toFixed(2), y, z: +((z0 + z1) / 2).toFixed(2) } };
};

export const ROOMS = [
  // Planta baja
  r('pb-control', 'PB', '0.02', 'Control y préstamo', 'Atención al público', [-15, -20, 0, -13]),
  r('pb-info', 'PB', '0.03', 'Información y reprografía', 'Atención al público', [0, -20, 15, -13]),
  r('pb-direccion', 'PB', '0.04', 'Dirección', 'Administrativo', [27, -25, 58, -13]),
  r('pb-hall', 'PB', '0.01', 'Hall de entrada', 'Circulación', [-26, -12, 35, -1]),
  r('pb-aseos', 'PB', '0.07', 'Aseos', 'Servicios', [-58, -12, -40, -8]),
  r('pb-galeria', 'PB', '0.05', 'Galería oeste', 'Circulación / Despachos', [-64, -12, -26, -4]),
  r('pb-admin', 'PB', '0.06', 'Administración', 'Administrativo', [35, -12, 63, -1]),
  r('pb-deposito', 'PB', '0.10', 'Depósito de libros', 'Depósito', [-51, 0, -24, 18]),
  r('pb-despachos', 'PB', '0.11', 'Despachos oeste', 'Administrativo', [-63, 6, -51, 34]),
  r('pb-seminarios', 'PB', '0.12', 'Seminarios', 'Docente', [-51, 18, -36, 34]),
  r('pb-patio', 'PB', 'P.01', 'Patio central', 'Exterior', [-24, -1, 31, 18]),
  r('pb-lectura', 'PB', '0.20', 'Sala de lectura sur', 'Estudio', [-36, 18, 35, 34]),
  r('pb-mediateca', 'PB', '0.30', 'Mediateca', 'Estudio / Audiovisuales', [35, -1, 48, 15]),
  r('pb-grupos', 'PB', '0.31', 'Salas de trabajo en grupo', 'Estudio', [48, -1, 63, 15]),
  r('pb-estudio', 'PB', '0.32', 'Sala de estudio este', 'Estudio', [35, 15, 63, 34]),
  r('pb-porche', 'PB', 'P.02', 'Porche norte', 'Exterior', [-64, -34, 27, -20]),
  // Primera planta
  r('p1-investigadores', 'P1', '1.01', 'Sala de investigadores', 'Estudio', [-14, -18, 4, -10]),
  r('p1-despachos', 'P1', '1.02', 'Despachos P1', 'Administrativo', [43, -14, 63, -3]),
  r('p1-cabinas', 'P1', '1.03', 'Cabinas de estudio', 'Estudio', [-52, -10, -35, -3]),
  r('p1-trabajo', 'P1', '1.04', 'Salas de trabajo P1', 'Estudio', [-31, -10, -17, -3]),
  r('p1-pasillo', 'P1', '1.05', 'Pasillo P1', 'Circulación', [-62, -10, 43, -3]),
  r('p1-hemeroteca', 'P1', '1.10', 'Hemeroteca', 'Estudio', [4, -34, 63, -10]),
  r('p1-lectura', 'P1', '1.11', 'Sala de lectura P1', 'Estudio', [-62, -34, 4, -10]),
  // Segunda planta
  r('p2-seminarios', 'P2', '2.01', 'Seminarios P2', 'Docente', [-15, -18, 4, -10]),
  r('p2-despachos', 'P2', '2.02', 'Despachos P2', 'Administrativo', [50, -14, 57, -3]),
  r('p2-cabinas', 'P2', '2.03', 'Cabinas P2', 'Estudio', [-62, -10, -42, -3]),
  r('p2-pasillo', 'P2', '2.04', 'Pasillo P2', 'Circulación', [-62, -10, 63, -3]),
  r('p2-oeste', 'P2', '2.10', 'Sala de lectura P2 oeste', 'Estudio', [-62, -34, -15, -10]),
  r('p2-este', 'P2', '2.11', 'Sala de lectura P2 este', 'Estudio', [-15, -34, 63, -10])
];

export const roomsOfLevel = (levelId) => ROOMS.filter((x) => x.level === levelId);

export const roomById = (id) => ROOMS.find((x) => x.id === id) || null;

// Tipos de punto técnico que el arquitecto puede colocar dentro de una estancia
export const POINT_TYPES = [
  { id: 'enchufe', glyph: 'E', label: 'Enchufe' },
  { id: 'cuadro', glyph: 'CE', label: 'Cuadro eléctrico' },
  { id: 'luminaria', glyph: 'L', label: 'Luminaria' },
  { id: 'clima', glyph: 'AC', label: 'Climatización' },
  { id: 'agua', glyph: 'LL', label: 'Llave de paso' },
  { id: 'toma_agua', glyph: 'TA', label: 'Toma de agua' },
  { id: 'desague', glyph: 'DS', label: 'Desagüe' },
  { id: 'datos', glyph: 'D', label: 'Toma de datos' }
];

export const pointTypeById = (id) => POINT_TYPES.find((p) => p.id === id) || POINT_TYPES[0];
