import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LogoIntro } from './components/Logo';
import { DemoSwitch, ToastStack } from './components/ui';
import { EntityDashboard } from './views/EntityDashboard';
import { ArchitectViewer } from './views/ArchitectViewer';
import { StudentPortal } from './views/StudentPortal';

const AppContent = () => {
  const { currentRole } = useApp();
  const [introDone, setIntroDone] = useState(false);
  // El visor de la vista empieza a descargar el modelo de su edificio durante la intro
  const needsModel = currentRole !== 'ENTITY';

  return (
    <>
      {currentRole === 'ENTITY' && <EntityDashboard />}
      {currentRole === 'ARCHITECT' && <ArchitectViewer />}
      {currentRole === 'STUDENT' && <StudentPortal />}

      <DemoSwitch />
      <ToastStack />
      {!introDone && <LogoIntro waitForModel={needsModel} onDone={() => setIntroDone(true)} />}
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
