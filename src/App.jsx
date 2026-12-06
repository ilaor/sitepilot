import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LogoIntro } from './components/Logo';
import { DemoSwitch, ToastStack } from './components/ui';
import { loadModel } from './lib/modelCache';
import { EntityDashboard } from './views/EntityDashboard';
import { ArchitectViewer } from './views/ArchitectViewer';
import { StudentPortal } from './views/StudentPortal';

const AppContent = () => {
  const { currentRole } = useApp();
  const [introDone, setIntroDone] = useState(false);
  const needsModel = currentRole !== 'ENTITY';

  // El modelo empieza a descargarse durante la intro
  useEffect(() => {
    if (needsModel) loadModel().catch(() => {});
  }, [needsModel]);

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
