import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DemoBar } from './components/DemoBar';
import { Topbar } from './components/Topbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/Toast';
import { NewIncidentModal } from './components/NewIncidentModal';
import { IncidentDetailsModal } from './components/IncidentDetailsModal';
import { AssignArchitectModal } from './components/AssignArchitectModal';
import { NewBuildingModal } from './components/NewBuildingModal';

import { EntityDashboard } from './views/EntityDashboard';
import { ArchitectViewer } from './views/ArchitectViewer';
import { StudentPortal } from './views/StudentPortal';

const AppContent = () => {
  const { currentRole } = useApp();
  const [activeTab, setActiveTab] = useState('edificios');

  useEffect(() => {
    if (currentRole === 'ENTITY') {
      setActiveTab('entity-buildings');
    } else if (currentRole === 'ARCHITECT') {
      setActiveTab('edificios');
    } else if (currentRole === 'STUDENT') {
      setActiveTab('student-3d');
    }
  }, [currentRole]);

  return (
    <>
      {/* 1. BARRA SUPERIOR DE DEMOSTRACIÓN (MINIMALISTA, SOLO TEXTO) */}
      <DemoBar />

      {/* 2. APLICACIÓN PRINCIPAL CON TOPBAR, SIDEBAR Y MAIN WORKBENCH */}
      <div className="app-shell-with-demo">
        <Topbar />

        <div className="app-body">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

          {currentRole === 'ENTITY' && (
            <EntityDashboard activeTab={activeTab} setActiveTab={setActiveTab} />
          )}

          {currentRole === 'ARCHITECT' && (
            <ArchitectViewer activeTab={activeTab} setActiveTab={setActiveTab} />
          )}

          {currentRole === 'STUDENT' && (
            <StudentPortal activeTab={activeTab} setActiveTab={setActiveTab} />
          )}
        </div>
      </div>

      {/* MODALES TÉCNICOS ARQUITECTÓNICOS */}
      <NewIncidentModal />
      <IncidentDetailsModal />
      <AssignArchitectModal />
      <NewBuildingModal />

      {/* FEEDBACK VISUAL TOAST */}
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
