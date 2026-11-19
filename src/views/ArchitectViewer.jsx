import React from 'react';
import { useApp } from '../context/AppContext';
import { BUILDING_LEVELS } from '../data/mockData';
import { Building3DCanvas } from '../components/Building3DCanvas';

export const ArchitectViewer = () => {
  const {
    activeBuilding,
    activeLevel,
    setActiveLevel,
    viewMode,
    setViewMode,
    disciplines,
    toggleDiscipline,
    incidents,
    selectedIncidentId,
    selectedIncident,
    handleSelectIncident,
    setIsNewIncidentModalOpen,
    setIsDetailsModalOpen,
    addToast
  } = useApp();

  // Incidencias del edificio activo
  const buildingIncidents = incidents.filter(
    (i) => i.buildingId === activeBuilding.id
  );

  return (
    <main className="main-content" id="main-content">
      {/* 1. CABECERA DEL EDIFICIO */}
      <section className="building-header">
        <div className="building-header-left">
          <div className="building-title-row">
            <h1 className="building-title">{activeBuilding.name}</h1>
            <span className="building-tag tag-type">{activeBuilding.use}</span>
            <span className="building-tag tag-cee">CEE {activeBuilding.cee}</span>
          </div>
          <p className="building-meta">
            {activeBuilding.campus} · {activeBuilding.totalArea} · Modelo {activeBuilding.modelVersion}
          </p>
        </div>

        <div className="building-header-actions">
          <button
            className="btn-outline-white"
            onClick={() => addToast('Expediente de documentación técnica BIM abierto.', 'info')}
          >
            <span>Documentación</span>
          </button>

          <button
            className="btn-outline-white"
            onClick={() => addToast('Histórico de auditorías de accesibilidad y CEE consultado.', 'info')}
          >
            <span>Auditorías</span>
          </button>

          <button
            className="btn-primary-blue"
            onClick={() => setIsNewIncidentModalOpen(true)}
          >
            <span>+ Registrar incidencia</span>
          </button>
        </div>
      </section>

      {/* 2. BARRA DE CONTROLES DEL WORKBENCH (VISTAS, CAPAS Y ENCABEZADOS) */}
      <section className="workbench-toolbar">
        {/* Cruces CAD decorativas */}
        <span className="cad-crosshair cross-head-left" aria-hidden="true">+</span>
        <span className="cad-crosshair cross-head-div1" aria-hidden="true">+</span>
        <span className="cad-crosshair cross-head-div2" aria-hidden="true">+ +</span>
        <span className="cad-crosshair cross-head-right" aria-hidden="true">+</span>

        <div className="workbench-toolbar-left">
          {/* Selector de modo de vista */}
          <div className="view-mode-selector" role="tablist" aria-label="Modo de visualización">
            <button
              className={`view-mode-btn ${viewMode === '3D' ? 'active' : ''}`}
              role="tab"
              aria-selected={viewMode === '3D'}
              onClick={() => setViewMode('3D')}
            >
              3D
            </button>
            <button
              className={`view-mode-btn ${viewMode === 'Planta' ? 'active' : ''}`}
              role="tab"
              aria-selected={viewMode === 'Planta'}
              onClick={() => setViewMode('Planta')}
            >
              Planta
            </button>
            <button
              className={`view-mode-btn ${viewMode === 'Sección' ? 'active' : ''}`}
              role="tab"
              aria-selected={viewMode === 'Sección'}
              onClick={() => setViewMode('Sección')}
            >
              Sección
            </button>
          </div>

          {/* Conmutadores de disciplinas BIM */}
          <div className="discipline-filters" role="group" aria-label="Filtros de capas arquitectónicas">
            <label
              className={`filter-chip ${disciplines.arq ? 'active' : ''}`}
              onClick={() => toggleDiscipline('arq')}
            >
              <span className="chip-box">{disciplines.arq ? '■' : '□'}</span>
              <span className="chip-label">Arquitectura</span>
            </label>

            <label
              className={`filter-chip ${disciplines.est ? 'active' : ''}`}
              onClick={() => toggleDiscipline('est')}
            >
              <span className="chip-box">{disciplines.est ? '■' : '□'}</span>
              <span className="chip-label">Estructura</span>
            </label>

            <label
              className={`filter-chip ${disciplines.ins ? 'active' : ''}`}
              onClick={() => toggleDiscipline('ins')}
            >
              <span className="chip-box">{disciplines.ins ? '■' : '□'}</span>
              <span className="chip-label">Instalaciones</span>
            </label>

            <label
              className={`filter-chip ${disciplines.inc ? 'active' : ''}`}
              onClick={() => toggleDiscipline('inc')}
            >
              <span className="chip-box">{disciplines.inc ? '■' : '□'}</span>
              <span className="chip-label">Incidencias</span>
            </label>
          </div>
        </div>

        <div className="workbench-toolbar-right">
          <div className="incidents-header-title">
            <h2 className="incidents-panel-heading">Incidencias en el modelo</h2>
            <span className="incidents-panel-count" id="active-incidents-count">
              {buildingIncidents.length} ▲
            </span>
          </div>
        </div>
      </section>

      {/* 3. WORKBENCH PRINCIPAL (CUADRÍCULA DE 3 COLUMNAS TÉCNICAS) */}
      <div className="workbench-grid">
        <span className="cad-crosshair cross-mid-left" aria-hidden="true">+</span>
        <span className="cad-crosshair cross-mid-right" aria-hidden="true">+</span>

        {/* COLUMNA 1 (IZQUIERDA): INFORMACIÓN TÉCNICA + PLANTAS Y ESPACIOS */}
        <div className="panel-left-info" id="panel-left-info">
          {/* Bloque 1: INFORMACIÓN */}
          <div className="info-group">
            <span className="info-group-title">INFORMACIÓN</span>
            <dl className="info-specs-list">
              <div className="info-spec-row">
                <dt className="spec-label">Código UA</dt>
                <dd className="spec-val">{activeBuilding.code}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Año</dt>
                <dd className="spec-val">{activeBuilding.year}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Superficie</dt>
                <dd className="spec-val">{activeBuilding.totalArea}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Plantas</dt>
                <dd className="spec-val">{activeBuilding.floorsText}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Uso</dt>
                <dd className="spec-val">{activeBuilding.use}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Calificación energética</dt>
                <dd className="spec-val spec-cee-highlight">{activeBuilding.cee}</dd>
              </div>
            </dl>
          </div>

          <hr className="info-divider" />

          {/* Bloque 2: PLANTAS Y ESPACIOS */}
          <div className="info-group">
            <span className="info-group-title">PLANTAS Y ESPACIOS</span>
            <div className="levels-tree" id="levels-tree" role="tree">
              {BUILDING_LEVELS.map((lvl) => {
                const isActive = activeLevel === lvl.code;

                if (isActive && lvl.subspaces) {
                  return (
                    <div className="level-card-selected" key={lvl.code} id="level-p2-card">
                      <div
                        className="level-row active"
                        role="treeitem"
                        aria-expanded="true"
                        onClick={() => setActiveLevel(lvl.code)}
                      >
                        <span className="level-code">{lvl.code}</span>
                        <span className="level-name">{lvl.name}</span>
                        <span className="level-height">{lvl.height}</span>
                      </div>

                      <div className="level-subspaces-list">
                        {lvl.subspaces.map((sub, sIdx) => (
                          <div className="subspace-row" key={sIdx}>
                            <span className="subspace-name">{sub.name}</span>
                            <span className="subspace-area">{sub.area}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={lvl.code}
                    className={`level-row ${isActive ? 'active' : ''}`}
                    role="treeitem"
                    onClick={() => setActiveLevel(lvl.code)}
                  >
                    <span className="level-code">{lvl.code}</span>
                    <span className="level-name">{lvl.name}</span>
                    <span className="level-height">{lvl.height}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <hr className="info-divider" />

          {/* Bloque 3: MINI VENTANA DE CARGA / SINCRONIZACIÓN BIM (Animación logo_carga.png) */}
          <div className="mini-loading-window" id="mini-loading-window">
            <div className="hud-scan-line" aria-hidden="true"></div>

            <div className="mini-loading-header">
              <span className="mini-loading-title">SINCRONIZACIÓN BIM</span>
              <span className="mini-loading-badge" id="sync-badge-live">
                <span className="sync-pulse-dot"></span>
                <span>En vivo</span>
              </span>
            </div>

            <div className="mini-loading-body">
              <div className="mini-logo-container">
                <div className="sonar-wave sonar-1" aria-hidden="true"></div>
                <div className="sonar-wave sonar-2" aria-hidden="true"></div>
                <div className="orbital-tech-ring" aria-hidden="true">
                  <span className="orbital-beacon-dot"></span>
                </div>
                <img
                  src="/logo_carga.png"
                  alt="Cargando sincronización BIM"
                  className="logo-cargando"
                  id="panel-logo-cargando"
                />
              </div>

              <div className="mini-loading-details">
                <div className="mini-loading-title-row">
                  <span className="mini-loading-label">Gemelo digital activo</span>
                  <span className="sync-percent-counter">99.4%</span>
                </div>
                <span className="mini-loading-subtext">{activeBuilding.modelSize} verificadas</span>
                <div className="mini-progress-bar">
                  <div className="mini-progress-fill" style={{ width: '99.4%' }}></div>
                </div>
              </div>
            </div>

            <div className="mini-loading-footer">
              <span className="mini-loading-ping">
                <span className="ping-signal-icon">⚡</span>
                <span>18 ms</span>
              </span>
              <button
                className="btn-mini-refresh"
                onClick={() => addToast('Sincronización forzada con el repositorio IFC completada.', 'success')}
              >
                <span>Sincronizar</span>
              </button>
            </div>
          </div>
        </div>

        {/* COLUMNA 2 (CENTRAL): VISOR 3D WEBGL INTERACTIVO */}
        <div className="viewport-3d-wrapper" id="viewport-canvas-container">
          {/* Badge superior izquierda */}
          <div className="bim-file-badge" id="bim-file-badge">
            <span className="bim-file-name">{activeBuilding.modelVersion}</span>
            <span className="bim-file-details">IFC4 · {activeBuilding.modelSize}</span>
            <span className="bim-file-view">
              Vista axonométrica · Planta {activeLevel}
            </span>
          </div>

          {/* Barra de herramientas flotante lateral izquierda */}
          <div className="floating-viewport-tools" aria-label="Herramientas del visor 3D">
            <button
              className="viewport-tool-btn"
              title="Acercar zoom (+)"
              onClick={() => addToast('Zoom ampliado', 'info')}
            >
              <span>+</span>
            </button>
            <button
              className="viewport-tool-btn"
              title="Alejar zoom (−)"
              onClick={() => addToast('Zoom reducido', 'info')}
            >
              <span>−</span>
            </button>
            <button
              className="viewport-tool-btn"
              title="Reiniciar orientación 3D"
              onClick={() => addToast('Orientación 3D centrada', 'info')}
            >
              <span>↻</span>
            </button>
            <button
              className="viewport-tool-btn"
              title="Ajustar edificio a pantalla"
              onClick={() => addToast('Ajustado a encuadre', 'info')}
            >
              <span>⛶</span>
            </button>
            <button
              className="viewport-tool-btn"
              title="Medir distancias y cotas"
              onClick={() => addToast('Herramienta de cota activa', 'info')}
            >
              <span>📏</span>
            </button>
          </div>

          {/* Guías de cotas de nivel en elevación */}
          <div className="elevation-datums-overlay" aria-hidden="true">
            <div className="datum-item datum-cub">
              <span className="datum-tag">CUB +15,00</span>
              <span className="datum-dash-line"></span>
            </div>
            <div className="datum-item datum-p3">
              <span className="datum-tag">P3 +11,40</span>
              <span className="datum-dash-line"></span>
            </div>
            <div className={`datum-item datum-p2 ${activeLevel === 'P2' ? 'active' : ''}`}>
              <span className="datum-tag-box">P2 +7,80</span>
              <span className="datum-dash-line"></span>
            </div>
            <div className="datum-item datum-p1">
              <span className="datum-tag">P1 +4,20</span>
              <span className="datum-dash-line"></span>
            </div>
            <div className="datum-item datum-pb">
              <span className="datum-tag">PB ±0,00</span>
              <span className="datum-dash-line"></span>
            </div>
            <div className="datum-item datum-s1">
              <span className="datum-tag">S-1 -3,60</span>
              <span className="datum-dash-line"></span>
            </div>
          </div>

          {/* Cotas de dimensión arquitectónica */}
          <div className="dimension-callouts-overlay" aria-hidden="true">
            <div className="dim-callout dim-width">
              <span className="dim-line-tick"></span>
              <span className="dim-label">48,00 m</span>
              <span className="dim-line-tick"></span>
            </div>
            <div className="dim-callout dim-depth">
              <span className="dim-line-tick"></span>
              <span className="dim-label">22,00 m</span>
              <span className="dim-line-tick"></span>
            </div>
            <div className="dim-callout dim-ground">
              <span className="dim-label">Rasante ±0,00</span>
            </div>
          </div>

          {/* Gizmo de coordenadas XYZ y escala arquitectónica */}
          <div className="viewport-bottom-right-widgets">
            <div className="axis-gizmo-container" title="Ejes de coordenadas IFC">
              <svg className="axis-gizmo-svg" width="54" height="54" viewBox="0 0 60 60" fill="none">
                <line x1="26" y1="46" x2="26" y2="8" stroke="#3b82f6" strokeWidth="1.8" />
                <polygon points="26,4 23,10 29,10" fill="#3b82f6" />
                <text x="32" y="12" fontFamily="'Plus Jakarta Sans', monospace" fontSize="10" fill="#3b82f6">Z</text>

                <line x1="26" y1="46" x2="4" y2="54" stroke="#ef4444" strokeWidth="1.8" />
                <polygon points="2,55 7,51 8,57" fill="#ef4444" />
                <text x="3" y="47" fontFamily="'Plus Jakarta Sans', monospace" fontSize="10" fill="#ef4444">X</text>

                <line x1="26" y1="46" x2="52" y2="40" stroke="#10b981" strokeWidth="1.8" />
                <polygon points="56,39 50,37 51,43" fill="#10b981" />
                <text x="50" y="34" fontFamily="'Plus Jakarta Sans', monospace" fontSize="10" fill="#10b981">Y</text>
              </svg>
            </div>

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

          {/* Lienzo arquitectónico interactivo */}
          <Building3DCanvas />

          {/* Capa de Hotspots / Pines interactivos */}
          {disciplines.inc && (
            <div className="hotspots-layer" id="hotspots-layer">
              {buildingIncidents.map((inc) => {
                const isSelected = String(selectedIncidentId) === String(inc.id);

                return (
                  <button
                    key={inc.id}
                    className={`hotspot-bubble ${isSelected ? 'active' : ''}`}
                    style={inc.hotspotPos}
                    onClick={() => handleSelectIncident(inc)}
                    aria-label={`Incidencia ${inc.num}: ${inc.title}`}
                  >
                    <span className="hotspot-number">{inc.num}</span>
                    {inc.num === 1 && <span className="hotspot-leader-line"></span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* COLUMNA 3 (DERECHA): LISTA DE INCIDENCIAS + ELEMENTO SELECCIONADO */}
        <div className="panel-right-incidents" id="panel-right-incidents">
          {/* SECCIÓN SUPERIOR: LISTA DE INCIDENCIAS EN EL MODELO */}
          <div className="incidents-scroll-list" id="incidents-scroll-list" role="list">
            {buildingIncidents.map((inc) => {
              const isSelected = String(selectedIncidentId) === String(inc.id);

              return (
                <div
                  key={inc.id}
                  className={`incident-card-item ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectIncident(inc)}
                  role="listitem"
                  tabIndex={0}
                >
                  <div className="card-item-left">
                    <div className={`incident-num-badge ${isSelected ? 'badge-active' : ''}`}>
                      {inc.num}
                    </div>
                  </div>
                  <div className="card-item-body">
                    <h3 className="incident-item-title">{inc.title}</h3>
                    <div className="incident-item-tags">
                      <span className={`priority-indicator priority-${inc.severity}`}>
                        <span className="signal-bars">
                          <span className={`bar ${inc.bars >= 1 ? 'filled' : 'empty'}`}></span>
                          <span className={`bar ${inc.bars >= 2 ? 'filled' : 'empty'}`}></span>
                          <span className={`bar ${inc.bars >= 3 ? 'filled' : 'empty'}`}></span>
                          <span className={`bar ${inc.bars >= 4 ? 'filled' : 'empty'}`}></span>
                        </span>
                        <span className="priority-label">{inc.severityLabel}</span>
                      </span>
                      <span className="item-tag-separator">·</span>
                      <span className="item-location-text">{inc.location}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* SECCIÓN INFERIOR: ELEMENTO SELECCIONADO (TABLA DE PROPIEDADES IFC) */}
          <div className="selected-element-block" id="selected-element-block">
            <span className="cad-crosshair cross-bot-left" aria-hidden="true">+</span>
            <span className="cad-crosshair cross-bot-right" aria-hidden="true">+</span>

            <div className="selected-element-header">
              <h3 className="selected-element-title">Elemento seleccionado</h3>
              <button
                className="btn-link-action"
                id="btn-view-incident-details"
                onClick={() => setIsDetailsModalOpen(true)}
              >
                Ver incidencia
              </button>
            </div>

            <dl className="ifc-properties-table" id="ifc-properties-table">
              <div className="ifc-prop-row">
                <dt className="ifc-prop-term">Clase IFC</dt>
                <dd className="ifc-prop-desc">{selectedIncident.ifcClass}</dd>
              </div>
              <div className="ifc-prop-row">
                <dt className="ifc-prop-term">Elemento</dt>
                <dd className="ifc-prop-desc">{selectedIncident.element}</dd>
              </div>
              <div className="ifc-prop-row">
                <dt className="ifc-prop-term">GlobalId</dt>
                <dd className="ifc-prop-desc code-globalid">{selectedIncident.globalId}</dd>
              </div>
              <div className="ifc-prop-row">
                <dt className="ifc-prop-term">Modelo / material</dt>
                <dd className="ifc-prop-desc">{selectedIncident.modelMaterial}</dd>
              </div>
              <div className="ifc-prop-row">
                <dt className="ifc-prop-term">Nivel</dt>
                <dd className="ifc-prop-desc">{selectedIncident.level}</dd>
              </div>
              <div className="ifc-prop-row">
                <dt className="ifc-prop-term">Última inspección</dt>
                <dd className="ifc-prop-desc">{selectedIncident.lastInspection}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Barra inferior con cruces CAD */}
      <div className="workbench-bottom-bar" aria-hidden="true">
        <span className="cad-crosshair cross-foot-left">+</span>
        <span className="cad-crosshair cross-foot-mid">+ +</span>
        <span className="cad-crosshair cross-foot-right">+ +</span>
      </div>
    </main>
  );
};
