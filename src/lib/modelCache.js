// Carga única del modelo GLB (Draco) compartida por todas las vistas.
// El primer visor que lo pide lo descarga y decodifica; el resto reutiliza
// la misma geometría clonando la escena (no se vuelve a descargar).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export const MODEL_URL = '/model_draco.glb';

let promise = null;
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

export const loadModel = () => {
  if (promise) return promise;
  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  promise = new Promise((resolve, reject) => {
    loader.load(
      MODEL_URL,
      (gltf) => {
        const root = gltf.scene;
        // Normalizar: centrado en XZ y apoyado en y = 0
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        root.position.x -= center.x;
        root.position.z -= center.z;
        root.position.y -= box.min.y;
        root.updateMatrixWorld(true);

        // Coronación de muros en tinta (macizado de sección) y paramentos en blanco:
        // en planta 2D se lee como un plano de arquitectura y en 3D da contraste.
        const material = new THREE.MeshLambertMaterial({ vertexColors: true });
        const ink = new THREE.Color(0x0f172a);
        const up = new THREE.Vector3();
        const normalMatrix = new THREE.Matrix3();
        root.traverse((child) => {
          if (!child.isMesh) return;
          if (child.name.toLowerCase().includes('plane')) {
            child.visible = false;
            child.userData.ignorePick = true;
            return;
          }
          const g = child.geometry;
          const n = g.attributes.normal;
          if (!n) g.computeVertexNormals();
          normalMatrix.getNormalMatrix(child.matrixWorld);
          const normals = g.attributes.normal;
          const colors = new Float32Array(normals.count * 3);
          for (let i = 0; i < normals.count; i++) {
            up.fromBufferAttribute(normals, i).applyMatrix3(normalMatrix).normalize();
            const isTop = up.y > 0.7;
            colors[i * 3] = isTop ? ink.r : 1;
            colors[i * 3 + 1] = isTop ? ink.g : 1;
            colors[i * 3 + 2] = isTop ? ink.b : 1;
          }
          g.deleteAttribute('color_1');
          g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
          child.material = material;
        });

        const finalBox = new THREE.Box3();
        root.traverse((child) => {
          if (child.isMesh && child.visible) finalBox.expandByObject(child);
        });

        progress = 100;
        loaded = true;
        emit();
        resolve({ scene: root, box: finalBox });
      },
      (xhr) => {
        if (xhr.lengthComputable) {
          progress = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
          emit();
        }
      },
      (err) => {
        promise = null;
        reject(err);
      }
    );
  });
  return promise;
};
