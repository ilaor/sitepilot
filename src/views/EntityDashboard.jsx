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

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Todos');

  const filteredBuildings = buildings.filter((b) => {
    const matchSearch =
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'Todos' || b.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalIncidentsCount = incidents.filter((i) => i.status !== 'Resuelta').length;
  const totalResolvedCount = incidents.filter((i) => i.status === 'Resuelta').length;

  const handleOpen3D = (building) => {
    setActiveBuildingId(building.id);
    setCurrentRole('ARCHITECT');
    addToast(`Abriendo gemelo 3D de ${building.name}.`, 'info');
  };

  const handleOpenAssign = (building) => {
    setBuildingToAssign(building);
    setIsAssignModalOpen(true);
  };

  const handleExportCSV = () => {
    const headers = "Codigo,Edificio,Ubicacion,Superficie,Plantas,Arquitecto,IncidenciasAbiertas,CEE\n";
    const rows = buildings.map(b =>
      `"${b.code}","${b.name}","${b.campus}","${b.totalArea}","${b.floors}","${b.architectName}","${b.openIncidents}","${b.cee}"`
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
      {/* 1. CABECERA INSTITUCIONAL */}
      <section className="building-header">
        <div className="building-header-left">
          <div className="building-title-row">
            <h1 className="building-title">Universidad de Alicante</h1>
            <span className="building-tag tag-type">Entidad Pública</span>
            <span className="building-tag tag-cee">{buildings.length} Edificios</span>
          </div>
          <p className="building-meta">
            Campus de San Vicente del Raspeig · 142.500 m² construidos · CDE BIM Federado v4
          </p>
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

      {/* 2. BARRA DE FILTROS Y CONTROLES */}
      <section className="workbench-toolbar">
        <span className="cad-crosshair cross-head-left" aria-hidden="true">+</span>
        <span className="cad-crosshair cross-head-div1" aria-hidden="true">+</span>
        <span className="cad-crosshair cross-head-right" aria-hidden="true">+</span>

        <div className="workbench-toolbar-left" style={{ gap: '14px' }}>
          {/* Búsqueda rápida */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
              Buscar:
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Código o nombre..."
              style={{
                padding: '4px 8px',
                fontSize: '11.5px',
                border: '1px solid var(--color-border)',
                borderRadius: '4px',
                outline: 'none',
                width: '180px'
              }}
            />
          </div>

          {/* Filtro por estado */}
          <div className="discipline-filters">
            {['Todos', 'Operativo', 'En mantenimiento'].map((st) => (
              <label
                key={st}
                className={`filter-chip ${filterStatus === st ? 'active' : ''}`}
                onClick={() => setFilterStatus(st)}
                style={{ cursor: 'pointer' }}
              >
                <span className="chip-box">{filterStatus === st ? '■' : '□'}</span>
                <span className="chip-label">{st}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="workbench-toolbar-right">
          <div className="incidents-header-title">
            <h2 className="incidents-panel-heading">Cartera activa</h2>
            <span className="incidents-panel-count">
              {filteredBuildings.length} edificios
            </span>
          </div>
        </div>
      </section>

      {/* 3. GRID PRINCIPAL: RESUMEN INSTITUCIONAL (IZQ) + LISTA GLOBAL DE EDIFICIOS (DER) */}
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
        {/* COLUMNA IZQUIERDA: RESUMEN TÉCNICO DE LA ENTIDAD */}
        <div className="panel-left-info" style={{ width: '100%' }}>
          <div className="info-group">
            <span className="info-group-title">INFORMACIÓN ENTIDAD</span>
            <dl className="info-specs-list">
              <div className="info-spec-row">
                <dt className="spec-label">Institución</dt>
                <dd className="spec-val">Univ. de Alicante</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">CIF</dt>
                <dd className="spec-val">Q-0318001-F</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Edificios totales</dt>
                <dd className="spec-val">{buildings.length}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Superficie global</dt>
                <dd className="spec-val">142.500 m²</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Técnicos colegiados</dt>
                <dd className="spec-val">{architects.length}</dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Incidencias activas</dt>
                <dd className="spec-val" style={{ color: '#ef4444', fontWeight: 700 }}>
                  {totalIncidentsCount}
                </dd>
              </div>
              <div className="info-spec-row">
                <dt className="spec-label">Tasa de resolución</dt>
                <dd className="spec-val spec-cee-highlight">87%</dd>
              </div>
            </dl>
          </div>

          <hr className="info-divider" />

          <div className="info-group">
            <span className="info-group-title">DISTRIBUCIÓN PATRIMONIAL</span>
            <div style={{ fontSize: '11.5px', color: 'var(--color-text-body)', spaceY: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Campus San Vicente</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>10 edificios</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Sede Canalejas (Alicante)</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>1 edificio</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Parque Científico</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>1 edificio</strong>
              </div>
            </div>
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
                <span className="mini-loading-subtext">{buildings.length} gemelos digitales activos</span>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: TABLA GLOBAL DE EDIFICIOS DE LA ENTIDAD */}
        <div style={{ overflowY: 'auto', padding: '16px 20px', background: '#ffffff' }}>
          <div className="tech-table-container">
            <table className="tech-table">
              <thead>
                <tr>
                  <th>Código UA</th>
                  <th>Edificio</th>
                  <th>Ubicación / Campus</th>
                  <th>Superficie</th>
                  <th>Plantas</th>
                  <th>Arquitecto / Técnico</th>
                  <th>Incidencias</th>
                  <th>CEE</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredBuildings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <span className="code-badge">{b.code}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                        {b.name}
                      </div>
                      <div style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>
                        {b.use} · {b.year}
                      </div>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)' }}>
                      {b.campus}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {b.totalArea}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {b.floorsText || `${b.floors} plantas`}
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
                        Cambiar técnico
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
                    <td>
                      <span className="spec-cee-highlight" style={{ fontSize: '11px', padding: '1px 6px' }}>
                        {b.cee}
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
