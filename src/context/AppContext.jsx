import React, { createContext, useContext, useState } from 'react';
import {
  INITIAL_BUILDINGS,
  INITIAL_ARCHITECTS,
  INITIAL_INCIDENTS,
  BUILDING_LEVELS,
  USER_ROLES
} from '../data/mockData';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [currentRole, setCurrentRole] = useState('ARCHITECT');
  const [activeBuildingId, setActiveBuildingId] = useState('b1');
  const [activeLevel, setActiveLevel] = useState('P2');
  const [viewMode, setViewMode] = useState('3D'); // '3D' | 'Planta' | 'Sección'

  // Disciplinas BIM
  const [disciplines, setDisciplines] = useState({
    arq: true,
    est: false,
    ins: false,
    inc: true
  });

  const toggleDiscipline = (disc) => {
    setDisciplines((prev) => ({ ...prev, [disc]: !prev[disc] }));
  };

  // Datos reactivos en memoria
  const [buildings, setBuildings] = useState(INITIAL_BUILDINGS);
  const [architects, setArchitects] = useState(INITIAL_ARCHITECTS);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);

  // Incidencia seleccionada (por defecto la 2: Puerta cortafuegos)
  const [selectedIncidentId, setSelectedIncidentId] = useState('2');

  // Modales
  const [isNewIncidentModalOpen, setIsNewIncidentModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [buildingToAssign, setBuildingToAssign] = useState(null);
  const [isNewBuildingModalOpen, setIsNewBuildingModalOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };
  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const activeBuilding = buildings.find((b) => b.id === activeBuildingId) || buildings[0];
  const selectedIncident = incidents.find((i) => String(i.id) === String(selectedIncidentId)) || incidents[0];

  const handleSelectIncident = (incOrId) => {
    const id = typeof incOrId === 'object' ? String(incOrId.id) : String(incOrId);
    setSelectedIncidentId(id);
  };

  const addIncident = (data) => {
    const nextNum = incidents.length + 1;
    const newInc = {
      id: String(nextNum),
      num: nextNum,
      codeNumber: `#${String(nextNum).padStart(3, '0')}`,
      buildingId: activeBuildingId,
      buildingName: activeBuilding.name,
      title: data.title,
      severity: data.severity || 'media',
      severityLabel: data.severity === 'critica' ? 'Crítica' : data.severity === 'alta' ? 'Alta' : data.severity === 'media' ? 'Media' : 'Baja',
      bars: data.severity === 'critica' ? 4 : data.severity === 'alta' ? 3 : data.severity === 'media' ? 2 : 1,
      location: data.location || `${activeLevel} · Espacio común`,
      floorCode: activeLevel,
      ifcClass: data.ifcClass || 'IfcBuildingElementProxy',
      element: data.element || 'Elemento registrado en 3D',
      globalId: `${Math.random().toString(36).substring(2, 10).toUpperCase()}$${Math.random().toString(36).substring(2, 8)}`,
      modelMaterial: 'Material asignado en obra',
      level: `${activeLevel}`,
      lastInspection: 'Hoy',
      status: 'Abierta',
      priority: data.severity === 'critica' || data.severity === 'alta' ? 'Alta' : data.severity === 'media' ? 'Media' : 'Baja',
      reporter: currentRole === 'STUDENT' ? 'Javier Pérez (Estudiante UA)' : 'Elena Gómez (Arquitecta)',
      date: 'Hoy',
      description: data.description || 'Incidencia insertada en el modelo BIM.',
      technicalNotes: 'Pendiente de diagnóstico.',
      estimatedCost: 0,
      affectedCount: 1,
      hasAffectedMe: true,
      hotspotPos: { top: `${40 + Math.random() * 25}%`, left: `${45 + Math.random() * 25}%` }
    };

    setIncidents((prev) => [newInc, ...prev]);
    setSelectedIncidentId(newInc.id);
    setIsNewIncidentModalOpen(false);

    // Actualizar contadores del edificio
    setBuildings((prev) =>
      prev.map((b) => (b.id === activeBuildingId ? { ...b, openIncidents: b.openIncidents + 1 } : b))
    );

    addToast(`Incidencia ${newInc.codeNumber} registrada en ${newInc.location}.`, 'success');
  };

  const updateIncident = (id, updates) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (String(inc.id) === String(id)) {
          return { ...inc, ...updates };
        }
        return inc;
      })
    );
    addToast(`Incidencia actualizada.`, 'info');
  };

  const deleteIncident = (id) => {
    setIncidents((prev) => prev.filter((i) => String(i.id) !== String(id)));
    addToast(`Incidencia eliminada.`, 'info');
  };

  const toggleAffectedMe = (id) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (String(inc.id) === String(id)) {
          const nextHas = !inc.hasAffectedMe;
          const nextCount = nextHas ? inc.affectedCount + 1 : Math.max(1, inc.affectedCount - 1);
          return {
            ...inc,
            hasAffectedMe: nextHas,
            affectedCount: nextCount
          };
        }
        return inc;
      })
    );
    addToast(`Confirmación de incidencia actualizada (+1).`, 'info');
  };

  const assignArchitect = (buildingId, archId) => {
    const arch = architects.find((a) => a.id === archId);
    if (!arch) return;
    setBuildings((prev) =>
      prev.map((b) =>
        b.id === buildingId ? { ...b, architectId: arch.id, architectName: arch.name } : b
      )
    );
    setIsAssignModalOpen(false);
    setBuildingToAssign(null);
    addToast(`${arch.name} asignado/a como responsable del inmueble.`, 'success');
  };

  const addBuilding = (data) => {
    const newB = {
      id: `b${buildings.length + 1}`,
      name: data.name,
      code: data.code || `00${buildings.length + 1}·UA`,
      campus: data.campus || 'Campus de San Vicente del Raspeig',
      year: data.year || '2026',
      floorsText: data.floorsText || 'PB + 2',
      floors: parseInt(data.floors, 10) || 3,
      architectId: data.architectId || architects[0].id,
      architectName: architects.find((a) => a.id === data.architectId)?.name || architects[0].name,
      architectRole: 'Técnico Colegiado',
      status: 'Operativo',
      use: data.use || 'Docente / Administrativo',
      cee: 'B',
      modelStatus: 'Sincronizado IFC4',
      modelVersion: `IFC4-v1`,
      modelSize: '24.100 elementos',
      lastUpdated: 'Recién creado',
      openIncidents: 0,
      resolvedIncidents: 0,
      totalArea: `${data.totalArea || '8.500'} m²`
    };
    setBuildings((prev) => [newB, ...prev]);
    setIsNewBuildingModalOpen(false);
    addToast(`Edificio ${newB.name} incorporado a la cartera.`, 'success');
  };

  const resetDemoData = () => {
    setBuildings(INITIAL_BUILDINGS);
    setArchitects(INITIAL_ARCHITECTS);
    setIncidents(INITIAL_INCIDENTS);
    setActiveBuildingId('b1');
    setActiveLevel('P2');
    setSelectedIncidentId('2');
    setViewMode('3D');
    addToast('Datos restablecidos al estado inicial del mockup.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        activeBuildingId,
        setActiveBuildingId,
        activeBuilding,
        activeLevel,
        setActiveLevel,
        viewMode,
        setViewMode,
        disciplines,
        toggleDiscipline,
        buildings,
        architects,
        incidents,
        selectedIncidentId,
        selectedIncident,
        handleSelectIncident,
        isNewIncidentModalOpen,
        setIsNewIncidentModalOpen,
        isDetailsModalOpen,
        setIsDetailsModalOpen,
        isAssignModalOpen,
        setIsAssignModalOpen,
        buildingToAssign,
        setBuildingToAssign,
        isNewBuildingModalOpen,
        setIsNewBuildingModalOpen,
        toasts,
        addToast,
        removeToast,
        addIncident,
        updateIncident,
        deleteIncident,
        toggleAffectedMe,
        assignArchitect,
        addBuilding,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
