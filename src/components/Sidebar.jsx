import React from 'react';
import { useApp } from '../context/AppContext';

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const {
    currentRole,
    activeBuilding,
    buildings,
    setActiveBuildingId,
    incidents
  } = useApp();

  const totalIncidentsCount = incidents.filter((i) => i.status !== 'Resuelta').length;
  const studentIncidentsCount = incidents.filter((i) => i.reporter.includes('Javier')).length;

  return (
    <aside className="sidebar" id="sidebar">
      {/* Bloque CARTERA */}
      <div className="sidebar-section">
        <span className="section-label">CARTERA</span>
        <div className="cartera-card" id="cartera-selector">
          <select
            value={activeBuilding.id}
            onChange={(e) => setActiveBuildingId(e.target.value)}
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              fontSize: '11.5px',
              fontWeight: 600,
              color: 'var(--color-text-main)',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} · {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bloque GESTIÓN */}
      <div className="sidebar-section nav-section">
        <span className="section-label">GESTIÓN</span>
        <nav className="sidebar-menu">
          {currentRole === 'ENTITY' && (
            <>
              <button
                onClick={() => setActiveTab('entity-buildings')}
                className={`sidebar-nav-item ${activeTab === 'entity-buildings' ? 'active' : ''}`}
              >
                <span className="nav-text">Cartera de edificios</span>
                <span className="sidebar-count-badge">{buildings.length}</span>
              </button>

              <button
                onClick={() => setActiveTab('entity-panel')}
                className={`sidebar-nav-item ${activeTab === 'entity-panel' ? 'active' : ''}`}
              >
                <span className="nav-text">Panel general</span>
              </button>

              <button
                onClick={() => setActiveTab('entity-incidents')}
                className={`sidebar-nav-item ${activeTab === 'entity-incidents' ? 'active' : ''}`}
              >
                <span className="nav-text">Incidencias globales</span>
                <span className="sidebar-count-badge">{totalIncidentsCount}</span>
              </button>

              <button
                onClick={() => setActiveTab('entity-techs')}
                className={`sidebar-nav-item ${activeTab === 'entity-techs' ? 'active' : ''}`}
              >
                <span className="nav-text">Técnicos colegiados</span>
              </button>
            </>
          )}

          {currentRole === 'ARCHITECT' && (
            <>
              <button
                onClick={() => setActiveTab('edificios')}
                className={`sidebar-nav-item ${activeTab === 'edificios' ? 'active' : ''}`}
              >
                <span className="nav-text">Visor del edificio</span>
              </button>

              <button
                onClick={() => setActiveTab('incidencias')}
                className={`sidebar-nav-item ${activeTab === 'incidencias' ? 'active' : ''}`}
              >
                <span className="nav-text">Incidencias</span>
                <span className="sidebar-count-badge">{incidents.filter(i => i.buildingId === activeBuilding.id && i.status !== 'Resuelta').length}</span>
              </button>

              <button
                onClick={() => setActiveTab('panel')}
                className={`sidebar-nav-item ${activeTab === 'panel' ? 'active' : ''}`}
              >
                <span className="nav-text">Panel de control</span>
              </button>

              <button
                onClick={() => setActiveTab('auditorias')}
                className={`sidebar-nav-item ${activeTab === 'auditorias' ? 'active' : ''}`}
              >
                <span className="nav-text">Auditorías</span>
              </button>

              <button
                onClick={() => setActiveTab('documentacion')}
                className={`sidebar-nav-item ${activeTab === 'documentacion' ? 'active' : ''}`}
              >
                <span className="nav-text">Documentación</span>
              </button>

              <button
                onClick={() => setActiveTab('trazabilidad')}
                className={`sidebar-nav-item ${activeTab === 'trazabilidad' ? 'active' : ''}`}
              >
                <span className="nav-text">Trazabilidad</span>
              </button>
            </>
          )}

          {currentRole === 'STUDENT' && (
            <>
              <button
                onClick={() => setActiveTab('student-3d')}
                className={`sidebar-nav-item ${activeTab === 'student-3d' ? 'active' : ''}`}
              >
                <span className="nav-text">Reportar en 3D</span>
              </button>

              <button
                onClick={() => setActiveTab('student-incidents')}
                className={`sidebar-nav-item ${activeTab === 'student-incidents' ? 'active' : ''}`}
              >
                <span className="nav-text">Mis incidencias</span>
                <span className="sidebar-count-badge">{studentIncidentsCount}</span>
              </button>

              <button
                onClick={() => setActiveTab('student-buildings')}
                className={`sidebar-nav-item ${activeTab === 'student-buildings' ? 'active' : ''}`}
              >
                <span className="nav-text">Edificios del campus</span>
              </button>
            </>
          )}
        </nav>
      </div>

      {/* Pie de la barra lateral */}
      <div className="sidebar-footer">
        <a href="#" className="sidebar-nav-item footer-item" onClick={(e) => e.preventDefault()}>
          <span className="nav-text">Configuración</span>
        </a>

        <a href="#" className="sidebar-nav-item footer-item" onClick={(e) => e.preventDefault()}>
          <span className="nav-text">Ayuda y soporte</span>
        </a>

        <div className="sidebar-sync-status">
          <span className="sync-dot"></span>
          <span className="sync-text">Modelos sincronizados · hace 4 min</span>
        </div>
      </div>
    </aside>
  );
};
