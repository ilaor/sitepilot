import React from 'react';
import { useApp } from '../context/AppContext';
import { USER_ROLES } from '../data/mockData';

export const Topbar = ({ onOpenMobileMenu }) => {
  const { currentRole, activeBuilding } = useApp();
  const user = USER_ROLES[currentRole];

  return (
    <header className="topbar" id="topbar">
      {/* Sección Marca */}
      <div className="topbar-brand-area">
        <a href="#" className="brand-link" title="SitePilot">
          <img src="/logo.png" alt="SitePilot" className="brand-logo" id="brand-logo" />
        </a>
      </div>

      {/* Migas de pan (Breadcrumbs) */}
      <div className="topbar-breadcrumbs">
        <span className="crumb crumb-org">Universidad de Alicante</span>
        <span className="crumb-separator">/</span>
        {currentRole === 'ENTITY' && (
          <>
            <span className="crumb crumb-section">Panel general</span>
            <span className="crumb-separator">/</span>
            <span className="crumb crumb-current">Cartera de edificios</span>
          </>
        )}
        {currentRole === 'ARCHITECT' && (
          <>
            <span className="crumb crumb-section">Edificios</span>
            <span className="crumb-separator">/</span>
            <span className="crumb crumb-current">{activeBuilding.name}</span>
          </>
        )}
        {currentRole === 'STUDENT' && (
          <>
            <span className="crumb crumb-section">Alumnado</span>
            <span className="crumb-separator">/</span>
            <span className="crumb crumb-current">Reportar en 3D ({activeBuilding.name})</span>
          </>
        )}
      </div>

      {/* Búsqueda y Usuario */}
      <div className="topbar-actions">
        <div className="search-box-wrapper" id="search-box-wrapper">
          <input
            type="text"
            className="search-input"
            id="global-search-input"
            placeholder="Buscar..."
            autoComplete="off"
          />
          <kbd className="shortcut-badge">⌘K</kbd>
        </div>

        {/* Chip de Perfil de Usuario con iniciales limpias */}
        <div className="user-profile-chip" id="user-profile-chip">
          <div className="user-avatar-square">{user.initials}</div>
          <div className="user-info-text">
            <span className="user-full-name">{user.userName}</span>
            <span className="user-department">{user.userDepartment}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

