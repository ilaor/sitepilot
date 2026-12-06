import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Plus, Minus, Scan, RotateCcw, RotateCw } from 'lucide-react';
import { loadModel } from '../lib/modelCache';
import { Spinner } from './Logo';

const ROOM_HEIGHT = 4.6;
const BLUE = 0x2563eb;
const CLICK_TOLERANCE = 6; // px: por encima se considera arrastre (órbita), no clic

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Visor 3D/2D del gemelo digital.
 * - Las marcas (incidencias, anotaciones técnicas, punto temporal) son nodos DOM
 *   cuya posición se recalcula en cada frame directamente sobre el elemento
 *   (sin re-render de React), por eso quedan ancladas al punto 3D sin desfase.
 * - Las habitaciones son volúmenes invisibles que se iluminan con hover/selección.
 * - El modo 2D usa una cámara ortográfica cenital sobre el mismo modelo.
 */
export const ThreeBimViewer = forwardRef(function ThreeBimViewer(
  {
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
    showControls = true
  },
  ref
) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const compassRef = useRef(null);
  const padDrag = useRef(null);
  const markerEls = useRef(new Map());
  const markersRef = useRef([]);
  const s = useRef({}).current; // estado imperativo de three.js

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [hoveredRoomId, setHoveredRoomId] = useState(null);

  // Callbacks siempre frescos para los listeners creados una sola vez
  const cb = useRef({});
  cb.current = { onInteract, onPick, roomsInteractive, rooms, viewMode };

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

    // Navegación: arrastrar = desplazarse sobre el plano del suelo (como un mapa).
    // Girar la cámara: botón derecho, dos dedos en móvil o la rueda de órbita.
    const controls3d = new OrbitControls(persp, canvas);
    controls3d.enableDamping = true;
    controls3d.dampingFactor = 0.08;
    controls3d.screenSpacePanning = false;
    controls3d.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
    controls3d.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
    controls3d.panSpeed = 1.1;
    controls3d.maxPolarAngle = Math.PI / 2 - 0.05;
    controls3d.minDistance = 8;
    controls3d.maxDistance = 420;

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

    // Suelo (blanco, recibe clics) + retícula de plano
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(1200, 1200),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.name = 'floor';
    scene.add(floor);

    const grid = new THREE.GridHelper(600, 120, 0x9db6f2, 0xdfe8fc);
    grid.position.y = 0.02;
    scene.add(grid);

    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    Object.assign(s, {
      scene, persp, ortho, renderer, controls3d, controls2d, floor, roomGroup,
      camera: persp, controls: controls3d, model: null, box: null, tween: null,
      roomMeshes: new Map(), raycaster: new THREE.Raycaster(), tmp: new THREE.Vector3()
    });
    if (import.meta.env.DEV) window.__sp = s;

    const fitOrtho = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      const aspect = w / h;
      const size = s.box ? s.box.getSize(new THREE.Vector3()) : new THREE.Vector3(150, 5, 60);
      let halfW = (size.x / 2) * 1.12;
      let halfH = (size.z / 2) * 1.12;
      if (halfW / halfH > aspect) halfH = halfW / aspect;
      else halfW = halfH * aspect;
      ortho.left = -halfW; ortho.right = halfW; ortho.top = halfH; ortho.bottom = -halfH;
      ortho.updateProjectionMatrix();
    };

    s.homeView = () => {
      const size = s.box ? s.box.getSize(new THREE.Vector3()) : new THREE.Vector3(150, 5, 60);
      const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
      const vfov = THREE.MathUtils.degToRad(persp.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
      if (aspect < 0.9) {
        // Pantalla vertical (móvil): mirar a lo largo del eje largo del edificio
        const dist = Math.max((size.z / 2) / Math.tan(hfov / 2), (size.x * 0.42) / Math.tan(vfov / 2)) * 1.3;
        const dir = new THREE.Vector3(0.82, 0.95, 0.32).normalize();
        return { pos: dir.multiplyScalar(dist), target: new THREE.Vector3(0, 0, 0) };
      }
      const radius = Math.max(size.x, size.z) / 2;
      const dist = Math.max(radius / Math.tan(hfov / 2), (size.z * 0.9) / Math.tan(vfov / 2)) * 0.8;
      const dir = new THREE.Vector3(0.38, 0.72, 0.58).normalize();
      return { pos: dir.multiplyScalar(dist), target: new THREE.Vector3(0, 0, 0) };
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

    loadModel()
      .then(({ scene: shared, box }) => {
        if (disposed) return;
        const model = shared.clone();
        scene.add(model);
        s.model = model;
        s.box = box.clone();
        s.applyHome();
        setLoading(false);
      })
      .catch((err) => {
        console.warn('No se pudo cargar el modelo', err);
        if (!disposed) {
          setFailed(true);
          setLoading(false);
        }
      });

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
      if (compassRef.current && s.camera === persp) {
        const az = controls3d.getAzimuthalAngle();
        compassRef.current.style.transform = `rotate(${(az * 180) / Math.PI}deg)`;
      }
      renderer.render(scene, s.camera);

      const w = container.clientWidth;
      const h = container.clientHeight;
      const cam = s.camera;
      for (const m of markersRef.current) {
        const el = markerEls.current.get(m.key);
        if (!el) continue;
        v.set(m.pos.x, m.pos.y, m.pos.z).project(cam);
        if (v.z > 1 || v.z < -1) {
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
  // Cambio 3D <-> 2D
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!s.persp) return;
    const is2D = viewMode === '2D';
    s.tween = null;
    s.camera = is2D ? s.ortho : s.persp;
    s.controls = is2D ? s.controls2d : s.controls3d;
    s.controls3d.enabled = !is2D;
    s.controls2d.enabled = is2D;
    if (is2D) s.fitOrtho();
  }, [viewMode]);

  // --------------------------------------------------------------------------
  // Volúmenes de habitaciones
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
      const w = Math.abs(x1 - x0);
      const d = Math.abs(z1 - z0);
      const geom = new THREE.BoxGeometry(w, ROOM_HEIGHT, d);
      const mesh = new THREE.Mesh(
        geom,
        new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0, depthWrite: false })
      );
      mesh.position.set((x0 + x1) / 2, ROOM_HEIGHT / 2, (z0 + z1) / 2);
      mesh.userData.roomId = room.id;
      mesh.renderOrder = 2;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geom),
        new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0 })
      );
      edges.position.copy(mesh.position);
      s.roomGroup.add(mesh);
      s.roomGroup.add(edges);
      s.roomMeshes.set(room.id, { mesh, edges });
    });
  }, [rooms]);

  useEffect(() => {
    s.roomMeshes &&
      s.roomMeshes.forEach(({ mesh, edges }, id) => {
        let fill = 0;
        let line = 0;
        if (roomsInteractive) {
          if (documentedRoomIds.includes(id)) { fill = 0.04; line = 0.35; }
          if (id === hoveredRoomId) { fill = 0.12; line = 0.85; }
          if (id === selectedRoomId) { fill = 0.22; line = 1; }
        }
        mesh.material.opacity = fill;
        edges.material.opacity = line;
        mesh.visible = fill > 0;
        edges.visible = line > 0;
      });
  }, [roomsInteractive, hoveredRoomId, selectedRoomId, documentedRoomIds, rooms]);

  useEffect(() => {
    if (!roomsInteractive) setHoveredRoomId(null);
  }, [roomsInteractive]);

  // --------------------------------------------------------------------------
  // Lista de marcas proyectadas
  // --------------------------------------------------------------------------
  useEffect(() => {
    const list = [];
    incidents.forEach((inc) => {
      if (!inc.worldPos) return;
      list.push({ key: `inc:${inc.id}`, pos: inc.worldPos, boost: String(inc.id) === String(selectedIncidentId) ? 3000 : 1000 });
    });
    annotations.forEach((a) => list.push({ key: `ann:${a.id}`, pos: a.pos, boost: 500 }));
    if (tempMarker) list.push({ key: 'tmp', pos: tempMarker, boost: 5000 });
    markersRef.current = list;
  }, [incidents, annotations, tempMarker, selectedIncidentId]);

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

  const roomAt = (x, z) =>
    cb.current.rooms.find((r) => {
      const [x0, z0, x1, z1] = r.rect;
      return x >= Math.min(x0, x1) && x <= Math.max(x0, x1) && z >= Math.min(z0, z1) && z <= Math.max(z0, z1);
    }) || null;

  const pointerDown = useRef(null);

  const handlePointerDown = (e) => {
    pointerDown.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  const handlePointerUp = (e) => {
    const start = pointerDown.current;
    pointerDown.current = null;
    if (!start || !s.model) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > CLICK_TOLERANCE) return;
    if (!cb.current.onPick) return;

    const { ndc, screen } = ndcFromEvent(e);
    s.raycaster.setFromCamera(ndc, s.camera);
    const targets = [s.floor];
    s.model.traverse((c) => c.isMesh && c.visible && !c.userData.ignorePick && targets.push(c));
    const hits = s.raycaster.intersectObjects(targets, false);
    if (!hits.length) return;
    const p = hits[0].point;
    const room = roomAt(p.x, p.z);
    // Fuera de cualquier estancia y sobre el suelo exterior: ignorar
    if (!room && hits[0].object === s.floor && s.box) {
      const b = s.box;
      if (p.x < b.min.x || p.x > b.max.x || p.z < b.min.z || p.z > b.max.z) return;
    }
    if (cb.current.onInteract) cb.current.onInteract();
    cb.current.onPick({
      worldPos: { x: +p.x.toFixed(2), y: +Math.max(p.y, 0.05).toFixed(2), z: +p.z.toFixed(2) },
      screenPos: screen,
      room
    });
  };

  const handlePointerMove = (e) => {
    if (!cb.current.roomsInteractive || !s.roomMeshes || pointerDown.current) return;
    const { ndc, screen } = ndcFromEvent(e);
    s.raycaster.setFromCamera(ndc, s.camera);
    const meshes = [];
    s.roomMeshes.forEach(({ mesh }) => meshes.push(mesh));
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
    roomAt
  }));

  // Giro de cámara alrededor del punto de mira (rueda de órbita)
  const orbitBy = (dAzimuth, dPolar) => {
    if (!s.persp || s.camera !== s.persp) return;
    s.tween = null;
    const target = s.controls3d.target;
    const offset = s.persp.position.clone().sub(target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    sph.theta -= dAzimuth;
    sph.phi = THREE.MathUtils.clamp(sph.phi - dPolar, 0.08, s.controls3d.maxPolarAngle);
    offset.setFromSpherical(sph);
    s.persp.position.copy(target).add(offset);
    s.persp.lookAt(target);
  };

  const padDown = (e) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    padDrag.current = { x: e.clientX, y: e.clientY };
    onInteract && onInteract();
  };
  const padMove = (e) => {
    if (!padDrag.current) return;
    const dx = e.clientX - padDrag.current.x;
    const dy = e.clientY - padDrag.current.y;
    padDrag.current = { x: e.clientX, y: e.clientY };
    orbitBy(dx * 0.014, dy * 0.012);
  };
  const padUp = (e) => {
    e.stopPropagation();
    padDrag.current = null;
  };
  const stepRotate = (deg) => {
    if (!s.persp || s.camera !== s.persp) return;
    const target = s.controls3d.target.clone();
    const offset = s.persp.position.clone().sub(target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(deg));
    s.tween = {
      mode: '3D', start: performance.now(), dur: 450,
      fromPos: s.persp.position.clone(), toPos: target.clone().add(offset),
      fromTarget: target.clone(), toTarget: target
    };
  };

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

  return (
    <div
      ref={containerRef}
      className="vw"
      style={{ cursor: roomsInteractive && hoveredRoomId ? 'pointer' : onPick ? pickCursor : 'grab', touchAction: 'none' }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => roomsInteractive && setHoveredRoomId(null)}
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
          <span className="mono">{hoveredRoom.code}</span>
          <strong>{hoveredRoom.name}</strong>
        </div>
      )}

      {showControls && !loading && (
        <div className="vw-tools" onPointerDown={stop} onPointerUp={stop}>
          {allow2D && (
            <div className="seg seg-vertical" role="group" aria-label="Modo de vista">
              <button type="button" className={viewMode === '3D' ? 'is-active' : ''} onClick={() => onViewModeChange && onViewModeChange('3D')}>3D</button>
              <button type="button" className={viewMode === '2D' ? 'is-active' : ''} onClick={() => onViewModeChange && onViewModeChange('2D')}>2D</button>
            </div>
          )}
          {viewMode === '3D' && (
            <div className="orbit" title="Arrastra aquí para girar la cámara">
              <div
                className="orbit-pad"
                role="slider"
                aria-label="Girar la cámara: arrastra en horizontal para rodear el edificio y en vertical para inclinar"
                onPointerDown={padDown}
                onPointerMove={padMove}
                onPointerUp={padUp}
                onPointerCancel={padUp}
              >
                <span className="orbit-ring" />
                <span ref={compassRef} className="orbit-needle"><i>N</i></span>
              </div>
              <button type="button" className="orbit-step" aria-label="Girar a la izquierda" onClick={() => stepRotate(-45)}><RotateCcw size={14} strokeWidth={1.75} /></button>
              <button type="button" className="orbit-step" aria-label="Girar a la derecha" onClick={() => stepRotate(45)}><RotateCw size={14} strokeWidth={1.75} /></button>
            </div>
          )}
          <div className="tool-stack">
            <button type="button" className="tool-btn" title="Acercar" onClick={() => zoomBy(0.8)}><Plus size={16} strokeWidth={1.75} /></button>
            <button type="button" className="tool-btn" title="Alejar" onClick={() => zoomBy(1.25)}><Minus size={16} strokeWidth={1.75} /></button>
            <button type="button" className="tool-btn" title="Encuadrar edificio" onClick={resetView}><Scan size={16} strokeWidth={1.75} /></button>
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
