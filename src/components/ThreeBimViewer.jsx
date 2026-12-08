import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Plus, Minus, Scan } from 'lucide-react';
import { loadModel } from '../lib/modelCache';
import { BUA_SITE } from '../data/sites';
import { Spinner } from './Logo';

const BLUE = 0x2563eb;
const CLICK_TOLERANCE = 6; // px: por encima se considera arrastre, no clic
const ROOM_VOLUME = 2.6; // altura de los volúmenes de estancia (m)

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Rueda de un ratón (zoom) frente a desplazamiento con dos dedos en un trackpad (mover).
// Chrome y Safari dan wheelDeltaY = -3 · deltaY solo en trackpads; Firefox usa líneas con ratón.
const isTrackpadScroll = (e) => {
  if (e.ctrlKey) return false; // pellizco en trackpad = zoom
  if (e.wheelDeltaY) return e.wheelDeltaY === -3 * e.deltaY;
  return e.deltaMode === 0;
};

/**
 * Visor 3D/2D del gemelo digital, por plantas.
 * - Navegación en ordenador: arrastrar = girar la cámara; dos dedos en el trackpad
 *   (o botón derecho) = desplazarse; pellizco o rueda del ratón = zoom.
 *   En móvil: un dedo gira y dos dedos desplazan y hacen zoom. En 2D arrastrar desplaza.
 * - Plantas: en 3D se ven todas o la elegida con las de debajo; en 2D solo la elegida.
 * - Las marcas (incidencias, anotaciones técnicas, punto temporal) son nodos DOM
 *   cuya posición se recalcula en cada frame directamente sobre el elemento
 *   (sin re-render de React), por eso quedan ancladas al punto 3D sin desfase.
 * - Las estancias son volúmenes invisibles que se iluminan con hover/selección
 *   (rectángulos en la demo BUA, polígonos reales en los edificios SIGUA).
 * - site (data/sites.js) define el modelo, las plantas y las estancias del edificio.
 */
export const ThreeBimViewer = forwardRef(function ThreeBimViewer(
  {
    site = BUA_SITE,
    incidents = [],
    selectedIncidentId = null,
    onSelectIncident = null,
    pinColor = () => '#2563EB',
    pinLabel = (inc) => inc.num,
    pinMuted = () => false,
    onPick = null,
    pickCursor = 'crosshair',
    rooms = [],
    roomsInteractive = false,
    selectedRoomId = null,
    documentedRoomIds = [],
    annotations = [],
    onSelectAnnotation = null,
    tempMarker = null,
    viewMode = '3D',
    onViewModeChange = null,
    allow2D = false,
    onInteract = null,
    onLevelChange = null,
    showControls = true
  },
  ref
) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const markerEls = useRef(new Map());
  const markersRef = useRef([]);
  const s = useRef({}).current; // estado imperativo de three.js

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [hoveredRoomId, setHoveredRoomId] = useState(null);
  // 'all' (solo 3D) o el id de una planta
  const [level, setLevel] = useState(viewMode === '2D' ? site.ground.id : 'all');

  // Callbacks siempre frescos para los listeners creados una sola vez
  const cb = useRef({});
  cb.current = { onInteract, onPick, roomsInteractive, rooms, viewMode, level, site };

  // --------------------------------------------------------------------------
  // Inicialización de escena (una vez)
  // --------------------------------------------------------------------------
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    let disposed = false;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const persp = new THREE.PerspectiveCamera(35, width / height, 0.5, 2000);
    persp.position.set(60, 80, 100);

    const ortho = new THREE.OrthographicCamera(-80, 80, 40, -40, 0.1, 1000);
    ortho.up.set(0, 0, -1); // norte arriba en planta
    ortho.position.set(0, 300, 0);
    ortho.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);

    // 3D: arrastrar gira; botón derecho (o Mayús + arrastrar) desplaza.
    // Móvil: un dedo gira, dos dedos desplazan y hacen zoom.
    // La rueda / trackpad la gestiona onWheel (abajo), no OrbitControls.
    const controls3d = new OrbitControls(persp, canvas);
    controls3d.enableDamping = true;
    controls3d.dampingFactor = 0.08;
    controls3d.screenSpacePanning = false;
    controls3d.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    controls3d.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    controls3d.rotateSpeed = 0.7;
    controls3d.panSpeed = 1.1;
    controls3d.maxPolarAngle = Math.PI / 2 - 0.05;
    controls3d.minDistance = 8;
    controls3d.maxDistance = 420;

    // 2D: plano cenital; arrastrar desplaza, sin giro.
    const controls2d = new OrbitControls(ortho, canvas);
    controls2d.enableRotate = false;
    controls2d.enableDamping = true;
    controls2d.dampingFactor = 0.1;
    controls2d.screenSpacePanning = true;
    controls2d.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    controls2d.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };
    controls2d.minZoom = 0.6;
    controls2d.maxZoom = 12;
    controls2d.enabled = false;

    let interacted = false;
    const markInteract = () => {
      s.tween = null;
      if (!interacted) {
        interacted = true;
        cb.current.onInteract && cb.current.onInteract();
      }
    };
    controls3d.addEventListener('start', markInteract);
    controls2d.addEventListener('start', markInteract);

    // Luz: cielo blanco, rebote azulado (sin grises)
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc4d4f7, 2.1));
    const sun = new THREE.DirectionalLight(0xffffff, 0.9);
    sun.position.set(70, 120, 40);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xe8efff, 0.35);
    fill.position.set(-80, 60, -60);
    scene.add(fill);

    // Terreno (blanco, recibe clics fuera del edificio) + retícula de plano.
    // Quedan un poco por debajo del suelo de la planta baja, que tapa la retícula.
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.06;
    ground.name = 'ground';
    scene.add(ground);

    const grid = new THREE.GridHelper(600, 120, 0x9db6f2, 0xdfe8fc);
    grid.position.y = -0.03;
    scene.add(grid);

    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    Object.assign(s, {
      scene, persp, ortho, renderer, controls3d, controls2d, ground, grid, roomGroup,
      camera: persp, controls: controls3d, model: null, box: null, tween: null,
      levelVisible: () => true, // índice de planta -> visible (lo fija applyLevel)
      roomMeshes: new Map(), raycaster: new THREE.Raycaster(), tmp: new THREE.Vector3()
    });
    if (import.meta.env.DEV) window.__sp = s;

    const fitOrtho = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      const aspect = w / h;
      const size = s.box ? s.box.getSize(new THREE.Vector3()) : new THREE.Vector3(130, 15, 70);
      let halfW = (size.x / 2) * 1.12;
      let halfH = (size.z / 2) * 1.12;
      if (halfW / halfH > aspect) halfH = halfW / aspect;
      else halfW = halfH * aspect;
      ortho.left = -halfW; ortho.right = halfW; ortho.top = halfH; ortho.bottom = -halfH;
      ortho.updateProjectionMatrix();
    };

    s.homeView = () => {
      const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
      const box = s.box || new THREE.Box3(new THREE.Vector3(-65, 0, -35), new THREE.Vector3(65, 15, 35));
      const target = box.getCenter(new THREE.Vector3());
      target.y = 0;
      // Vertical (móvil): mirar a lo largo del eje largo del edificio
      const dir = (aspect < 0.9 ? new THREE.Vector3(0.82, 0.95, 0.32) : new THREE.Vector3(0.3, 0.78, 0.55)).normalize();
      // Distancia mínima a la que las 8 esquinas de la caja caben en pantalla
      // (con margen para la barra superior y los controles)
      const margin = aspect < 0.9 ? 0.86 : 0.8;
      const cam = new THREE.PerspectiveCamera(persp.fov, aspect, 0.1, 5000);
      const corners = [];
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z));
      const fits = (d) => {
        cam.position.copy(target).addScaledVector(dir, d);
        cam.lookAt(target);
        cam.updateMatrixWorld();
        const v = new THREE.Vector3();
        return corners.every((c) => {
          v.copy(c).project(cam);
          return Math.abs(v.x) <= margin && Math.abs(v.y) <= margin && v.z < 1;
        });
      };
      let lo = 5;
      let hi = 2000;
      for (let i = 0; i < 28; i++) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) hi = mid;
        else lo = mid;
      }
      return { pos: target.clone().addScaledVector(dir, hi), target };
    };

    s.applyHome = () => {
      const home = s.homeView();
      persp.position.copy(home.pos);
      controls3d.target.copy(home.target);
      controls3d.update();
      fitOrtho();
      ortho.position.set(0, 300, 0);
      ortho.zoom = 1;
      ortho.updateProjectionMatrix();
      controls2d.target.set(0, 0, 0);
      controls2d.update();
    };

    s.fitOrtho = fitOrtho;
    s.applyHome();

    // ------------------------------------------------------------------------
    // Rueda / trackpad: dos dedos desplazan, pellizco y rueda de ratón hacen zoom
    // ------------------------------------------------------------------------
    const ray = new THREE.Raycaster();
    const pointOnPlane = (e, y) => {
      const rect = container.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, s.camera);
      const hit = new THREE.Vector3();
      return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), hit) ? hit : null;
    };

    const panBy = (dx, dy) => {
      if (s.camera === ortho) {
        const k = (ortho.right - ortho.left) / ortho.zoom / (container.clientWidth || 1);
        ortho.position.x += dx * k;
        ortho.position.z += dy * k;
        controls2d.target.x += dx * k;
        controls2d.target.z += dy * k;
        return;
      }
      const target = controls3d.target;
      const dist = persp.position.distanceTo(target);
      const k = (2 * dist * Math.tan(THREE.MathUtils.degToRad(persp.fov) / 2)) / (container.clientHeight || 1);
      const forward = target.clone().sub(persp.position).setY(0).normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      const move = right.multiplyScalar(dx * k).add(forward.multiplyScalar(-dy * k));
      target.add(move);
      persp.position.add(move);
    };

    const zoomAt = (e, factor) => {
      if (s.camera === ortho) {
        const p = pointOnPlane(e, 0);
        const next = THREE.MathUtils.clamp(ortho.zoom / factor, controls2d.minZoom, controls2d.maxZoom);
        const f = ortho.zoom / next;
        ortho.zoom = next;
        ortho.updateProjectionMatrix();
        if (p) {
          ortho.position.x = p.x + (ortho.position.x - p.x) * f;
          ortho.position.z = p.z + (ortho.position.z - p.z) * f;
          controls2d.target.set(ortho.position.x, 0, ortho.position.z);
        }
        return;
      }
      const target = controls3d.target;
      const p = pointOnPlane(e, target.y) || target.clone();
      const dist = persp.position.distanceTo(target);
      const nextDist = THREE.MathUtils.clamp(dist * factor, controls3d.minDistance, controls3d.maxDistance);
      const f = nextDist / dist;
      persp.position.sub(p).multiplyScalar(f).add(p);
      target.sub(p).multiplyScalar(f).add(p);
    };

    const onWheel = (e) => {
      e.preventDefault();
      e.stopPropagation(); // OrbitControls no debe hacer su propio zoom
      markInteract();
      if (isTrackpadScroll(e)) {
        panBy(e.deltaX, e.deltaY);
      } else if (e.ctrlKey) {
        zoomAt(e, Math.exp(THREE.MathUtils.clamp(e.deltaY, -40, 40) * 0.012));
      } else {
        const lines = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
        zoomAt(e, Math.pow(1.0015, THREE.MathUtils.clamp(lines, -240, 240)));
      }
    };
    // En fase de captura sobre el contenedor: llega antes que el listener del canvas
    container.addEventListener('wheel', onWheel, { passive: false, capture: true });
    // Safari: el pellizco del trackpad llega como gesture*, no como wheel
    const stopGesture = (e) => e.preventDefault();
    container.addEventListener('gesturestart', stopGesture);
    container.addEventListener('gesturechange', stopGesture);

    // Resize
    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      persp.aspect = w / h;
      persp.updateProjectionMatrix();
      fitOrtho();
    });
    ro.observe(container);

    // Bucle de render + proyección de marcas
    const v = new THREE.Vector3();
    let raf;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);

      if (s.tween) {
        const t = Math.min(1, (now - s.tween.start) / s.tween.dur);
        const k = easeInOut(t);
        const tw = s.tween;
        if (tw.mode === '3D') {
          persp.position.lerpVectors(tw.fromPos, tw.toPos, k);
          controls3d.target.lerpVectors(tw.fromTarget, tw.toTarget, k);
        } else {
          ortho.position.x = THREE.MathUtils.lerp(tw.fromPos.x, tw.toPos.x, k);
          ortho.position.z = THREE.MathUtils.lerp(tw.fromPos.z, tw.toPos.z, k);
          controls2d.target.set(ortho.position.x, 0, ortho.position.z);
          ortho.zoom = THREE.MathUtils.lerp(tw.fromZoom, tw.toZoom, k);
          ortho.updateProjectionMatrix();
        }
        if (t >= 1) s.tween = null;
      }

      s.controls.update();
      // Mantener el punto de mira dentro del edificio (no perderse al desplazarse)
      if (s.box) {
        const c = s.controls === controls3d ? controls3d : controls2d;
        const t = c.target;
        const m = 12;
        const cx = THREE.MathUtils.clamp(t.x, s.box.min.x - m, s.box.max.x + m);
        const cz = THREE.MathUtils.clamp(t.z, s.box.min.z - m, s.box.max.z + m);
        if (cx !== t.x || cz !== t.z) {
          const dx = cx - t.x;
          const dz = cz - t.z;
          t.x = cx; t.z = cz;
          s.camera.position.x += dx;
          s.camera.position.z += dz;
        }
      }
      renderer.render(scene, s.camera);

      const w = container.clientWidth;
      const h = container.clientHeight;
      const cam = s.camera;
      for (const m of markersRef.current) {
        const el = markerEls.current.get(m.key);
        if (!el) continue;
        v.set(m.pos.x, m.pos.y, m.pos.z).project(cam);
        if (v.z > 1 || v.z < -1 || !s.levelVisible(m.level, true)) {
          el.style.visibility = 'hidden';
          continue;
        }
        const x = (v.x * 0.5 + 0.5) * w;
        const y = (-v.y * 0.5 + 0.5) * h;
        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.zIndex = String(m.boost + Math.round((1 - v.z) * 1000));
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.removeEventListener('wheel', onWheel, { capture: true });
      container.removeEventListener('gesturestart', stopGesture);
      container.removeEventListener('gesturechange', stopGesture);
      controls3d.dispose();
      controls2d.dispose();
      renderer.dispose();
      s.roomMeshes.forEach(({ mesh, edges }) => {
        mesh.geometry.dispose();
        mesh.material.dispose();
        edges.geometry.dispose();
        edges.material.dispose();
      });
      if (import.meta.env.DEV && window.__sp === s) delete window.__sp;
    };
  }, []);

  // --------------------------------------------------------------------------
  // Modelo del edificio (se recarga al cambiar de edificio)
  // --------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    if (s.model) {
      s.scene.remove(s.model);
      s.model = null;
    }
    s.box = null;
    setLevel(cb.current.viewMode === '2D' ? site.ground.id : 'all');
    loadModel(site)
      .then(({ scene: shared, box }) => {
        if (cancelled) return;
        const model = shared.clone();
        s.scene.add(model);
        s.model = model;
        s.box = box.clone();
        s.applyHome();
        s.applyLevel && s.applyLevel();
        setLoading(false);
      })
      .catch((err) => {
        console.warn('No se pudo cargar el modelo', err);
        if (!cancelled) {
          setFailed(true);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [site.url]); // eslint-disable-line react-hooks/exhaustive-deps

  // --------------------------------------------------------------------------
  // Cambio 3D <-> 2D (el plano 2D siempre muestra una sola planta)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!s.persp) return;
    const is2D = viewMode === '2D';
    s.tween = null;
    s.camera = is2D ? s.ortho : s.persp;
    s.controls = is2D ? s.controls2d : s.controls3d;
    s.controls3d.enabled = !is2D;
    s.controls2d.enabled = is2D;
    if (is2D) {
      s.fitOrtho();
      if (level === 'all') setLevel(site.ground.id);
    }
  }, [viewMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // --------------------------------------------------------------------------
  // Plantas visibles
  // 3D 'all': todas · 3D planta: esa y las inferiores (sus marcas, solo las de esa)
  // 2D: solo la planta elegida
  // --------------------------------------------------------------------------
  useEffect(() => {
    s.applyLevel = () => {
      const is2D = cb.current.viewMode === '2D';
      const lv = cb.current.level;
      const st = cb.current.site;
      const sel = lv === 'all' ? null : st.levelById(lv).index;
      s.levelVisible = (idx, forMarker = false) => {
        if (sel === null) return true;
        if (is2D || forMarker) return idx === sel;
        return idx <= sel;
      };
      if (s.model) {
        s.model.traverse((c) => {
          if (c.isMesh && c.userData.level !== undefined) c.visible = s.levelVisible(c.userData.level);
        });
      }
      // Sótanos: el terreno baja por debajo de la planta elegida para no taparla
      const floorY = sel === null ? 0 : Math.min(0, st.levelById(lv).y);
      s.ground.position.y = floorY - 0.36;
      s.grid.position.y = floorY - 0.33;
    };
    s.applyLevel();
    onLevelChange && onLevelChange(level);
  }, [level, viewMode, site]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeLevel = (id) => {
    setLevel(id);
    onInteract && onInteract();
    // Al elegir una planta, la cámara se coloca a su altura
    if (s.persp && id !== 'all' && viewMode === '3D') {
      const y = site.levelById(id).y;
      const dy = y - s.controls3d.target.y;
      s.tween = {
        mode: '3D', start: performance.now(), dur: 500,
        fromPos: s.persp.position.clone(), toPos: s.persp.position.clone().add(new THREE.Vector3(0, dy, 0)),
        fromTarget: s.controls3d.target.clone(), toTarget: s.controls3d.target.clone().setY(y)
      };
    }
  };

  // --------------------------------------------------------------------------
  // Volúmenes de habitaciones (a la cota de su planta)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!s.roomGroup) return;
    s.roomMeshes.forEach(({ mesh, edges }) => {
      s.roomGroup.remove(mesh);
      s.roomGroup.remove(edges);
      mesh.geometry.dispose();
      edges.geometry.dispose();
    });
    s.roomMeshes.clear();
    rooms.forEach((room) => {
      const [x0, z0, x1, z1] = room.rect;
      const lv = site.levelById(room.level);
      let geom;
      if (room.poly) {
        // Polígono real de la estancia, extruido hacia arriba (forma en XY -> planta XZ)
        const shapes = room.poly.map((ring) => new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z))));
        geom = new THREE.ExtrudeGeometry(shapes, { depth: ROOM_VOLUME, bevelEnabled: false });
        geom.rotateX(-Math.PI / 2);
      } else {
        geom = new THREE.BoxGeometry(Math.abs(x1 - x0), ROOM_VOLUME, Math.abs(z1 - z0));
        geom.translate((x0 + x1) / 2, ROOM_VOLUME / 2, (z0 + z1) / 2);
      }
      const mesh = new THREE.Mesh(
        geom,
        new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0, depthWrite: false })
      );
      mesh.position.set(0, lv.y + 0.02, 0);
      mesh.userData.roomId = room.id;
      mesh.userData.level = lv.index;
      mesh.renderOrder = 2;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geom),
        new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0 })
      );
      edges.position.copy(mesh.position);
      s.roomGroup.add(mesh);
      s.roomGroup.add(edges);
      s.roomMeshes.set(room.id, { mesh, edges, level: lv.index });
    });
  }, [rooms, site]);

  useEffect(() => {
    s.roomMeshes &&
      s.roomMeshes.forEach(({ mesh, edges, level: idx }, id) => {
        let fill = 0;
        let line = 0;
        if (roomsInteractive && s.levelVisible(idx, true)) {
          if (documentedRoomIds.includes(id)) { fill = 0.04; line = 0.35; }
          if (id === hoveredRoomId) { fill = 0.12; line = 0.85; }
          if (id === selectedRoomId) { fill = 0.22; line = 1; }
        }
        mesh.material.opacity = fill;
        edges.material.opacity = line;
        mesh.visible = fill > 0;
        edges.visible = line > 0;
      });
  }, [roomsInteractive, hoveredRoomId, selectedRoomId, documentedRoomIds, rooms, level, viewMode]);

  useEffect(() => {
    if (!roomsInteractive) setHoveredRoomId(null);
  }, [roomsInteractive]);

  // --------------------------------------------------------------------------
  // Lista de marcas proyectadas (cada una sabe su planta)
  // --------------------------------------------------------------------------
  useEffect(() => {
    const list = [];
    const at = (pos) => site.levelOfY(pos.y).index;
    incidents.forEach((inc) => {
      if (!inc.worldPos) return;
      list.push({ key: `inc:${inc.id}`, pos: inc.worldPos, level: at(inc.worldPos), boost: String(inc.id) === String(selectedIncidentId) ? 3000 : 1000 });
    });
    annotations.forEach((a) => list.push({ key: `ann:${a.id}`, pos: a.pos, level: at(a.pos), boost: 500 }));
    if (tempMarker) list.push({ key: 'tmp', pos: tempMarker, level: at(tempMarker), boost: 5000 });
    markersRef.current = list;
  }, [incidents, annotations, tempMarker, selectedIncidentId, site]);

  const setMarkerEl = (key) => (el) => {
    if (el) {
      el.style.visibility = 'hidden';
      markerEls.current.set(key, el);
    } else markerEls.current.delete(key);
  };

  // --------------------------------------------------------------------------
  // Utilidades de raycast
  // --------------------------------------------------------------------------
  const ndcFromEvent = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    return {
      ndc: new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1),
      screen: { x: e.clientX - rect.left, y: e.clientY - rect.top }
    };
  };

  const roomAt = (x, z, levelId = cb.current.site.ground.id) => cb.current.site.roomAt(x, z, levelId);

  const pointerDown = useRef(null);

  const handlePointerDown = (e) => {
    pointerDown.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  const handlePointerUp = (e) => {
    const start = pointerDown.current;
    pointerDown.current = null;
    if (!start || !s.model || e.button > 0) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > CLICK_TOLERANCE) return;
    if (!cb.current.onPick) return;

    const { ndc, screen } = ndcFromEvent(e);
    s.raycaster.setFromCamera(ndc, s.camera);
    const targets = [s.ground];
    s.model.traverse((c) => c.isMesh && c.visible && c.userData.level !== undefined && targets.push(c));
    const hits = s.raycaster.intersectObjects(targets, false);
    if (!hits.length) return;
    const hit = hits[0];
    const p = hit.point;
    // Planta: la del objeto tocado; sobre el terreno, la planta baja
    const st = cb.current.site;
    const lv = hit.object === s.ground ? st.ground : st.levels[hit.object.userData.level] || st.levelOfY(p.y);
    let room = (hit.object.userData.roomId && st.roomById(hit.object.userData.roomId)) || roomAt(p.x, p.z, lv.id);
    if (!room && s.roomMeshes.size) {
      // Sobre un muro: la estancia cuyo volumen atraviesa el rayo
      const vols = [];
      s.roomMeshes.forEach(({ mesh, level: idx }) => s.levelVisible(idx, true) && vols.push(mesh));
      const vh = s.raycaster.intersectObjects(vols, false)[0];
      if (vh) room = st.roomById(vh.object.userData.roomId);
    }
    if (!room && hit.object === s.ground && s.box) {
      const b = s.box;
      if (p.x < b.min.x || p.x > b.max.x || p.z < b.min.z || p.z > b.max.z) return;
    }
    if (cb.current.onInteract) cb.current.onInteract();
    cb.current.onPick({
      // El punto se guarda a ras del suelo de su planta (aunque se pinche un muro)
      worldPos: { x: +p.x.toFixed(2), y: +(lv.y + 0.05).toFixed(2), z: +p.z.toFixed(2) },
      screenPos: screen,
      level: lv,
      room
    });
  };

  const handlePointerMove = (e) => {
    if (!cb.current.roomsInteractive || !s.roomMeshes || pointerDown.current) return;
    const { ndc, screen } = ndcFromEvent(e);
    s.raycaster.setFromCamera(ndc, s.camera);
    const meshes = [];
    s.roomMeshes.forEach(({ mesh, level: idx }) => s.levelVisible(idx, true) && meshes.push(mesh));
    // Los volúmenes ocultos también se testean: el raycast no depende de visible
    const hits = s.raycaster.intersectObjects(meshes, false);
    const id = hits.length ? hits[0].object.userData.roomId : null;
    setHoveredRoomId((prev) => (prev === id ? prev : id));
    if (tooltipRef.current) {
      tooltipRef.current.style.transform = `translate3d(${screen.x + 14}px, ${screen.y + 14}px, 0)`;
    }
  };

  // --------------------------------------------------------------------------
  // API imperativa
  // --------------------------------------------------------------------------
  const resetView = () => {
    if (!s.persp) return;
    if (s.camera === s.ortho) {
      s.tween = {
        mode: '2D', start: performance.now(), dur: 700,
        fromPos: s.ortho.position.clone(), toPos: new THREE.Vector3(0, 300, 0),
        fromZoom: s.ortho.zoom, toZoom: 1
      };
      return;
    }
    const home = s.homeView();
    const y = level === 'all' ? 0 : site.levelById(level).y;
    home.pos.y += y;
    home.target.y = y;
    s.tween = {
      mode: '3D', start: performance.now(), dur: 800,
      fromPos: s.persp.position.clone(), toPos: home.pos,
      fromTarget: s.controls3d.target.clone(), toTarget: home.target
    };
  };

  useImperativeHandle(ref, () => ({
    // offsetPx: desplaza el punto a la izquierda del centro (p. ej. si hay un panel abierto a la derecha)
    flyTo(pos, { distance = 26, zoom = 3.2, duration = 900, offsetPx = 0 } = {}) {
      if (!s.persp || !pos) return;
      // Se muestra la planta del punto (las de arriba lo taparían). Con «Todo»
      // activo solo se mantiene si el punto ya está en la planta más alta.
      const st = cb.current.site;
      const lv = st.levelOfY(pos.y || 0);
      const current = cb.current.level;
      const isTop = lv.index === st.levels.length - 1;
      const keep = current === lv.id || (cb.current.viewMode === '3D' && current === 'all' && isTop);
      if (!keep) setLevel(lv.id);
      const target = new THREE.Vector3(pos.x, pos.y || 0, pos.z);
      const w = containerRef.current ? containerRef.current.clientWidth || 1 : 1;
      if (s.camera === s.ortho) {
        const shift = (offsetPx / w) * ((s.ortho.right - s.ortho.left) / zoom);
        s.tween = {
          mode: '2D', start: performance.now(), dur: duration,
          fromPos: s.ortho.position.clone(), toPos: new THREE.Vector3(target.x + shift, 300, target.z),
          fromZoom: s.ortho.zoom, toZoom: zoom
        };
        return;
      }
      const dir = s.persp.position.clone().sub(s.controls3d.target).normalize();
      dir.y = Math.max(dir.y, 0.9);
      dir.normalize();
      const toTarget = target.clone();
      if (offsetPx) {
        const vfov = THREE.MathUtils.degToRad(s.persp.fov);
        const visibleW = 2 * distance * Math.tan(vfov / 2) * s.persp.aspect;
        const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
        toTarget.add(right.multiplyScalar((offsetPx / w) * visibleW));
      }
      s.tween = {
        mode: '3D', start: performance.now(), dur: duration,
        fromPos: s.persp.position.clone(), toPos: toTarget.clone().add(dir.multiplyScalar(distance)),
        fromTarget: s.controls3d.target.clone(), toTarget
      };
    },
    reset: resetView,
    setLevel: (id) => setLevel(id),
    roomAt
  }));

  const zoomBy = (factor) => {
    if (!s.persp) return;
    s.tween = null;
    if (s.camera === s.ortho) {
      s.ortho.zoom = THREE.MathUtils.clamp(s.ortho.zoom / factor, s.controls2d.minZoom, s.controls2d.maxZoom);
      s.ortho.updateProjectionMatrix();
    } else {
      const offset = s.persp.position.clone().sub(s.controls3d.target).multiplyScalar(factor);
      const len = THREE.MathUtils.clamp(offset.length(), s.controls3d.minDistance, s.controls3d.maxDistance);
      s.persp.position.copy(s.controls3d.target).add(offset.setLength(len));
    }
  };

  const hoveredRoom = rooms.find((r) => r.id === hoveredRoomId);
  const stop = (e) => e.stopPropagation();
  const levelOptions = [...(viewMode === '3D' ? [{ id: 'all', short: 'Todo', name: 'Todas las plantas' }] : []), ...[...site.levels].reverse()];

  return (
    <div
      ref={containerRef}
      className="vw"
      style={{ cursor: roomsInteractive && hoveredRoomId ? 'pointer' : onPick ? pickCursor : 'grab', touchAction: 'none' }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => roomsInteractive && setHoveredRoomId(null)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} className="vw-canvas" />

      <div className="vw-markers">
        {incidents.map((inc) =>
          inc.worldPos ? (
            <div key={`inc:${inc.id}`} ref={setMarkerEl(`inc:${inc.id}`)} className="vw-marker">
              <button
                type="button"
                className={`vw-pin ${String(inc.id) === String(selectedIncidentId) ? 'is-selected' : ''} ${pinMuted(inc) ? 'is-muted' : ''}`}
                style={{ '--pin': pinColor(inc) }}
                onPointerDown={stop}
                onPointerUp={stop}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectIncident && onSelectIncident(inc);
                }}
                title={inc.title}
              >
                <span className="vw-pin-head">{pinLabel(inc)}</span>
                <span className="vw-pin-stem" />
                <span className="vw-pin-foot" />
              </button>
            </div>
          ) : null
        )}

        {annotations.map((a) => (
          <div key={`ann:${a.id}`} ref={setMarkerEl(`ann:${a.id}`)} className="vw-marker">
            <button
              type="button"
              className="vw-anno"
              onPointerDown={stop}
              onPointerUp={stop}
              onClick={(e) => {
                e.stopPropagation();
                onSelectAnnotation && onSelectAnnotation(a);
              }}
              title={a.label}
            >
              <span className="vw-anno-glyph">{a.glyph}</span>
            </button>
          </div>
        ))}

        {tempMarker && (
          <div ref={setMarkerEl('tmp')} className="vw-marker">
            <span className="vw-target">
              <span className="vw-target-ring" />
              <span className="vw-target-dot" />
            </span>
          </div>
        )}
      </div>

      {roomsInteractive && hoveredRoom && (
        <div ref={tooltipRef} className="vw-tooltip">
          <span className="mono">{hoveredRoom.level} · {hoveredRoom.code}</span>
          <strong>{hoveredRoom.name}</strong>
        </div>
      )}

      {showControls && !loading && !failed && (
        <div className="vw-tools" onPointerDown={stop} onPointerUp={stop}>
          <div className="seg seg-vertical seg-levels" role="group" aria-label="Planta">
            {levelOptions.map((l) => (
              <button
                key={l.id}
                type="button"
                className={level === l.id ? 'is-active' : ''}
                aria-pressed={level === l.id}
                title={l.name}
                onClick={() => changeLevel(l.id)}
              >
                {l.short}
              </button>
            ))}
          </div>
          {allow2D && (
            <div className="seg seg-vertical" role="group" aria-label="Modo de vista">
              <button type="button" className={viewMode === '3D' ? 'is-active' : ''} onClick={() => onViewModeChange && onViewModeChange('3D')}>3D</button>
              <button type="button" className={viewMode === '2D' ? 'is-active' : ''} onClick={() => onViewModeChange && onViewModeChange('2D')}>2D</button>
            </div>
          )}
          <div className="tool-stack">
            <button type="button" className="tool-btn" title="Acercar" aria-label="Acercar" onClick={() => zoomBy(0.8)}><Plus size={16} strokeWidth={1.75} /></button>
            <button type="button" className="tool-btn" title="Alejar" aria-label="Alejar" onClick={() => zoomBy(1.25)}><Minus size={16} strokeWidth={1.75} /></button>
            <button type="button" className="tool-btn" title="Encuadrar edificio" aria-label="Encuadrar edificio" onClick={resetView}><Scan size={16} strokeWidth={1.75} /></button>
          </div>
        </div>
      )}

      {viewMode === '2D' && !loading && (
        <div className="vw-north" aria-hidden="true">
          <span>N</span>
          <svg width="10" height="14" viewBox="0 0 10 14"><path d="M5 0 L10 14 L5 10 L0 14 Z" fill="currentColor" /></svg>
        </div>
      )}

      {loading && (
        <div className="vw-loading">
          <Spinner size={40} />
        </div>
      )}
      {failed && <div className="vw-loading"><span className="mono">No se pudo cargar el modelo 3D</span></div>}
    </div>
  );
});
