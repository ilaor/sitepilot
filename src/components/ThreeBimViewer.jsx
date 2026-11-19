import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export const ThreeBimViewer = ({
  incidents = [],
  selectedIncidentId = null,
  onSelectIncident = null,
  onCanvasClick = null,
  activeFloor = 'P2'
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadPercent, setLoadPercent] = useState(0);
  const [pinPositions, setPinPositions] = useState({});

  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const modelRef = useRef(null);
  const floorHighlightRef = useRef(null);
  const animFrameRef = useRef(null);

  // Posiciones por defecto en 3D para cada incidencia
  const defaultWorldPositions = {
    '1': { x: 5, y: 15, z: -5 },     // Cubierta
    '2': { x: 14, y: 7.8, z: 8 },    // P2 Escalera
    '3': { x: 18, y: -2, z: 10 },    // S-1 CPD
    '4': { x: 22, y: 4.2, z: -4 },   // P1 Fachada norte
    '5': { x: -12, y: 1.0, z: 6 },   // PB Vestíbulo
    '6': { x: -6, y: 1.0, z: -8 },   // PB Mostrador
    '7': { x: -4, y: 15, z: -8 },    // Cubierta peto
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 600;

    // 1. Escena
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    sceneRef.current = scene;

    // 2. Cámara
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 1500);
    camera.position.set(70, 48, 80);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    rendererRef.current = renderer;

    // 4. Controles orbitales
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = true;
    controls.target.set(0, 7.5, 0);
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 15;
    controls.maxDistance = 350;
    controlsRef.current = controls;

    // 5. Iluminación arquitectónica
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.65);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    const sun1 = new THREE.DirectionalLight(0xffffff, 0.85);
    sun1.position.set(60, 80, 50);
    scene.add(sun1);

    const sun2 = new THREE.DirectionalLight(0xdbeafe, 0.45);
    sun2.position.set(-60, 40, -50);
    scene.add(sun2);

    // 6. Cuadrícula sutil de rasante
    const gridHelper = new THREE.GridHelper(160, 40, 0x94a3b8, 0xe2e8f0);
    gridHelper.position.y = -0.05;
    scene.add(gridHelper);

    // 7. Losa semitransparente que resalta la planta activa (Planta 2)
    const slabGeom = new THREE.BoxGeometry(50, 3.6, 25);
    const slabMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.12,
      depthWrite: false
    });
    const slabMesh = new THREE.Mesh(slabGeom, slabMat);
    slabMesh.position.set(0, 7.8, 0);

    const edges = new THREE.EdgesGeometry(slabGeom);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.45 });
    slabMesh.add(new THREE.LineSegments(edges, lineMat));
    scene.add(slabMesh);
    floorHighlightRef.current = slabMesh;

    // 8. Carga del modelo GLB con DRACO
    const gltfLoader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      '/model_draco.glb',
      (gltf) => {
        const model = gltf.scene;
        modelRef.current = model;

        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        model.position.x -= center.x;
        model.position.y -= box.min.y;
        model.position.z -= center.z;

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.name.toLowerCase().includes('plane')) {
              child.visible = false;
            } else if (child.material) {
              child.material.roughness = 0.45;
              child.material.metalness = 0.05;
            }
          }
        });

        scene.add(model);

        // Ajustar encuadre
        const maxDim = Math.max(size.x, size.z);
        camera.position.set(maxDim * 0.8, maxDim * 0.65, maxDim * 0.9);
        controls.target.set(0, size.y * 0.35, 0);
        controls.update();

        // Ajustar losa de planta
        slabMesh.scale.set(size.x / 50, 1, size.z / 25);
        slabMesh.position.y = size.y * 0.52;

        setIsLoading(false);
      },
      (xhr) => {
        if (xhr.lengthComputable) {
          setLoadPercent(Math.round((xhr.loaded / xhr.total) * 100));
        }
      },
      (err) => {
        console.warn('Fallback arquitectónico procedural:', err);
        // Modelo procedural de respaldo fiel
        const buildingGroup = new THREE.Group();
        const baseGeom = new THREE.BoxGeometry(45, 14, 22);
        const baseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
        const buildingMesh = new THREE.Mesh(baseGeom, baseMat);
        buildingMesh.position.y = 7;
        buildingGroup.add(buildingMesh);

        // Muros cortina
        const glassGeom = new THREE.BoxGeometry(45.2, 11, 20);
        const glassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.35, roughness: 0.1 });
        const glassMesh = new THREE.Mesh(glassGeom, glassMat);
        glassMesh.position.y = 7;
        buildingGroup.add(glassMesh);

        scene.add(buildingGroup);
        modelRef.current = buildingGroup;
        setIsLoading(false);
      }
    );

    // 9. Resize handler
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 10. Bucle de renderizado y proyección de pines
    const tempVec = new THREE.Vector3();
    const renderLoop = () => {
      animFrameRef.current = requestAnimationFrame(renderLoop);
      controls.update();
      renderer.render(scene, camera);

      // Calcular posiciones de pines proyectados en la pantalla 2D
      const w = container.clientWidth;
      const h = container.clientHeight;
      const positions = {};

      incidents.forEach((inc) => {
        const pos = inc.worldPos || defaultWorldPositions[inc.id] || { x: 0, y: 7.8, z: 0 };
        tempVec.set(pos.x, pos.y, pos.z);
        tempVec.project(camera);

        if (tempVec.z <= 1) {
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-(tempVec.y * 0.5) + 0.5) * h;
          positions[inc.id] = { x: Math.round(x), y: Math.round(y), visible: true };
        } else {
          positions[inc.id] = { visible: false };
        }
      });

      setPinPositions(positions);
    };

    renderLoop();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  // Raycasting al hacer clic en el modelo
  const handlePointerDown = (e) => {
    // Solo clic primario
    if (e.button !== 0) return;

    const container = containerRef.current;
    const camera = cameraRef.current;
    const model = modelRef.current;
    if (!container || !camera || !model) return;

    const rect = container.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
    const mouseY = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), camera);

    const intersects = raycaster.intersectObjects(model.children, true);
    if (intersects.length > 0) {
      const hit = intersects[0].point;
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      if (onCanvasClick) {
        onCanvasClick({
          worldPos: { x: parseFloat(hit.x.toFixed(2)), y: parseFloat(hit.y.toFixed(2)), z: parseFloat(hit.z.toFixed(2)) },
          screenPos: { x: Math.round(clickX), y: Math.round(clickY) }
        });
      }
    }
  };

  // Controles de cámara
  const handleZoom = (delta) => {
    const camera = cameraRef.current;
    if (!camera) return;
    camera.position.multiplyScalar(delta);
  };

  const handleResetCamera = () => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    camera.position.set(70, 48, 80);
    controls.target.set(0, 7.5, 0);
    controls.update();
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#f8fafc',
        touchAction: 'none'
      }}
      onPointerDown={handlePointerDown}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

      {/* Pantalla de carga con logo_carga */}
      {isLoading && (
        <div className="model-loading-overlay">
          <img src="/logo_carga.png" alt="Cargando modelo..." className="logo-cargando overlay-spinner-logo" />
          <span className="loader-text">
            Cargando modelo BIM federado... {loadPercent > 0 ? `${loadPercent}%` : ''}
          </span>
        </div>
      )}

      {/* Herramientas flotantes de cámara */}
      <div className="floating-viewport-tools" style={{ top: '16px', left: '16px' }}>
        <button
          className="viewport-tool-btn"
          title="Acercar zoom"
          onClick={(e) => { e.stopPropagation(); handleZoom(0.85); }}
        >
          <span>+</span>
        </button>
        <button
          className="viewport-tool-btn"
          title="Alejar zoom"
          onClick={(e) => { e.stopPropagation(); handleZoom(1.15); }}
        >
          <span>−</span>
        </button>
        <button
          className="viewport-tool-btn"
          title="Reiniciar orientación"
          onClick={(e) => { e.stopPropagation(); handleResetCamera(); }}
        >
          <span>↻</span>
        </button>
      </div>

      {/* Gizmo y Escala (Inferior derecha) */}
      <div className="viewport-bottom-right-widgets" style={{ pointerEvents: 'none' }}>
        <div className="scale-bar-badge">
          <div className="scale-bar-graphic">
            <span className="scale-tick-left"></span>
            <span className="scale-line-bar"></span>
            <span className="scale-tick-right"></span>
          </div>
          <span className="scale-text">5 m</span>
          <span className="scale-ratio">Escala 1:200</span>
          <span className="scale-north">N ↑</span>
        </div>
      </div>

      {/* Hotspots proyectados sobre el modelo 3D */}
      <div className="hotspots-layer" style={{ pointerEvents: 'none' }}>
        {incidents.map((inc) => {
          const pos = pinPositions[inc.id];
          if (!pos || !pos.visible) return null;

          const isSelected = String(selectedIncidentId) === String(inc.id);

          return (
            <button
              key={inc.id}
              className={`hotspot-bubble ${isSelected ? 'active' : ''}`}
              style={{
                position: 'absolute',
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'auto'
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (onSelectIncident) onSelectIncident(inc, pos);
              }}
            >
              <span className="hotspot-number">{inc.num}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

