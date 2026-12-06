// ============================================================
// Estancias del modelo (planta baja, edificio 0033)
// El GLB actual es una única malla extruida desde un plano SVG,
// así que no contiene espacios IFC. Las estancias se definen aquí
// como rectángulos en coordenadas de mundo [x0, z0, x1, z1] (metros,
// origen en el centro del edificio, -z = norte).
// En producción se sustituirán por los IfcSpace del modelo IFC
// (ver CLAUDE.md, sección "Capa técnica de espacios").
// ============================================================

const r = (id, code, name, use, rect) => {
  const [x0, z0, x1, z1] = rect;
  const area = Math.round(Math.abs(x1 - x0) * Math.abs(z1 - z0));
  return { id, code, name, use, rect, area, center: { x: +((x0 + x1) / 2).toFixed(2), y: 0.05, z: +((z0 + z1) / 2).toFixed(2) } };
};

export const ROOMS = [
  r('r01', '0.01', 'Aula 0.01', 'Docente', [-74.6, -27.1, -41.0, -14.5]),
  r('r02', '0.02', 'Galería norte', 'Circulación', [-40.5, -21.0, 27.3, -13.4]),
  r('r03', '0.03', 'Hall central', 'Circulación / Estudio', [-35.9, -13.0, 27.3, 5.3]),
  r('r04', '0.14', 'Aula 0.14', 'Docente', [-56.1, -11.6, -41.0, -4.8]),
  r('r05', '0.05', 'Despachos oeste', 'Administrativo', [-74.6, -11.6, -57.1, -2.1]),
  r('r06', '0.06', 'Aseos oeste', 'Servicios', [-72.5, -1.5, -60.9, 5.3]),
  r('r07', '0.07', 'Laboratorio 0.07', 'Laboratorio', [-56.7, -4.2, -41.0, 5.3]),
  r('r08', '0.08', 'Cafetería', 'Restauración', [-72.1, 8.4, -55.7, 23.1]),
  r('r09', '0.09', 'Aulas sur', 'Docente', [-54.6, 16.8, -31.1, 26.3]),
  r('r10', '0.10', 'Corredor sur', 'Circulación', [-17.9, 8.0, 44.1, 23.1]),
  r('r11', '0.11', 'Cuartos técnicos', 'Instalaciones', [45.2, 8.0, 74.6, 14.7]),
  r('r12', '0.21', 'Laboratorio 0.21', 'Laboratorio', [27.9, -13.2, 42.0, 5.3]),
  r('r13', '0.22', 'Laboratorio 0.22', 'Laboratorio', [42.0, -13.2, 59.9, 5.3]),
  r('r14', 'E1', 'Escalera E1', 'Núcleo vertical', [52.9, -26.7, 59.9, -17.9]),
  r('r15', '0.15', 'Departamento', 'Administrativo', [60.9, -24.6, 75.0, -3.2])
];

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
