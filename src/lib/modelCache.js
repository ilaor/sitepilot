// Carga de modelos GLB (Draco), una vez por modelo y compartida por todas las vistas.
// El primer visor que pide un modelo lo descarga y decodifica; el resto reutiliza
// la misma geometría clonando la escena (no se vuelve a descargar).
//
// Nodos por planta i (0 = la más baja):
//   L<i>_walls          muros (y pilares) de esa planta
//   L<i>_floor[__<id>]  suelo de la planta o de cada estancia, recibe los clics
//   L<i>_slab           forjado (solo modelos SIGUA)
// Los modelos ya vienen centrados (origen en el centro del edificio, planta baja en y = 0).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { BUA_SITE } from '../data/sites';

const promises = new Map();
let progress = 0;
let loaded = false;
const listeners = new Set();

const emit = () => listeners.forEach((cb) => cb({ progress, loaded }));

export const subscribeModel = (cb) => {
  listeners.add(cb);
  cb({ progress, loaded });
  return () => listeners.delete(cb);
};

export const isModelLoaded = () => loaded;

// Coronación de muros en tinta (macizado de sección) y paramentos en blanco:
// en planta 2D se lee como un plano de arquitectura y en 3D da contraste.
// Se decide por triángulo: solo las caras horizontales a la altura de los
// muros de su planta (± 25 cm). Rampas, estanterías y peldaños quedan en blanco.
const paintWalls = (mesh, material, lv) => {
  const top = lv.y + lv.wallHeight;
  let g = mesh.geometry;
  if (g.index) g = g.toNonIndexed();
  g.computeVertexNormals();
  const pos = g.attributes.position;
  const nrm = g.attributes.normal;
  const m = mesh.matrixWorld;
  const nm = new THREE.Matrix3().getNormalMatrix(m);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const n = new THREE.Vector3();
  const ink = new THREE.Color(0x0f172a);
  const colors = new Float32Array(pos.count * 3).fill(1);
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i).applyMatrix4(m);
    b.fromBufferAttribute(pos, i + 1).applyMatrix4(m);
    c.fromBufferAttribute(pos, i + 2).applyMatrix4(m);
    n.fromBufferAttribute(nrm, i).applyMatrix3(nm).normalize();
    const flat = Math.abs(a.y - b.y) < 0.02 && Math.abs(a.y - c.y) < 0.02;
    if (n.y > 0.7 && flat && Math.abs(a.y - top) < 0.25) {
      for (let k = 0; k < 3; k++) {
        colors[(i + k) * 3] = ink.r;
        colors[(i + k) * 3 + 1] = ink.g;
        colors[(i + k) * 3 + 2] = ink.b;
      }
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  mesh.geometry = g;
  mesh.material = material;
};

let loader = null;
const getLoader = () => {
  if (!loader) {
    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');
    loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
  }
  return loader;
};

// site: { url, levels } (ver data/sites.js). Sin argumento, el modelo de la demo (BUA).
export const loadModel = (site = BUA_SITE) => {
  const url = site.url;
  if (promises.has(url)) return promises.get(url);
  loaded = false;
  progress = 0;
  emit();
  const promise = new Promise((resolve, reject) => {
    getLoader().load(
      url,
      (gltf) => {
        const root = gltf.scene;
        root.updateMatrixWorld(true);

        const wallMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });
        // Suelo: blanco de plano, visible por las dos caras (se ve desde abajo al girar)
        const slabMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const floorMaterial = new THREE.MeshBasicMaterial({
          color: 0xf8fafc,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1
        });

        root.traverse((child) => {
          if (!child.isMesh) return;
          const re = /^L(\d)_(walls|floor|slab)(?:__(.+))?/;
          const match = re.exec(child.name) || re.exec(child.parent?.name || '');
          if (!match) return;
          const level = Number(match[1]);
          child.userData.level = level;
          child.userData.kind = match[2];
          if (match[3]) child.userData.roomId = child.userData.codigo || match[3];
          if (match[2] === 'floor') {
            child.material = floorMaterial;
            child.renderOrder = -1;
          } else if (match[2] === 'slab') {
            child.material = slabMaterial;
          } else {
            const lv = site.levels.find((l) => l.index === level) || site.levels[0];
            paintWalls(child, wallMaterial, lv);
          }
        });

        const box = new THREE.Box3().setFromObject(root);
        progress = 100;
        loaded = true;
        emit();
        resolve({ scene: root, box });
      },
      (xhr) => {
        if (xhr.lengthComputable) {
          progress = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
          emit();
        }
      },
      (err) => {
        promises.delete(url);
        reject(err);
      }
    );
  });
  promises.set(url, promise);
  return promise;
};
