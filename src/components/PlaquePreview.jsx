// Vista previa 3D de la placa QR: piezas con su color, orbitable.
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const PlaquePreview = ({ plaque }) => {
  const hostRef = useRef(null);
  const stateRef = useRef(null);

  // Escena (una vez)
  useEffect(() => {
    const host = hostRef.current;
    const w = host.clientWidth || 400;
    const h = host.clientHeight || 320;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc4d4f7, 1.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(-60, 120, 160);
    scene.add(sun);

    const camera = new THREE.PerspectiveCamera(30, w / h, 1, 3000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.minDistance = 60;
    controls.maxDistance = 900;

    const group = new THREE.Group();
    scene.add(group);

    let raf = 0;
    const tick = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    const ro = new ResizeObserver(() => {
      const cw = host.clientWidth || 1;
      const ch = host.clientHeight || 1;
      renderer.setSize(cw, ch);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
    });
    ro.observe(host);

    stateRef.current = { scene, camera, controls, group, renderer };
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      group.traverse((o) => o.material && o.material.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  // Piezas
  useEffect(() => {
    const s = stateRef.current;
    if (!s || !plaque) return;
    const prev = s.group.children.slice();
    prev.forEach((o) => {
      s.group.remove(o);
      o.material.dispose();
      if (o.isLineSegments) o.geometry.dispose();
    });

    plaque.parts.forEach((p) => {
      const mat = new THREE.MeshLambertMaterial({ color: p.hex, flatShading: true });
      s.group.add(new THREE.Mesh(p.geometry, mat));
      if (p.id === 'base') {
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(p.geometry, 30),
          new THREE.LineBasicMaterial({ color: 0x0f172a })
        );
        s.group.add(edges);
      }
    });

    // Centrar y encuadrar (placa de frente, un poco girada)
    s.group.position.set(-plaque.width / 2, -plaque.height / 2, 0);
    const first = !s.framed;
    if (first) {
      const dist = Math.max(plaque.width, plaque.height) * 2.15;
      s.camera.position.set(dist * 0.38, dist * 0.22, dist * 0.9);
      s.controls.target.set(0, 0, 0);
      s.controls.update();
      s.framed = true;
    }
  }, [plaque]);

  return <div ref={hostRef} className="plaque-view" aria-label="Vista previa 3D de la placa" />;
};

export default PlaquePreview;
