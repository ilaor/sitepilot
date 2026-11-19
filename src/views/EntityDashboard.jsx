import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const EntityDashboard = ({ activeTab, setActiveTab }) => {
  const {
    buildings,
    architects,
    incidents,
    setActiveBuildingId,
    setCurrentRole,
    setIsNewBuildingModalOpen,
    setIsAssignModalOpen,
    setBuildingToAssign,
    deleteBuilding,
    addToast
  } = useApp();

  const [hoverLocation, setHoverLocation] = useState(false);

  const totalIncidentsCount = incidents.filter((i) => i.status !== 'Resuelta').length;

  const handleOpen3D = (building) => {
    setActiveBuildingId(building.id);
    setCurrentRole('ARCHITECT');
    addToast(`Abriendo modelo 3D de ${building.name}.`, 'info');
  };

  const handleOpenAssign = (building) => {
    setBuildingToAssign(building);
    setIsAssignModalOpen(true);
  };

  const handleExportCSV = () => {
    const headers = "Codigo,Edificio,Arquitecto,IncidenciasAbiertas\n";
    const rows = buildings.map(b =>
      `"${b.code}","${b.name}","${b.architectName}","${b.openIncidents}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Edificios_UA_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Listado exportado en formato CSV.', 'success');
  };

  return (
    <main className="main-content" id="main-content">
      {/* 1. CABECERA INSTITUCIONAL MINIMALISTA */}
      <section className="building-header" style={{ padding: '12px 20px' }}>
        <div className="building-header-left">
          <div className="building-title-row">
            <h1 className="building-title">Universidad de Alicante</h1>
            <span className="building-tag tag-type">Entidad Pública</span>
          </div>
        </div>

        <div className="building-header-actions">
          <button className="btn-outline-white" onClick={handleExportCSV}>
            <span>Exportar CSV</span>
          </button>
          <button className="btn-primary-blue" onClick={() => setIsNewBuildingModalOpen(true)}>
            <span>+ Dar de alta edificio</span>
          </button>
        </div>
      </section>

      {/* 2. GRID PRINCIPAL: RESUMEN INSTITUCIONAL (IZQ) + LISTA LIMPIA DE EDIFICIOS (DER) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '270px 1fr',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          background: '#ffffff'
        }}
      >
        {/* COLUMNA IZQUIERDA: RESUMEN TÉCNICO DE LA ENTIDAD CON HOVER DE UBICACIÓN */}
        <div className="panel-left-info" style={{ width: '100%', padding: '16px' }}>
          <div className="info-group">
            <span className="info-group-title">INFORMACIÓN ENTIDAD</span>
            <dl className="info-specs-list">
              <div className="info-spec-row">
                <dt className="spec-label">Institución</dt>
                <dd className="spec-val">Univ. de Alicante</dd>
              </div>

              {/* Fila con hover interactivo de ubicación */}
              <div
                className="info-spec-row"
                style={{ position: 'relative', cursor: 'help' }}
                onMouseEnter={() => setHoverLocation(true)}
                onMouseLeave={() => setHoverLocation(false)}
              >
                <dt className="spec-label">Ubicación</dt>
                <dd className="spec-val" style={{ color: 'var(--blue-primary)', textDecoration: 'underline dotted' }}>
                  San Vicente del Raspeig
                </dd>

                {hoverLocation && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      background: '#0f172a',
                      color: '#ffffff',
                      padding: '8px 10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      lineHeight: '1.4',
                      zIndex: 200,
                      boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
                      pointerEvents: 'none'
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>Campus Principal UA</div>
                    <div style={{ color: '#94a3b8', fontSize: '10px' }}>
                      Ctra. de San Vicente del Raspeig s/n, 03690 Alicante
                    </div>
                  </div>
                )}
              </div>

              <div className="info-spec-row">
                <dt className="spec-label">Edificios totales</dt>
                <dd className="spec-val">{buildings.length}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Técnicos asignados</dt>
                <dd className="spec-val">{architects.length}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Incidencias activas</dt>
                <dd className="spec-val" style={{ color: '#ef4444', fontWeight: 700 }}>
                  {totalIncidentsCount}
                </dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Tasa resolución</dt>
                <dd className="spec-val spec-cee-highlight">87%</dd>
              </div>
            </dl>
          </div>

          <hr className="info-divider" />

          <div className="mini-loading-window">
            <div className="mini-loading-header">
              <span className="mini-loading-title">CDE REPOSITORIO BIM</span>
              <span className="mini-loading-badge">
                <span className="sync-pulse-dot"></span>
                <span>Conectado</span>
              </span>
            </div>
            <div className="mini-loading-body">
              <div className="mini-logo-container">
                <img src="/logo_carga.png" alt="CDE" className="logo-cargando" />
              </div>
              <div className="mini-loading-details">
                <span className="mini-loading-label">Base de datos federada</span>
                <span className="mini-loading-subtext">{buildings.length} modelos BIM activos</span>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: TABLA MINIMALISTA DE EDIFICIOS (SIN RUIDO, SIN FILTROS) */}
        <div style={{ overflowY: 'auto', padding: '16px 20px', background: '#ffffff' }}>
          <div className="tech-table-container">
            <table className="tech-table">
              <thead>
                <tr>
                  <th style={{ width: '110px' }}>Código</th>
                  <th>Edificio</th>
                  <th>Arquitecto / Técnico</th>
                  <th>Incidencias</th>
                  <th style={{ textAlign: 'right', width: '160px' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {buildings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <span className="code-badge">{b.code}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-main)', fontSize: '12.5px' }}>
                        {b.name}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--color-text-main)' }}>
                        {b.architectName}
                      </div>
                      <button
                        onClick={() => handleOpenAssign(b)}
                        style={{
                          fontSize: '10.5px',
                          color: 'var(--blue-primary)',
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          textDecoration: 'underline'
                        }}
                      >
                        Cambiar
                      </button>
                    </td>
                    <td>
                      <span style={{ color: '#ef4444', fontWeight: 700 }}>
                        {b.openIncidents} abiertas
                      </span>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '10.5px', marginLeft: '6px' }}>
                        ({b.resolvedIncidents} resueltas)
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        className="btn-table-action"
                        onClick={() => handleOpen3D(b)}
                        title="Ver modelo 3D en el visor de arquitecto"
                      >
                        Ver en 3D
                      </button>
                      <button
                        className="btn-table-action-subtle"
                        onClick={() => {
                          if (window.confirm(`¿Dar de baja ${b.name}?`)) {
                            deleteBuilding(b.id);
                          }
                        }}
                        title="Dar de baja edificio"
                      >
                        Baja
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
};
