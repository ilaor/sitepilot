/**
 * SitePilot 3D Engine & Interactive BIM Workbench
 * Simulación 100% fiel al mockup técnico de Biblioteca General (UA)
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. BASE DE DATOS TÉCNICA DE INCIDENCIAS IFC (BIBLIOTECA GENERAL)
  // ==========================================================================
  const incidentsData = {
    '1': {
      id: 1,
      code: '#001',
      title: 'Filtración en junta de dilatación de cubierta',
      severity: 'critica',
      severityLabel: 'Crítica',
      bars: 4,
      location: 'Cubierta · Zona técnica',
      ifcClass: 'IfcCovering',
      element: 'Junta de dilatación JD-CUB-03',
      globalId: '3p2Km$a91Bv4N1lw4HIKLP',
      modelMaterial: 'Membrana EPDM + babero aluminio',
      level: 'CUB +15,00',
      lastInspection: '05/10/2026',
      status: 'Abierta',
      worldPos: { x: 5, y: 15, z: -5 }
    },
    '2': {
      id: 2,
      code: '#002',
      title: 'Puerta cortafuegos EI2 60 sin cierre automático',
      severity: 'alta',
      severityLabel: 'Alta',
      bars: 3,
      location: 'P2 · Escalera protegida E2',
      ifcClass: 'IfcDoor',
      element: 'Puerta EI2 60-C5 - P2-E2-01',
      globalId: '202Fr$t4X7Zf8N0ew3FLOH',
      modelMaterial: 'Andreu RF-60, acero galvanizado',
      level: 'P2 +7,80',
      lastInspection: '12/09/2026',
      status: 'Abierta',
      worldPos: { x: 18, y: 7.8, z: 10 }
    },
    '3': {
      id: 3,
      code: '#003',
      title: 'Sobrecalentamiento en sala CPD (29,4 °C)',
      severity: 'alta',
      severityLabel: 'Alta',
      bars: 3,
      location: 'S-1 · CPD',
      ifcClass: 'IfcSpace',
      element: 'Recinto CPD Servidores S1-04',
      globalId: '189Ax#k37Vp0M8qw9JPRTV',
      modelMaterial: 'Climatización precisión CRAC-02',
      level: 'S-1 -3,60',
      lastInspection: '11/10/2026',
      status: 'En curso',
      worldPos: { x: 21, y: 7.8, z: 12 }
    },
    '4': {
      id: 4,
      code: '#004',
      title: 'Condensación en carpintería de fachada norte',
      severity: 'media',
      severityLabel: 'Media',
      bars: 2,
      location: 'P1 · Sala de lectura 1B',
      ifcClass: 'IfcWindow',
      element: 'Muro cortina MC-P1-FN04',
      globalId: '044Bq&r89Cz2L7xt5UVXYZ',
      modelMaterial: 'Schüco FWS 50, doble vidrio acústico',
      level: 'P1 +4,20',
      lastInspection: '28/08/2026',
      status: 'Abierta',
      worldPos: { x: 25, y: 4.2, z: -4 }
    },
    '5': {
      id: 5,
      code: '#005',
      title: 'Luminaria de emergencia sin autonomía',
      severity: 'media',
      severityLabel: 'Media',
      bars: 2,
      location: 'PB · Vestíbulo',
      ifcClass: 'IfcLightFixture',
      element: 'Luminaria autónoma LE-PB-08',
      globalId: '112Kp*w55Tt3K6yn8MNPQR',
      modelMaterial: 'Legrand URA21 LED 350lm',
      level: 'PB ±0,00',
      lastInspection: '04/09/2026',
      status: 'Pendiente',
      worldPos: { x: -14, y: 0.5, z: 8 }
    },
    '6': {
      id: 6,
      code: '#006',
      title: 'Mostrador de préstamo a 0,92 m de altura',
      severity: 'baja',
      severityLabel: 'Baja',
      bars: 1,
      location: 'PB · Préstamo',
      ifcClass: 'IfcFurnishingElement',
      element: 'Mostrador atención PMR MP-01',
      globalId: '331Mn%j12Xx9P0za2BCDGH',
      modelMaterial: 'Madera roble + Krion termoplegado',
      level: 'PB ±0,00',
      lastInspection: '15/07/2026',
      status: 'Abierta',
      worldPos: { x: -2, y: 0.5, z: 14 }
    },
    '7': {
      id: 7,
      code: '#007',
      title: 'Fisura en albardilla perimetral de cubierta',
      severity: 'baja',
      severityLabel: 'Baja',
      bars: 1,
      location: 'Cubierta · Peto norte',
      ifcClass: 'IfcCovering',
      element: 'Albardilla piedra caliza AL-CUB-12',
      globalId: '409Zz^q44Wk7R2bc3DEFGH',
      modelMaterial: 'Piedra caliza Bateig apomazada',
      level: 'CUB +15,00',
      lastInspection: '18/09/2026',
      status: 'En revisión',
      worldPos: { x: -3, y: 15, z: -8 }
    }
  };

  let activeIncidentId = '2'; // Activa por defecto según el mockup

  // Toast Helper
  const toast = document.getElementById('toast-notification');
  let toastTimer = null;
  function showToast(message, duration = 2600) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.classList.remove('show'); }, duration);
  }

  // ==========================================================================
  // 2. MOTOR 3D THREE.JS: VISUALIZACIÓN ARQUITECTÓNICA BIM
  // ==========================================================================
  const canvasContainer = document.getElementById('viewport-canvas-container');
  const canvas3d = document.getElementById('webgl-3d-canvas');
  const loadingOverlay = document.getElementById('model-loading-overlay');
  const loaderStatusText = document.getElementById('loader-status-text');

  let scene, camera, renderer, controls;
  let buildingModel = null;
  let floorHighlightMesh = null;
  let modelSize = { x: 48, y: 15, z: 22 };
  const defaultCamPos = new THREE.Vector3(75, 48, 85);
  const defaultTarget = new THREE.Vector3(0, 7.5, 0);

  function initThree() {
    if (!canvas3d || typeof THREE === 'undefined') {
      console.warn('Three.js no está disponible en este entorno.');
      return;
    }

    const width = canvasContainer.clientWidth;
    const height = canvasContainer.clientHeight;

    // Escena con fondo neutro arquitectónico
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfcfcfd);

    // Cámara con proyección axonométrica arquitectónica
    camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 2000);
    camera.position.copy(defaultCamPos);

    // Renderer WebGL con antialiasing y mapeo tonal ACES
    renderer = new THREE.WebGLRenderer({
      canvas: canvas3d,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    // Controles orbitales con amortiguación
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.screenSpacePanning = true;
    controls.target.copy(defaultTarget);
    controls.maxPolarAngle = Math.PI / 2 - 0.01; // No sumergirse bajo la rasante
    controls.minDistance = 15;
    controls.maxDistance = 400;

    // ILUMINACIÓN ESTUDIO ARQUITECTÓNICO
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.65);
    hemiLight.position.set(0, 60, 0);
    scene.add(hemiLight);

    const sun1 = new THREE.DirectionalLight(0xffffff, 0.85);
    sun1.position.set(60, 100, 60);
    scene.add(sun1);

    const sun2 = new THREE.DirectionalLight(0xdbeafe, 0.45);
    sun2.position.set(-60, 50, -60);
    scene.add(sun2);

    // Cuadrícula sutil de suelo BIM
    const gridHelper = new THREE.GridHelper(160, 40, 0x94a3b8, 0xe2e8f0);
    gridHelper.position.y = -0.05;
    scene.add(gridHelper);

    // Crear volumen resaltado de Planta 2 (Planta activa en el mockup)
    createFloorHighlightSlab(7.8, 4.0);

    // Cargar modelo GLB federado
    loadBuildingModel();

    // Redimensionamiento responsive
    window.addEventListener('resize', onWindowResize);

    // Bucle de renderizado
    animate();
  }

  // Volumen translúcido azul que resalta la planta seleccionada en el 3D
  function createFloorHighlightSlab(yLevel = 7.8, height = 3.6, width = 50, depth = 25) {
    if (floorHighlightMesh) {
      scene.remove(floorHighlightMesh);
    }
    const geom = new THREE.BoxGeometry(width, height, depth);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.18,
      depthWrite: false
    });
    floorHighlightMesh = new THREE.Mesh(geom, mat);
    floorHighlightMesh.position.set(0, yLevel, 0);

    // Aristas de contorno del volumen seleccionado (rápido en una caja simple de 12 triángulos)
    const edges = new THREE.EdgesGeometry(geom);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.65 });
    const wireframe = new THREE.LineSegments(edges, lineMat);
    floorHighlightMesh.add(wireframe);

    scene.add(floorHighlightMesh);
  }

  function loadBuildingModel() {
    if (typeof THREE.GLTFLoader === 'undefined') {
      console.warn('GLTFLoader no disponible.');
      return;
    }

    const gltfLoader = new THREE.GLTFLoader();

    if (typeof THREE.DRACOLoader !== 'undefined') {
      const dracoLoader = new THREE.DRACOLoader();
      dracoLoader.setDecoderPath('vendor/draco/');
      gltfLoader.setDRACOLoader(dracoLoader);
    }

    const modelUrl = 'model_draco.glb';

    gltfLoader.load(
      modelUrl,
      (gltf) => {
        buildingModel = gltf.scene;

        // Centrar geometría
        const box = new THREE.Box3().setFromObject(buildingModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        modelSize = size;

        buildingModel.position.x -= center.x;
        buildingModel.position.y -= box.min.y;
        buildingModel.position.z -= center.z;

        // Estilo arquitectónico limpio
        buildingModel.traverse((child) => {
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

        scene.add(buildingModel);

        // Posicionar cámara respecto a las dimensiones reales del modelo
        const maxDim = Math.max(size.x, size.z);
        const camPos = new THREE.Vector3(maxDim * 0.75, maxDim * 0.6, maxDim * 0.85);
        const targetPos = new THREE.Vector3(0, size.y * 0.35, 0);

        camera.position.copy(camPos);
        controls.target.copy(targetPos);
        controls.update();

        // Actualizar volumen de Planta 2 ajustado al tamaño real del edificio
        createFloorHighlightSlab(size.y * 0.52, size.y * 0.22, size.x * 1.02, size.z * 1.02);

        // Ocultar overlay de carga
        if (loadingOverlay) loadingOverlay.classList.add('hidden');
        showToast('Modelo BIM BG-BIM-Federado.ifc v12 cargado con éxito');
      },
      (xhr) => {
        if (xhr.lengthComputable && loaderStatusText) {
          const percent = Math.round((xhr.loaded / xhr.total) * 100);
          loaderStatusText.textContent = `Cargando geometría BIM: ${percent}%`;
        }
      },
      (error) => {
        console.warn('Cargando fallback model.glb:', error);
        gltfLoader.load('model.glb', (gltfFallback) => {
          buildingModel = gltfFallback.scene;
          scene.add(buildingModel);
          if (loadingOverlay) loadingOverlay.classList.add('hidden');
        }, undefined, () => {
          if (loadingOverlay) loadingOverlay.classList.add('hidden');
        });
      }
    );
  }

  function onWindowResize() {
    if (!camera || !renderer || !canvasContainer) return;
    const width = canvasContainer.clientWidth;
    const height = canvasContainer.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  // ==========================================================================
  // 3. PROYECCIÓN DE PINES / HOTSPOTS 3D EN TIEMPO REAL
  // ==========================================================================
  const pinBubbles = document.querySelectorAll('.hotspot-bubble');
  const tempVec = new THREE.Vector3();

  function updatePinsProjection() {
    if (!camera || !canvasContainer || pinBubbles.length === 0) return;

    const width = canvasContainer.clientWidth;
    const height = canvasContainer.clientHeight;

    pinBubbles.forEach(bubble => {
      const id = bubble.dataset.id;
      const data = incidentsData[id];
      if (!data || !data.worldPos) return;

      tempVec.set(data.worldPos.x, data.worldPos.y, data.worldPos.z);
      tempVec.project(camera);

      // Si el punto está detrás del plano focal de la cámara
      if (tempVec.z > 1) {
        bubble.style.display = 'none';
        return;
      }

      bubble.style.display = 'flex';
      const screenX = (tempVec.x * 0.5 + 0.5) * width;
      const screenY = (-(tempVec.y * 0.5) + 0.5) * height;

      bubble.style.left = `${Math.round(screenX)}px`;
      bubble.style.top = `${Math.round(screenY)}px`;
    });
  }

  function animate() {
    requestAnimationFrame(animate);
    if (controls) controls.update();
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
      updatePinsProjection();
    }
  }

  // Iniciar Three.js
  initThree();

  // ==========================================================================
  // 4. GESTIÓN Y SINCRONIZACIÓN DE LA INCIDENCIA ACTIVA
  // ==========================================================================
  const incidentCards = document.querySelectorAll('.incident-card-item');
  const elemIfcClass = document.getElementById('elem-ifc-class');
  const elemName = document.getElementById('elem-name');
  const elemGlobalId = document.getElementById('elem-global-id');
  const elemMaterial = document.getElementById('elem-material');
  const elemLevel = document.getElementById('elem-level');
  const elemInspection = document.getElementById('elem-inspection');

  function setActiveIncident(id, smoothCamera = true) {
    const data = incidentsData[id];
    if (!data) return;

    activeIncidentId = id;

    // 1. Actualizar tarjetas en la lista
    incidentCards.forEach(card => {
      const cardId = card.dataset.id;
      const badge = card.querySelector('.incident-num-badge');
      if (cardId === id) {
        card.classList.add('active');
        if (badge) badge.classList.add('badge-active');
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        card.classList.remove('active');
        if (badge) badge.classList.remove('badge-active');
      }
    });

    // 2. Actualizar pines en el lienzo 3D
    pinBubbles.forEach(bubble => {
      const bubbleId = bubble.dataset.id;
      if (bubbleId === id) {
        bubble.classList.add('active');
      } else {
        bubble.classList.remove('active');
      }
    });

    // 3. Actualizar tabla de propiedades IFC ("Elemento seleccionado")
    if (elemIfcClass) elemIfcClass.textContent = data.ifcClass;
    if (elemName) elemName.textContent = data.element;
    if (elemGlobalId) elemGlobalId.textContent = data.globalId;
    if (elemMaterial) elemMaterial.textContent = data.modelMaterial;
    if (elemLevel) elemLevel.textContent = data.level;
    if (elemInspection) elemInspection.textContent = data.lastInspection;

    // 4. Centrar cámara en el elemento seleccionado si se requiere
    if (smoothCamera && controls && data.worldPos) {
      const targetPos = new THREE.Vector3(data.worldPos.x, data.worldPos.y, data.worldPos.z);
      // Animación suave del target
      const startTarget = controls.target.clone();
      const duration = 400;
      const startTime = performance.now();

      function tweenTarget(time) {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 0.5 - Math.cos(progress * Math.PI) / 2; // Ease in-out

        controls.target.lerpVectors(startTarget, targetPos, ease);
        controls.update();

        if (progress < 1) {
          requestAnimationFrame(tweenTarget);
        }
      }
      requestAnimationFrame(tweenTarget);
    }
  }

  // Listeners para tarjetas de la lista
  incidentCards.forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      setActiveIncident(id);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActiveIncident(card.dataset.id);
      }
    });
  });

  // Listeners para pines 3D
  pinBubbles.forEach(bubble => {
    bubble.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = bubble.dataset.id;
      setActiveIncident(id);
    });
  });

  // ==========================================================================
  // 5. INTERACTIVIDAD DEL ÁRBOL DE NIVELES Y PLANTAS (PLANTAS Y ESPACIOS)
  // ==========================================================================
  const levelRows = document.querySelectorAll('.level-row');
  const bimCurrentViewText = document.getElementById('bim-current-view-text');

  const floorElevations = {
    'CUB': { y: 15.0, height: 2.0, label: 'Cubierta' },
    'P3':  { y: 11.4, height: 3.6, label: 'Planta 3' },
    'P2':  { y: 7.8,  height: 3.6, label: 'Planta 2' },
    'P1':  { y: 4.2,  height: 3.6, label: 'Planta 1' },
    'PB':  { y: 0.0,  height: 4.2, label: 'Planta baja' },
    'S-1': { y: -3.6, height: 3.6, label: 'Sótano -1' }
  };

  levelRows.forEach(row => {
    row.addEventListener('click', () => {
      const levelCode = row.dataset.level;
      if (!levelCode) return;

      // Actualizar estilo visual en el árbol
      levelRows.forEach(r => r.classList.remove('active'));
      row.classList.add('active');

      const floorInfo = floorElevations[levelCode];
      if (floorInfo) {
        createFloorHighlightSlab(floorInfo.y, floorInfo.height);
        if (bimCurrentViewText) {
          bimCurrentViewText.textContent = `Vista axonométrica · ${floorInfo.label}`;
        }
        showToast(`Planta seleccionada: ${floorInfo.label} (${levelCode})`);
      }
    });
  });

  // ==========================================================================
  // 6. CONMUTADOR DE MODOS DE VISTA: 3D, PLANTA, SECCIÓN
  // ==========================================================================
  const btnView3d = document.getElementById('btn-view-3d');
  const btnViewPlan = document.getElementById('btn-view-plan');
  const btnViewSection = document.getElementById('btn-view-section');

  function setViewMode(mode) {
    if (!camera || !controls) return;

    [btnView3d, btnViewPlan, btnViewSection].forEach(btn => {
      if (btn) btn.classList.remove('active');
    });

    if (mode === '3d') {
      btnView3d.classList.add('active');
      camera.position.set(75, 48, 85);
      controls.target.set(0, 7.5, 0);
      controls.maxPolarAngle = Math.PI / 2 - 0.01;
      if (bimCurrentViewText) bimCurrentViewText.textContent = 'Vista axonométrica · Planta 2';
      showToast('Modo Isométrico 3D activado');
    } else if (mode === 'plan') {
      btnViewPlan.classList.add('active');
      camera.position.set(0, 110, 0.001);
      controls.target.set(0, 7.5, 0);
      controls.maxPolarAngle = Math.PI;
      if (bimCurrentViewText) bimCurrentViewText.textContent = 'Plano Cenital · Planta 2';
      showToast('Vista en Planta Cenital 2D');
    } else if (mode === 'section') {
      btnViewSection.classList.add('active');
      camera.position.set(110, 10, 0);
      controls.target.set(0, 7.5, 0);
      controls.maxPolarAngle = Math.PI;
      if (bimCurrentViewText) bimCurrentViewText.textContent = 'Sección Transversal · Fachada';
      showToast('Sección Arquitectónica Transversal');
    }
    controls.update();
  }

  if (btnView3d) btnView3d.addEventListener('click', () => setViewMode('3d'));
  if (btnViewPlan) btnViewPlan.addEventListener('click', () => setViewMode('plan'));
  if (btnViewSection) btnViewSection.addEventListener('click', () => setViewMode('section'));

  // ==========================================================================
  // 7. FILTROS DE CAPAS Y DISCIPLINAS BIM
  // ==========================================================================
  const toggleFilterInc = document.getElementById('toggle-filter-inc');
  const chipFilterInc = document.getElementById('chip-filter-inc');
  const hotspotsLayer = document.getElementById('hotspots-layer');
  const panelRightIncidents = document.getElementById('panel-right-incidents');

  if (toggleFilterInc && chipFilterInc) {
    chipFilterInc.addEventListener('click', (e) => {
      e.preventDefault();
      toggleFilterInc.checked = !toggleFilterInc.checked;
      chipFilterInc.classList.toggle('active', toggleFilterInc.checked);
      chipFilterInc.querySelector('.chip-box').textContent = toggleFilterInc.checked ? '■' : '□';

      if (hotspotsLayer) {
        hotspotsLayer.style.display = toggleFilterInc.checked ? 'block' : 'none';
      }
      showToast(toggleFilterInc.checked ? 'Capa de Incidencias visible' : 'Capa de Incidencias oculta');
    });
  }

  ['arq', 'est', 'ins'].forEach(slug => {
    const chip = document.getElementById(`chip-filter-${slug}`);
    const toggle = document.getElementById(`toggle-filter-${slug}`);
    if (chip && toggle) {
      chip.addEventListener('click', (e) => {
        e.preventDefault();
        toggle.checked = !toggle.checked;
        chip.classList.toggle('active', toggle.checked);
        chip.querySelector('.chip-box').textContent = toggle.checked ? '■' : '□';
        showToast(`Disciplina ${chip.querySelector('.chip-label').textContent}: ${toggle.checked ? 'activada' : 'desactivada'}`);
      });
    }
  });

  // ==========================================================================
  // 8. HERRAMIENTAS FLOTANTES DEL VISOR 3D (ZOOM, RESET, ENCUADRE, REGLA)
  // ==========================================================================
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnResetView = document.getElementById('btn-reset-view');
  const btnFitFrame = document.getElementById('btn-fit-frame');
  const btnRulerToggle = document.getElementById('btn-ruler-toggle');
  const dimensionCallouts = document.querySelector('.dimension-callouts-overlay');

  if (btnZoomIn) {
    btnZoomIn.addEventListener('click', () => {
      if (!camera || !controls) return;
      camera.position.sub(controls.target).multiplyScalar(0.82).add(controls.target);
      controls.update();
    });
  }

  if (btnZoomOut) {
    btnZoomOut.addEventListener('click', () => {
      if (!camera || !controls) return;
      camera.position.sub(controls.target).multiplyScalar(1.22).add(controls.target);
      controls.update();
    });
  }

  if (btnResetView) {
    btnResetView.addEventListener('click', () => {
      setViewMode('3d');
    });
  }

  if (btnFitFrame) {
    btnFitFrame.addEventListener('click', () => {
      if (!camera || !controls) return;
      camera.position.set(70, 45, 80);
      controls.target.set(0, 7.5, 0);
      controls.update();
      showToast('Encuadre ajustado');
    });
  }

  if (btnRulerToggle && dimensionCallouts) {
    btnRulerToggle.addEventListener('click', () => {
      const isVisible = dimensionCallouts.style.display !== 'none';
      dimensionCallouts.style.display = isVisible ? 'none' : 'block';
      showToast(isVisible ? 'Cotas de dimensión ocultas' : 'Cotas de dimensión visibles');
    });
  }

  // ==========================================================================
  // 9. BÚSQUEDA GLOBAL RÁPIDA (FILTRADO EN VIVO) Y ATAJO ⌘K
  // ==========================================================================
  const globalSearchInput = document.getElementById('global-search-input');

  if (globalSearchInput) {
    globalSearchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase().trim();
      let matchCount = 0;

      incidentCards.forEach(card => {
        const id = card.dataset.id;
        const data = incidentsData[id];
        const match = !term ||
          data.title.toLowerCase().includes(term) ||
          data.location.toLowerCase().includes(term) ||
          data.element.toLowerCase().includes(term) ||
          data.globalId.toLowerCase().includes(term);

        card.style.display = match ? 'flex' : 'none';
        if (match) matchCount++;
      });

      const countBadge = document.getElementById('active-incidents-count');
      if (countBadge) {
        countBadge.textContent = `${matchCount} ▲`;
      }
    });

    // Atajo de teclado ⌘K / Ctrl+K
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        globalSearchInput.focus();
        globalSearchInput.select();
      }
    });
  }

  // ==========================================================================
  // 10. MODALES (REGISTRAR INCIDENCIA Y VER DETALLES COMPLETOS)
  // ==========================================================================
  const modalRegisterIncident = document.getElementById('modal-register-incident');
  const btnRegisterIncident = document.getElementById('btn-register-incident');
  const btnCloseModalIncident = document.getElementById('btn-close-modal-incident');
  const btnCancelIncident = document.getElementById('btn-cancel-incident');
  const formRegisterIncident = document.getElementById('form-register-incident');
  const appBackdrop = document.getElementById('app-backdrop');

  function openRegisterModal() {
    if (modalRegisterIncident) {
      modalRegisterIncident.showModal();
      if (appBackdrop) appBackdrop.classList.add('active');
    }
  }

  function closeRegisterModal() {
    if (modalRegisterIncident) {
      modalRegisterIncident.close();
      if (appBackdrop) appBackdrop.classList.remove('active');
    }
  }

  if (btnRegisterIncident) btnRegisterIncident.addEventListener('click', openRegisterModal);
  if (btnCloseModalIncident) btnCloseModalIncident.addEventListener('click', closeRegisterModal);
  if (btnCancelIncident) btnCancelIncident.addEventListener('click', closeRegisterModal);

  // Envío del formulario de registro de incidencia
  if (formRegisterIncident) {
    formRegisterIncident.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('form-inc-title').value;
      const level = document.getElementById('form-inc-level').value;
      const severity = document.getElementById('form-inc-severity').value;
      const location = document.getElementById('form-inc-location').value;
      const elem = document.getElementById('form-inc-elem').value;

      const newId = String(Object.keys(incidentsData).length + 1);
      const newIncident = {
        id: Number(newId),
        code: `#00${newId}`,
        title: title,
        severity: severity,
        severityLabel: severity.charAt(0).toUpperCase() + severity.slice(1),
        bars: severity === 'critica' ? 4 : severity === 'alta' ? 3 : severity === 'media' ? 2 : 1,
        location: location,
        ifcClass: 'IfcBuildingElementProxy',
        element: elem,
        globalId: 'NEW' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        modelMaterial: 'Material especificado en proyecto',
        level: level,
        lastInspection: new Date().toLocaleDateString('es-ES'),
        status: 'Abierta',
        worldPos: { x: Math.random() * 20 - 10, y: 7.8, z: Math.random() * 10 - 5 }
      };

      incidentsData[newId] = newIncident;

      // Crear tarjeta en la lista
      const listContainer = document.getElementById('incidents-scroll-list');
      if (listContainer) {
        const cardHtml = `
          <div class="incident-card-item" data-id="${newId}" role="listitem" tabindex="0">
            <div class="card-item-left">
              <div class="incident-num-badge">${newId}</div>
            </div>
            <div class="card-item-body">
              <h3 class="incident-item-title">${newIncident.title}</h3>
              <div class="incident-item-tags">
                <span class="priority-indicator priority-${newIncident.severity}">
                  <span class="signal-bars">
                    <span class="bar filled"></span>
                    <span class="bar ${newIncident.bars >= 2 ? 'filled' : 'empty'}"></span>
                    <span class="bar ${newIncident.bars >= 3 ? 'filled' : 'empty'}"></span>
                    <span class="bar ${newIncident.bars >= 4 ? 'filled' : 'empty'}"></span>
                  </span>
                  <span class="priority-label">${newIncident.severityLabel}</span>
                </span>
                <span class="item-tag-separator">·</span>
                <span class="item-location-text">${newIncident.location}</span>
              </div>
            </div>
          </div>
        `;
        listContainer.insertAdjacentHTML('beforeend', cardHtml);

        const newCard = listContainer.querySelector(`[data-id="${newId}"]`);
        if (newCard) {
          newCard.addEventListener('click', () => setActiveIncident(newId));
        }
      }

      // Crear pin 3D
      if (hotspotsLayer) {
        const bubble = document.createElement('button');
        bubble.className = 'hotspot-bubble';
        bubble.dataset.id = newId;
        bubble.setAttribute('aria-label', `Incidencia ${newId}: ${newIncident.title}`);
        bubble.innerHTML = `<span class="hotspot-number">${newId}</span>`;
        bubble.addEventListener('click', (ev) => {
          ev.stopPropagation();
          setActiveIncident(newId);
        });
        hotspotsLayer.appendChild(bubble);
      }

      // Actualizar contadores
      const totalCount = Object.keys(incidentsData).length;
      const countBadge = document.getElementById('active-incidents-count');
      if (countBadge) countBadge.textContent = `${totalCount} ▲`;

      closeRegisterModal();
      formRegisterIncident.reset();
      setActiveIncident(newId);
      showToast(`Incidencia registrada y geoposicionada en 3D (#00${newId})`);
    });
  }

  // Modal de Detalles Completos de la Incidencia
  const modalIncidentDetails = document.getElementById('modal-incident-details');
  const btnViewIncidentDetails = document.getElementById('btn-view-incident-details');
  const btnCloseModalDetails = document.getElementById('btn-close-modal-details');
  const modalDetailBody = document.getElementById('modal-detail-body');

  function openDetailsModal() {
    const data = incidentsData[activeIncidentId];
    if (!data || !modalIncidentDetails || !modalDetailBody) return;

    modalDetailBody.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <span class="priority-indicator priority-${data.severity}" style="font-size:13px;">
          <span class="signal-bars">
            <span class="bar filled"></span>
            <span class="bar ${data.bars >= 2 ? 'filled' : 'empty'}"></span>
            <span class="bar ${data.bars >= 3 ? 'filled' : 'empty'}"></span>
            <span class="bar ${data.bars >= 4 ? 'filled' : 'empty'}"></span>
          </span>
          <span>Prioridad: ${data.severityLabel}</span>
        </span>
        <span style="font-family:var(--font-mono); font-size:12px; color:var(--color-text-muted);">${data.code}</span>
      </div>
      <h2 style="font-size:16px; font-weight:700; color:var(--color-text-main); margin-bottom:4px;">${data.title}</h2>
      <p style="font-size:12.5px; color:var(--color-text-muted); margin-bottom:14px;">${data.location}</p>

      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:12px; display:flex; flex-direction:column; gap:8px;">
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="color:#64748b;">Clase IFC:</span>
          <span style="font-weight:600; font-family:var(--font-mono);">${data.ifcClass}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="color:#64748b;">Elemento constructivo:</span>
          <span style="font-weight:600;">${data.element}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="color:#64748b;">GlobalId GUID:</span>
          <span style="font-weight:500; font-family:var(--font-mono); font-size:11px;">${data.globalId}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="color:#64748b;">Modelo y material:</span>
          <span style="font-weight:600;">${data.modelMaterial}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="color:#64748b;">Nivel / Cota:</span>
          <span style="font-weight:600; font-family:var(--font-mono);">${data.level}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="color:#64748b;">Última inspección técnica:</span>
          <span style="font-weight:600;">${data.lastInspection}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="color:#64748b;">Estado operativo:</span>
          <span style="font-weight:700; color:var(--blue-primary);">${data.status}</span>
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; margin-top:14px;">
        <button class="btn-primary-blue" id="btn-export-bcf">Exportar informe BCF / PDF</button>
      </div>
    `;

    const btnExport = modalDetailBody.querySelector('#btn-export-bcf');
    if (btnExport) {
      btnExport.addEventListener('click', () => {
        showToast('Generando paquete BCF 2.1 con captura 3D...');
        setTimeout(() => showToast('Informe BCF descargado correctamente'), 1200);
      });
    }

    modalIncidentDetails.showModal();
    if (appBackdrop) appBackdrop.classList.add('active');
  }

  function closeDetailsModal() {
    if (modalIncidentDetails) {
      modalIncidentDetails.close();
      if (appBackdrop) appBackdrop.classList.remove('active');
    }
  }

  if (btnViewIncidentDetails) btnViewIncidentDetails.addEventListener('click', openDetailsModal);
  if (btnCloseModalDetails) btnCloseModalDetails.addEventListener('click', closeDetailsModal);

  // Botones de Auditoría y Documentación
  const btnDocModal = document.getElementById('btn-doc-modal');
  const btnAuditModal = document.getElementById('btn-audit-modal');

  if (btnDocModal) {
    btnDocModal.addEventListener('click', () => {
      showToast('Abriendo repositorio documental del modelo BG-BIM-Federado.ifc');
    });
  }

  if (btnAuditModal) {
    btnAuditModal.addEventListener('click', () => {
      showToast('Cargando registros de auditoría técnica y cumplimiento normativo CTE');
    });
  }

  // Mini ventana de sincronización BIM (Animación dinámica y radar del logo_carga)
  const btnMiniRefresh = document.getElementById('btn-mini-refresh');
  const syncBadgeText = document.getElementById('sync-badge-text');
  const miniLoadingSubtext = document.getElementById('mini-loading-subtext');
  const miniPingVal = document.getElementById('mini-ping-val');
  const syncPercentCounter = document.getElementById('sync-percent-counter');
  const panelLogoCargando = document.getElementById('panel-logo-cargando');

  // Latencia fluctuante en tiempo real (sensación de conexión activa)
  const pings = [16, 18, 22, 19, 15, 24, 18];
  let pingIndex = 0;
  setInterval(() => {
    if (miniPingVal) {
      pingIndex = (pingIndex + 1) % pings.length;
      miniPingVal.textContent = `${pings[pingIndex]} ms`;
    }
  }, 3200);

  if (btnMiniRefresh) {
    btnMiniRefresh.addEventListener('click', () => {
      // Activar modo hiper-rotación cinética
      if (panelLogoCargando) panelLogoCargando.classList.add('syncing');
      if (syncBadgeText) syncBadgeText.textContent = 'Sincronizando...';
      if (miniLoadingSubtext) miniLoadingSubtext.textContent = 'Analizando geometrías y topología IFC4...';
      if (miniPingVal) miniPingVal.textContent = '44 ms';
      if (syncPercentCounter) syncPercentCounter.textContent = '84.2%';
      showToast('Sincronizando gemelo digital con servidor BIM...');

      let step = 84.2;
      const progressTimer = setInterval(() => {
        step = Math.min(100, step + 3.8);
        if (syncPercentCounter) syncPercentCounter.textContent = `${step.toFixed(1)}%`;
        if (step >= 100) clearInterval(progressTimer);
      }, 100);

      setTimeout(() => {
        if (panelLogoCargando) panelLogoCargando.classList.remove('syncing');
        if (syncBadgeText) syncBadgeText.textContent = 'En vivo';
        if (miniLoadingSubtext) miniLoadingSubtext.textContent = '48.212 entidades IFC verificadas';
        if (miniPingVal) miniPingVal.textContent = '16 ms';
        if (syncPercentCounter) syncPercentCounter.textContent = '100%';
        showToast('Gemelo digital 100% sincronizado con el modelo federado');
      }, 1400);
    });
  }

  // Menú móvil
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const sidebar = document.getElementById('sidebar');

  if (mobileMenuToggle && sidebar) {
    mobileMenuToggle.addEventListener('click', () => {
      const isOpen = sidebar.classList.contains('open');
      sidebar.classList.toggle('open', !isOpen);
      if (appBackdrop) appBackdrop.classList.toggle('active', !isOpen);
    });

    if (appBackdrop) {
      appBackdrop.addEventListener('click', () => {
        sidebar.classList.remove('open');
        closeRegisterModal();
        closeDetailsModal();
      });
    }
  }

  // Seleccionar la incidencia 2 por defecto
  setActiveIncident('2', false);
});
