import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DemoBar } from './components/DemoBar';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/Toast';
import { NewIncidentModal } from './components/NewIncidentModal';
import { AssignArchitectModal } from './components/AssignArchitectModal';
import { NewBuildingModal } from './components/NewBuildingModal';
import { UploadModelModal } from './components/UploadModelModal';

import { EntityDashboard } from './views/EntityDashboard';
import { ArchitectViewer } from './views/ArchitectViewer';
import { StudentPortal } from './views/StudentPortal';

const AppContent = () => {
  const { currentRole } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Tab states per role
  const [activeTab, setActiveTab] = useState('viewer-3d');

  // When role changes, switch to default primary tab for that role
  useEffect(() => {
    if (currentRole === 'ENTITY') {
      setActiveTab('global-panel');
    } else if (currentRole === 'ARCHITECT') {
      setActiveTab('viewer-3d');
    } else if (currentRole === 'STUDENT') {
      setActiveTab('student-report');
    }
  }, [currentRole]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* 1. TOP DEMO BAR (FIXED, ALWAYS VISIBLE PILL SWITCHER) */}
      <DemoBar />

      {/* 2. APP NAVBAR */}
      <Navbar onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />

      {/* 3. MAIN WORKSPACE WITH SIDEBAR */}
      <div className="flex-1 flex overflow-hidden">
        {/* Role-specific Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        {/* Dynamic Role View Content */}
        <main className="flex-1 overflow-y-auto bg-[#F8FAFC] pb-16">
          {currentRole === 'ENTITY' && (
            <EntityDashboard activeTab={activeTab} setActiveTab={setActiveTab} />
          )}
          {currentRole === 'ARCHITECT' && (
            <ArchitectViewer activeTab={activeTab} setActiveTab={setActiveTab} />
          )}
          {currentRole === 'STUDENT' && (
            <StudentPortal activeTab={activeTab} setActiveTab={setActiveTab} />
          )}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <NewIncidentModal />
      <AssignArchitectModal />
      <NewBuildingModal />
      <UploadModelModal />

      {/* Toast Notifications System */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
