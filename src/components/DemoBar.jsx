import React from 'react';
import { useApp } from '../context/AppContext';

export const DemoBar = () => {
  const { currentRole, setCurrentRole, resetDemoData } = useApp();

  return (
    <aside aria-label="Selector de rol para demostración" className="role-demo-bar">
      <div className="role-demo-tabs">
        <span className="role-demo-label">Vista:</span>
        <button
          onClick={() => setCurrentRole('ENTITY')}
          className={`role-demo-btn ${currentRole === 'ENTITY' ? 'active' : ''}`}
        >
          Entidad
        </button>
        <button
          onClick={() => setCurrentRole('ARCHITECT')}
          className={`role-demo-btn ${currentRole === 'ARCHITECT' ? 'active' : ''}`}
        >
          Arquitecto
        </button>
        <button
          onClick={() => setCurrentRole('STUDENT')}
          className={`role-demo-btn ${currentRole === 'STUDENT' ? 'active' : ''}`}
        >
          Alumno
        </button>
      </div>

      <div>
        <button onClick={resetDemoData} className="role-reset-btn">
          Resetear datos
        </button>
      </div>
    </aside>
  );
};
