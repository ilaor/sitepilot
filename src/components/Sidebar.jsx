import React from 'react';
import { useApp } from '../context/AppContext';

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const {
    currentRole,
    buildings,
    incidents
  } = useApp();

  const totalIncidentsCount = incidents.filter((i) => i.status !== 'Resuelta').length;
  const studentIncidentsCount = incidents.filter((i) => i.reporter.includes('Javier')).length;

  return (
    <aside className="sidebar" id="sidebar">
      {/* Bloque GESTIÓN */}
      <div className="sidebar-section nav-section" style={{ paddingTop: '16px' }}>
        <span className="section-label">GESTIÓN</span>
        <nav className="sidebar-menu">
          {currentRole === 'ENTITY' && (
            <>
              <button
                onClick={() => setActiveTab('entity-buildings')}
                className={`sidebar-nav-item ${activeTab === 'entity-buildings' ? 'active' : ''}`}
              >
                <span className="nav-text">Edificios</span>
                <span className="sidebar-count-badge">{buildings.length}</span>
              </button>

              <button
                onClick={() => setActiveTab('entity-techs')}
                className={`sidebar-nav-item ${activeTab === 'entity-techs' ? 'active' : ''}`}
              >
                <span className="nav-text">Técnicos asignados</span>
              </button>

              <button
                onClick={() => setActiveTab('entity-incidents')}
                className={`sidebar-nav-item ${activeTab === 'entity-incidents' ? 'active' : ''}`}
              >
                <span className="nav-text">Incidencias globales</span>
                <span className="sidebar-count-badge">{totalIncidentsCount}</span>
              </button>
            </>
          )}

          {currentRole === 'ARCHITECT' && (
            <>
              <button
                onClick={() => setActiveTab('edificios')}
                className={`sidebar-nav-item ${activeTab === 'edificios' ? 'active' : ''}`}
              >
                <span className="nav-text">Modelo 3D</span>
              </button>

              <button
                onClick={() => setActiveTab('incidencias')}
                className={`sidebar-nav-item ${activeTab === 'incidencias' ? 'active' : ''}`}
              >
                <span className="nav-text">Incidencias</span>
                <span className="sidebar-count-badge">{totalIncidentsCount}</span>
              </button>

              <button
                onClick={() => setActiveTab('documentacion')}
                className={`sidebar-nav-item ${activeTab === 'documentacion' ? 'active' : ''}`}
              >
                <span className="nav-text">Documentación</span>
              </button>
            </>
          )}

          {currentRole === 'STUDENT' && (
            <>
              <button
                onClick={() => setActiveTab('student-3d')}
                className={`sidebar-nav-item ${activeTab === 'student-3d' ? 'active' : ''}`}
              >
                <span className="nav-text">Visor 3D</span>
              </button>

              <button
                onClick={() => setActiveTab('student-incidents')}
                className={`sidebar-nav-item ${activeTab === 'student-incidents' ? 'active' : ''}`}
              >
                <span className="nav-text">Mis incidencias</span>
                <span className="sidebar-count-badge">{studentIncidentsCount}</span>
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

        <div className="sidebar-sync-status">
          <span className="sync-dot"></span>
          <span className="sync-text">Sincronizado</span>
        </div>
      </div>
    </aside>
  );
};
