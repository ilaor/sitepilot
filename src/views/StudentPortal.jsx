import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Building3DCanvas } from '../components/Building3DCanvas';

export const StudentPortal = () => {
  const {
    activeBuilding,
    activeLevel,
    buildings,
    setActiveBuildingId,
    incidents,
    selectedIncidentId,
    handleSelectIncident,
    toggleAffectedMe,
    deleteIncident,
    setIsNewIncidentModalOpen,
    addToast
  } = useApp();

  const [studentTab, setStudentTab] = useState('model'); // 'model' | 'my-reports'

  const buildingIncidents = incidents.filter(
    (i) => i.buildingId === activeBuilding.id
  );

  const myReports = incidents.filter(
    (i) => i.reporter.includes('Javier')
  );

  const handleRoomClick = (room) => {
    setIsNewIncidentModalOpen(true);
    addToast(`Espacio seleccionado: ${room.name}.`, 'info');
  };

  return (
    <main className="main-content" id="main-content">
      {/* 1. CABECERA ALUMNADO */}
      <section className="building-header">
        <div className="building-header-left">
          <div className="building-title-row">
            <h1 className="building-title">Reporte de Incidencias</h1>
            <span className="building-tag tag-type">Portal Alumnado</span>
            <span className="building-tag tag-cee">{activeBuilding.name}</span>
          </div>
          <p className="building-meta">
            Haz clic sobre una estancia en el modelo 3D o confirma una incidencia existente (+1 Me afecta).
          </p>
        </div>

        <div className="building-header-actions">
          <button className="btn-primary-blue" onClick={() => setIsNewIncidentModalOpen(true)}>
            <span>+ Reportar incidencia</span>
          </button>
        </div>
      </section>

      {/* 2. BARRA DE CONTROLES */}
      <section className="workbench-toolbar">
        <span className="cad-crosshair cross-head-left" aria-hidden="true">+</span>
        <span className="cad-crosshair cross-head-div1" aria-hidden="true">+</span>
        <span className="cad-crosshair cross-head-right" aria-hidden="true">+</span>

        <div className="workbench-toolbar-left" style={{ gap: '16px' }}>
          {/* Selector de edificio */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
              Edificio:
            </span>
            <select
              value={activeBuilding.id}
              onChange={(e) => setActiveBuildingId(e.target.value)}
              style={{
                padding: '4px 8px',
                fontSize: '11.5px',
                border: '1px solid var(--color-border)',
                borderRadius: '4px',
                background: '#ffffff',
                fontWeight: 600,
                color: 'var(--color-text-main)',
                cursor: 'pointer'
              }}
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          {/* Alternador de pestaña Alumno */}
          <div className="view-mode-selector">
            <button
              className={`view-mode-btn ${studentTab === 'model' ? 'active' : ''}`}
              onClick={() => setStudentTab('model')}
            >
              Visor 3D y Aulas
            </button>
            <button
              className={`view-mode-btn ${studentTab === 'my-reports' ? 'active' : ''}`}
              onClick={() => setStudentTab('my-reports')}
            >
              Mis incidencias ({myReports.length})
            </button>
          </div>
        </div>

        <div className="workbench-toolbar-right">
          <div className="incidents-header-title">
            <h2 className="incidents-panel-heading">Incidencias activas</h2>
            <span className="incidents-panel-count">
              {buildingIncidents.length} ▲
            </span>
          </div>
        </div>
      </section>

      {/* 3. CONTENIDO: VISOR 3D O MIS REPORTES */}
      {studentTab === 'model' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 340px',
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
            background: '#ffffff'
          }}
        >
          {/* VISOR 3D CENTRAL */}
          <div className="viewport-3d-wrapper" style={{ flex: 1, position: 'relative' }}>
            <div className="bim-file-badge">
              <span className="bim-file-name">{activeBuilding.name}</span>
              <span className="bim-file-details">Haz clic en un aula para reportar</span>
            </div>

            <Building3DCanvas onRoomClick={handleRoomClick} />

            {/* Hotspots numerados sobre el visor */}
            <div className="hotspots-layer">
              {buildingIncidents.map((inc) => {
                const isSelected = String(selectedIncidentId) === String(inc.id);
                return (
                  <button
                    key={inc.id}
                    className={`hotspot-bubble ${isSelected ? 'active' : ''}`}
                    style={inc.hotspotPos}
                    onClick={() => handleSelectIncident(inc)}
                  >
                    <span className="hotspot-number">{inc.num}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* PANEL DERECHO: INCIDENCIAS EXISTENTES (+1 ME AFECTA) */}
          <div className="panel-right-incidents">
            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-bg-surface)' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-main)', display: 'block' }}>
                Averías en {activeBuilding.name}
              </span>
              <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>
                Pulsa "+1 Me afecta" para apoyar el reporte y evitar duplicados.
              </span>
            </div>

            <div className="incidents-scroll-list">
              {buildingIncidents.map((inc) => {
                const isSelected = String(selectedIncidentId) === String(inc.id);

                return (
                  <div
                    key={inc.id}
                    className={`incident-card-item ${isSelected ? 'active' : ''}`}
                    onClick={() => handleSelectIncident(inc)}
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
                          <span className="priority-label">{inc.severityLabel}</span>
                        </span>
                        <span className="item-tag-separator">·</span>
                        <span className="item-location-text">{inc.location}</span>
                      </div>

                      <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>
                          {inc.affectedCount} afectados
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleAffectedMe(inc.id);
                          }}
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            padding: '3px 8px',
                            borderRadius: '4px',
                            border: inc.hasAffectedMe ? '1px solid var(--blue-primary)' : '1px solid var(--color-border)',
                            background: inc.hasAffectedMe ? 'var(--blue-primary)' : '#ffffff',
                            color: inc.hasAffectedMe ? '#ffffff' : 'var(--blue-primary)',
                            cursor: 'pointer'
                          }}
                        >
                          {inc.hasAffectedMe ? 'Te afecta (✓)' : '+1 Me afecta'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* PESTAÑA: MIS INCIDENCIAS REPORTADAS */
        <div style={{ padding: '20px', overflowY: 'auto', flex: 1, background: '#ffffff' }}>
          <div className="tech-table-container">
            <table className="tech-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Incidencia</th>
                  <th>Edificio y Ubicación</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Respuesta Técnica</th>
                  <th style={{ textAlign: 'right' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {myReports.length > 0 ? (
                  myReports.map((inc) => (
                    <tr key={inc.id}>
                      <td>
                        <span className="code-badge">{inc.codeNumber}</span>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                        {inc.title}
                      </td>
                      <td style={{ color: 'var(--color-text-muted)' }}>
                        {inc.buildingName} · {inc.location}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>
                        {inc.date}
                      </td>
                      <td>
                        <span className={`status-badge ${inc.status === 'Resuelta' ? 'operativo' : 'mantenimiento'}`}>
                          {inc.status}
                        </span>
                      </td>
                      <td style={{ fontStyle: 'italic', color: 'var(--color-text-muted)', fontSize: '11.5px' }}>
                        {inc.technicalNotes || 'En cola de inspección.'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn-table-action-subtle"
                          onClick={() => {
                            if (window.confirm('¿Cancelar este reporte?')) {
                              deleteIncident(inc.id);
                            }
                          }}
                        >
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--color-text-muted)' }}>
                      No tienes incidencias reportadas activas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};
