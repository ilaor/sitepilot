// Placa QR para impresión 3D multicolor.
//
// Misma composición que el cartel A5 (logo arriba a la izquierda, QR en el
// centro, cotas azules, nombre abajo a la derecha), pero convertida en sólidos:
//   - Base blanca (#FFFFFF) con taladros de fijación opcionales.
//   - Tinta (#0F172A): módulos del QR, logo y nombre del edificio, en relieve.
//   - Azul (#2563EB): cotas de esquina, instrucción y código del edificio, en relieve.
//
// Cada color es una pieza independiente para que el laminador (Bambu Studio,
// PrusaSlicer, Orca) asigne un filamento a cada una. Unidades: milímetros.
// Ejes: la placa está en el plano XY (Y hacia arriba) y el relieve crece en +Z.
//
// Los textos y el logo se rasterizan a 10 px/mm, se vectorizan siguiendo los
// bordes de los píxeles y se extruyen: salen contornos cerrados y estancos.
import * as THREE from 'three';
import QRCode from 'qrcode';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { zipSync, strToU8 } from 'three/examples/jsm/libs/fflate.module.js';

export const PLAQUE_SIZES = {
  A5: { id: 'A5', label: 'A5', w: 148, h: 210 },
  A6: { id: 'A6', label: 'A6', w: 105, h: 148 }
};

export const PLAQUE_COLORS = {
  base: { id: 'base', name: 'Base', filament: 'Blanco', hex: '#FFFFFF' },
  ink: { id: 'ink', name: 'Tinta', filament: 'Negro', hex: '#0F172A' },
  blue: { id: 'blue', name: 'Azul', filament: 'Azul', hex: '#2563EB' }
};

export const DEFAULT_PLAQUE = { size: 'A5', thickness: 4, relief: 1, holes: true };

const PPM = 10; // píxeles por milímetro al rasterizar textos y logo
const HOLE_D = 4.5; // taladro para tornillo de 4 mm
const HOLE_INSET = 6.5;

// --------------------------------------------------------------------------
// Rasterizado
// --------------------------------------------------------------------------
// Devuelve { w, h, data } con data[row * w + col] = 1 si el píxel es macizo.
// row = 0 es la fila superior.
const cropBitmap = (ctx, w, h, isInk) => {
  const img = ctx.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  const full = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (isInk(img[i], img[i + 1], img[i + 2], img[i + 3])) {
        full[y * w + x] = 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return { w: 0, h: 0, data: new Uint8Array(0) };
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const data = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) {
    data.set(full.subarray((y + minY) * w + minX, (y + minY) * w + minX + cw), y * cw);
  }
  return { w: cw, h: ch, data };
};

const alphaInk = (r, g, b, a) => a >= 128;

const rasterText = (text, { sizeMm, weight = 800, spacingEm = 0 }) => {
  const px = Math.round(sizeMm * PPM);
  const font = `${weight} ${px}px "Plus Jakarta Sans", Arial, sans-serif`;
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = font;
  const spacing = spacingEm * px;
  const width = Math.ceil(measure.measureText(text).width + spacing * text.length + px);
  const height = Math.ceil(px * 1.6);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'middle';
  // Espaciado manual (letterSpacing de canvas no está en todos los navegadores)
  let x = px / 2;
  for (const ch of text) {
    ctx.fillText(ch, x, height / 2);
    x += ctx.measureText(ch).width + spacing;
  }
  return cropBitmap(ctx, width, height, alphaInk);
};

const loadImg = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

let logoCache = null;
const rasterLogo = async (widthMm) => {
  const key = Math.round(widthMm * PPM);
  if (logoCache && logoCache.key === key) return logoCache.bmp;
  const img = await loadImg('/logo.png');
  const w = key;
  const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  const bmp = cropBitmap(ctx, w, h, (r, g, b, a) => a >= 128 && r + g + b < 384);
  logoCache = { key, bmp };
  return bmp;
};

const qrBitmap = (url) => {
  const qr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const n = qr.modules.size;
  return { w: n, h: n, data: Uint8Array.from(qr.modules.data, (v) => (v ? 1 : 0)) };
};

// --------------------------------------------------------------------------
// Vectorizado: contornos siguiendo los bordes de los píxeles
// --------------------------------------------------------------------------
// Coordenadas de vértice en la rejilla con Y hacia arriba: (col, h - row).
// Cada píxel macizo aporta las aristas que lo separan de un vacío, orientadas
// con el macizo a la izquierda: contornos exteriores CCW, huecos CW.
const traceBitmap = ({ w, h, data }) => {
  const filled = (c, r) => c >= 0 && r >= 0 && c < w && r < h && data[r * w + c] === 1;
  const W1 = w + 1;
  const key = (x, y) => y * W1 + x;
  const out = new Map(); // vértice -> aristas que salen de él
  const add = (x0, y0, x1, y1) => {
    const k = key(x0, y0);
    const e = { x0, y0, x1, y1, used: false };
    const list = out.get(k);
    if (list) list.push(e);
    else out.set(k, [e]);
  };
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (!filled(c, r)) continue;
      const yb = h - r - 1;
      const yt = h - r;
      if (!filled(c, r + 1)) add(c, yb, c + 1, yb); // abajo
      if (!filled(c + 1, r)) add(c + 1, yb, c + 1, yt); // derecha
      if (!filled(c, r - 1)) add(c + 1, yt, c, yt); // arriba
      if (!filled(c - 1, r)) add(c, yt, c, yb); // izquierda
    }
  }

  const loops = [];
  for (const list of out.values()) {
    for (const start of list) {
      if (start.used) continue;
      const pts = [];
      let e = start;
      while (e && !e.used) {
        e.used = true;
        pts.push([e.x0, e.y0]);
        const dx = e.x1 - e.x0;
        const dy = e.y1 - e.y0;
        const cand = (out.get(key(e.x1, e.y1)) || []).filter((n) => !n.used);
        if (cand.length <= 1) {
          e = cand[0];
        } else {
          // En los vértices donde dos píxeles se tocan en diagonal, girar a la
          // izquierda: así cada píxel queda en su propio contorno.
          const score = (n) => {
            const cross = dx * (n.y1 - n.y0) - dy * (n.x1 - n.x0);
            return cross > 0 ? 0 : cross === 0 ? 1 : 2;
          };
          cand.sort((a, b) => score(a) - score(b));
          e = cand[0];
        }
      }
      // Quitar vértices intermedios en tramos rectos
      const simple = pts.filter((p, i) => {
        const a = pts[(i - 1 + pts.length) % pts.length];
        const b = pts[(i + 1) % pts.length];
        return (b[0] - p[0]) * (p[1] - a[1]) - (b[1] - p[1]) * (p[0] - a[0]) !== 0;
      });
      if (simple.length >= 3) loops.push(simple);
    }
  }

  // Píxeles que se tocan solo por una esquina comparten un vértice: separarlo
  // una fracción de píxel hacia el interior de cada contorno para que cada
  // sólido quede estanco (sin aristas compartidas por cuatro caras).
  const seen = new Map();
  loops.forEach((pts) => pts.forEach(([x, y]) => seen.set(key(x, y), (seen.get(key(x, y)) || 0) + 1)));
  const EPS = 0.02;
  return loops.map((pts) =>
    pts.map(([x, y], i) => {
      if (seen.get(key(x, y)) < 2) return [x, y];
      const a = pts[(i - 1 + pts.length) % pts.length];
      const b = pts[(i + 1) % pts.length];
      const inX = Math.sign(x - a[0]);
      const inY = Math.sign(y - a[1]);
      const outX = Math.sign(b[0] - x);
      const outY = Math.sign(b[1] - y);
      return [x + (outX - inX) * EPS, y + (outY - inY) * EPS];
    })
  );
};

const signedArea = (pts) => {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    a += x0 * y1 - x1 * y0;
  }
  return a / 2;
};

const pointInPolygon = (x, y, pts) => {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

// Contornos -> THREE.Shape (exteriores con sus huecos) en milímetros.
// (ox, oy) = esquina inferior izquierda del bitmap en la placa; s = mm por píxel.
// Desplazamiento determinista de una diezmilésima de milímetro por vértice: rompe
// las alineaciones exactas de los contornos en escalera, que hacen que la
// triangulación cruce vértices con sus puentes hacia los huecos y deje juntas
// en T (malla no estanca). El mismo vértice recibe siempre el mismo desplazamiento.
const jitter = (x, y) => {
  const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return (h - Math.floor(h) - 0.5) * 2e-4;
};
const bitmapToShapes = (bmp, ox, oy, s) => {
  const loops = traceBitmap(bmp);
  const V = (x, y) => new THREE.Vector2(ox + x * s + jitter(y, x), oy + y * s + jitter(x, y));
  const outers = [];
  const holes = [];
  loops.forEach((pts) => {
    const area = signedArea(pts);
    (area > 0 ? outers : holes).push({ pts, area: Math.abs(area) });
  });
  const shapes = outers.map((o) => ({ ...o, shape: new THREE.Shape(o.pts.map(([x, y]) => V(x, y))) }));
  holes.forEach((hole) => {
    // Punto de prueba a la derecha de la primera arista (dentro del hueco)
    const [ax, ay] = hole.pts[0];
    const [bx, by] = hole.pts[1];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const tx = (ax + bx) / 2 + ((by - ay) / len) * 0.25;
    const ty = (ay + by) / 2 - ((bx - ax) / len) * 0.25;
    let best = null;
    shapes.forEach((o) => {
      if ((!best || o.area < best.area) && pointInPolygon(tx, ty, o.pts)) best = o;
    });
    if (best) best.shape.holes.push(new THREE.Path(hole.pts.map(([x, y]) => V(x, y))));
  });
  return shapes.map((o) => o.shape);
};

const rectShape = (x0, y0, x1, y1) =>
  new THREE.Shape([new THREE.Vector2(x0, y0), new THREE.Vector2(x1, y0), new THREE.Vector2(x1, y1), new THREE.Vector2(x0, y1)]);

// Cota en L: esquina (cx, cy), brazos de longitud t hacia (dx, dy), grosor lw
const tickShape = (cx, cy, dx, dy, t, lw) => {
  const pts = [
    [cx, cy], [cx + t * dx, cy], [cx + t * dx, cy + lw * dy],
    [cx + lw * dx, cy + lw * dy], [cx + lw * dx, cy + t * dy], [cx, cy + t * dy]
  ];
  return new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
};

const extrude = (shapes, z0, depth, curveSegments = 1) => {
  if (!shapes.length) return null;
  const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments });
  geo.translate(0, 0, z0);
  return geo;
};

// Una sola malla indexada por color, solo con posiciones (lo que necesitan 3MF y STL)
const finalize = (geos) => {
  const list = geos.filter(Boolean).map((g) => {
    const p = new THREE.BufferGeometry();
    p.setAttribute('position', g.getAttribute('position'));
    return p.index ? p.toNonIndexed() : p;
  });
  if (!list.length) return null;
  const merged = mergeGeometries(list, false);
  const welded = mergeVertices(merged, 1e-4);
  welded.computeVertexNormals();
  welded.computeBoundingBox();
  list.forEach((g) => g.dispose());
  merged.dispose();
  return welded;
};

// --------------------------------------------------------------------------
// Composición de la placa
// --------------------------------------------------------------------------
export const buildPlaque = async (building, url, options = {}) => {
  const opt = { ...DEFAULT_PLAQUE, ...options };
  const size = PLAQUE_SIZES[opt.size] || PLAQUE_SIZES.A5;
  const W = size.w;
  const H = size.h;
  const k = W / 148; // escala respecto al diseño A5
  const T = opt.thickness;
  const R = opt.relief;
  const margin = Math.max(12 * k, opt.holes ? 13 : 8);

  if (document.fonts && document.fonts.load) {
    await document.fonts.load('800 40px "Plus Jakarta Sans"').catch(() => {});
  }

  const ink = [];
  const blue = [];
  const top = (y) => H - y; // diseño con Y hacia abajo -> placa con Y hacia arriba

  // Base con taladros
  const base = rectShape(0, 0, W, H);
  if (opt.holes) {
    [[HOLE_INSET, HOLE_INSET], [W - HOLE_INSET, HOLE_INSET], [HOLE_INSET, H - HOLE_INSET], [W - HOLE_INSET, H - HOLE_INSET]].forEach(([x, y]) => {
      const hole = new THREE.Path();
      hole.absarc(x, y, HOLE_D / 2, 0, Math.PI * 2, true);
      base.holes.push(hole);
    });
  }
  const baseGeo = extrude([base], 0, T, 24);

  // Logo
  const logoW = 40 * k;
  const logo = await rasterLogo(logoW);
  const ls = 1 / PPM;
  ink.push(extrude(bitmapToShapes(logo, margin, top(margin) - logo.h * ls, ls), T, R));

  // QR
  const qr = qrBitmap(url);
  const qrSize = 98 * k;
  const mod = qrSize / qr.w;
  const qx = (W - qrSize) / 2;
  const qyTop = (H - qrSize) / 2 - 4 * k;
  ink.push(extrude(bitmapToShapes(qr, qx, top(qyTop + qrSize), mod), T, R));

  // Cotas de esquina
  const g = 6 * k;
  const t = 9 * k;
  const lw = Math.max(1, 1.2 * k);
  const x0 = qx - g;
  const x1 = qx + qrSize + g;
  const yT = top(qyTop - g);
  const yB = top(qyTop + qrSize + g);
  blue.push(extrude([
    tickShape(x0, yT, 1, -1, t, lw), tickShape(x1, yT, -1, -1, t, lw),
    tickShape(x0, yB, 1, 1, t, lw), tickShape(x1, yB, -1, 1, t, lw)
  ], T, R));

  // Instrucción bajo el QR
  const caption = rasterText('ESCANEA Y MARCA LA INCIDENCIA', { sizeMm: Math.max(3.6, 4.4 * k), spacingEm: 0.06 });
  const capW = caption.w * ls;
  const capScale = Math.min(1, (W - 2 * margin) / capW);
  blue.push(extrude(bitmapToShapes(caption, (W - capW * capScale) / 2, yB - 7 * k - caption.h * ls * capScale, ls * capScale), T, R));

  // Código y nombre del edificio, abajo a la derecha
  const maxW = W - 2 * margin;
  const code = rasterText(`EDIFICIO ${building.code}`, { sizeMm: Math.max(3.6, 4.4 * k), spacingEm: 0.08 });
  const codeScale = Math.min(1, maxW / (code.w * ls));
  const codeW = code.w * ls * codeScale;
  const codeH = code.h * ls * codeScale;
  blue.push(extrude(bitmapToShapes(code, W - margin - codeW, margin, ls * codeScale), T, R));

  const name = rasterText(building.name, { sizeMm: Math.max(6, 8 * k) });
  const nameScale = Math.min(1, maxW / (name.w * ls));
  const nameW = name.w * ls * nameScale;
  ink.push(extrude(bitmapToShapes(name, W - margin - nameW, margin + codeH + 2.4 * k, ls * nameScale), T, R));

  const parts = [
    { ...PLAQUE_COLORS.base, geometry: finalize([baseGeo]) },
    { ...PLAQUE_COLORS.ink, geometry: finalize(ink) },
    { ...PLAQUE_COLORS.blue, geometry: finalize(blue) }
  ].filter((p) => p.geometry);

  return {
    parts,
    width: W,
    height: H,
    depth: T + R,
    moduleMm: mod,
    triangles: parts.reduce((n, p) => n + p.geometry.index.count / 3, 0),
    options: opt
  };
};

export const disposePlaque = (plaque) => plaque && plaque.parts.forEach((p) => p.geometry.dispose());

// --------------------------------------------------------------------------
// Exportación
// --------------------------------------------------------------------------
const num = (v) => {
  const s = v.toFixed(4);
  return s.indexOf('.') >= 0 ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
};

const xmlEsc = (s) => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

// 3MF: un objeto con una pieza por color (cada una con su color de material),
// para que el laminador lo cargue como un único objeto multipieza.
export const plaqueTo3MF = (plaque, title) => {
  const out = [];
  out.push('<?xml version="1.0" encoding="UTF-8"?>\n');
  out.push('<model unit="millimeter" xml:lang="es-ES" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n');
  out.push(`<metadata name="Title">${xmlEsc(title)}</metadata>\n`);
  out.push('<metadata name="Application">SitePilot</metadata>\n');
  out.push('<resources>\n<basematerials id="1">\n');
  plaque.parts.forEach((p) => out.push(`<base name="${xmlEsc(`${p.name} ${p.hex}`)}" displaycolor="${p.hex}FF"/>\n`));
  out.push('</basematerials>\n');
  plaque.parts.forEach((p, i) => {
    const pos = p.geometry.getAttribute('position').array;
    const idx = p.geometry.index.array;
    out.push(`<object id="${i + 2}" type="model" name="${xmlEsc(`${p.name} (${p.filament.toLowerCase()} ${p.hex})`)}" pid="1" pindex="${i}">\n<mesh>\n<vertices>\n`);
    for (let v = 0; v < pos.length; v += 3) out.push(`<vertex x="${num(pos[v])}" y="${num(pos[v + 1])}" z="${num(pos[v + 2])}"/>\n`);
    out.push('</vertices>\n<triangles>\n');
    for (let t = 0; t < idx.length; t += 3) out.push(`<triangle v1="${idx[t]}" v2="${idx[t + 1]}" v3="${idx[t + 2]}"/>\n`);
    out.push('</triangles>\n</mesh>\n</object>\n');
  });
  const parentId = plaque.parts.length + 2;
  out.push(`<object id="${parentId}" type="model" name="${xmlEsc(title)}">\n<components>\n`);
  plaque.parts.forEach((p, i) => out.push(`<component objectid="${i + 2}"/>\n`));
  out.push('</components>\n</object>\n</resources>\n');
  out.push(`<build>\n<item objectid="${parentId}"/>\n</build>\n</model>\n`);

  return zipSync({
    '[Content_Types].xml': strToU8('<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'),
    '_rels/.rels': strToU8('<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'),
    '3D/3dmodel.model': strToU8(out.join(''))
  }, { level: 6 });
};

// STL binario de una pieza
const geometryToSTL = (geometry, header) => {
  const pos = geometry.getAttribute('position').array;
  const idx = geometry.index.array;
  const triCount = idx.length / 3;
  const buffer = new ArrayBuffer(84 + triCount * 50);
  const view = new DataView(buffer);
  const head = strToU8(header.slice(0, 80));
  new Uint8Array(buffer, 0, head.length).set(head);
  view.setUint32(80, triCount, true);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const n = new THREE.Vector3();
  let o = 84;
  for (let t = 0; t < idx.length; t += 3) {
    a.fromArray(pos, idx[t] * 3);
    b.fromArray(pos, idx[t + 1] * 3);
    c.fromArray(pos, idx[t + 2] * 3);
    n.subVectors(b, a).cross(c.clone().sub(a)).normalize();
    [n, a, b, c].forEach((v) => {
      view.setFloat32(o, v.x, true);
      view.setFloat32(o + 4, v.y, true);
      view.setFloat32(o + 8, v.z, true);
      o += 12;
    });
    o += 2;
  }
  return new Uint8Array(buffer);
};

// ZIP con un STL por color (mismo origen: al importarlos juntos quedan encajados)
export const plaqueToSTLZip = (plaque, baseName) => {
  const files = {};
  plaque.parts.forEach((p, i) => {
    files[`${baseName}_${i + 1}_${p.name.toLowerCase()}_${p.filament.toLowerCase()}.stl`] = geometryToSTL(p.geometry, `SitePilot ${p.name} ${p.hex}`);
  });
  files['LEEME.txt'] = strToU8([
    'Placa QR SitePilot',
    '',
    `Medidas: ${plaque.width} x ${plaque.height} x ${num(plaque.depth)} mm`,
    'Piezas (importalas juntas como un solo objeto de varias piezas):',
    ...plaque.parts.map((p, i) => `  ${i + 1}. ${p.name}: filamento ${p.filament.toLowerCase()} (${p.hex})`),
    '',
    'Todas comparten el mismo origen, asi que encajan sin moverlas.',
    'Imprime con la cara del QR hacia arriba, capa de 0,2 mm.'
  ].join('\r\n'));
  return zipSync(files, { level: 6 });
};

export const plaqueFileName = (building) =>
  `SitePilot_Placa_${building.code}_${building.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '')}`;

export const saveBytes = (bytes, fileName, type) => {
  const blob = new Blob([bytes], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
