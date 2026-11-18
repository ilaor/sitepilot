import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_BUILDINGS,
  INITIAL_ARCHITECTS,
  INITIAL_INCIDENTS,
  USER_ROLES,
  BUILDING_ROOMS
} from '../data/mockData';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  // Current active role
  const [currentRole, setCurrentRole] = useState('ARCHITECT'); // Start on Architect or Entity
  const [activeBuildingId, setActiveBuildingId] = useState('b1');
  const [activeFloor, setActiveFloor] = useState(2); // Start on Floor 2 with Aula 0.14
  const [viewMode, setViewMode] = useState('3D'); // '3D' | '2D'

  // Dynamic in-memory data
  const [buildings, setBuildings] = useState(INITIAL_BUILDINGS);
  const [architects, setArchitects] = useState(INITIAL_ARCHITECTS);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);

  // Inspector & Modal States
  const [selectedIncidentId, setSelectedIncidentId] = useState('INC-023'); // Pre-select #023 for instant showcase
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isNewIncidentModalOpen, setIsNewIncidentModalOpen] = useState(false);
  const [preselectedRoom, setPreselectedRoom] = useState(null);
  
  // Entity modals
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [buildingToAssign, setBuildingToAssign] = useState(null);
  const [isNewBuildingModalOpen, setIsNewBuildingModalOpen] = useState(false);
  
  // Architect modals
  const [isUploadModelModalOpen, setIsUploadModelModalOpen] = useState(false);

  // Toast system
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info', title = '') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Active building object
  const activeBuilding = buildings.find((b) => b.id === activeBuildingId) || buildings[0];

  // Active incident object
  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId) || null;

  // Actions
  const handleSelectIncident = (incidentOrId) => {
    const id = typeof incidentOrId === 'string' ? incidentOrId : incidentOrId?.id;
    setSelectedIncidentId(id);
    setIsInspectorOpen(true);
  };

  const closeInspector = () => {
    setIsInspectorOpen(false);
  };

  const addIncident = (newIncidentData) => {
    const count = incidents.length + 1;
    const padNum = String(count + 26).padStart(3, '0');
    const newInc = {
      id: `INC-${padNum}`,
      codeNumber: `#${padNum}`,
      buildingId: activeBuildingId,
      buildingName: activeBuilding.name,
      floor: activeFloor,
      roomId: preselectedRoom ? preselectedRoom.id : 'r_custom',
      roomName: preselectedRoom ? preselectedRoom.name : 'Zona Común',
      title: newIncidentData.title,
      category: newIncidentData.category || 'Otros',
      priority: newIncidentData.priority || 'Media',
      status: 'Abierta',
      reporter: 'Javier Pérez (Estudiante UA)',
      reporterRole: 'Alumno Grado Ing. Informática',
      reporterEmail: 'javier.perez@alu.ua.es',
      reporterAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
      date: 'Hoy · Recién creada',
      description: newIncidentData.description,
      coords: preselectedRoom 
        ? { x: preselectedRoom.x + preselectedRoom.width / 2, y: preselectedRoom.y + preselectedRoom.height / 2 }
        : { x: 300, y: 320 },
      photo: newIncidentData.photo || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      technicalNotes: 'Pendiente de primera revisión por el arquitecto gestor asignado.',
      estimatedCost: 0,
      affectedCount: 1,
      hasAffectedMe: true,
      assignedTo: activeBuilding.architectName || 'Sin asignar',
      history: [
        { date: 'Hoy · Recién creada', user: 'Javier Pérez', action: 'Reporte registrado en el modelo 3D' }
      ]
    };

    setIncidents((prev) => [newInc, ...prev]);
    // Update building counts
    setBuildings((prev) =>
      prev.map((b) => (b.id === activeBuildingId ? { ...b, openIncidents: b.openIncidents + 1 } : b))
    );

    addToast(
      `Incidencia ${newInc.codeNumber} registrada con éxito en ${newInc.roomName}. Visible en el modelo 3D.`,
      'success',
      '¡Incidencia Enviada!'
    );

    // Preselect and open inspector
    setSelectedIncidentId(newInc.id);
    setIsNewIncidentModalOpen(false);
    setPreselectedRoom(null);
  };

  const updateIncident = (id, updates) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === id) {
          const updated = { ...inc, ...updates };
          // If status changed to Resuelta or from Resuelta, adjust building counters
          if (updates.status && updates.status !== inc.status) {
            const wasOpen = inc.status !== 'Resuelta';
            const isNowOpen = updates.status !== 'Resuelta';
            if (wasOpen && !isNowOpen) {
              setBuildings((bList) =>
                bList.map((b) =>
                  b.id === inc.buildingId
                    ? { ...b, openIncidents: Math.max(0, b.openIncidents - 1), resolvedIncidents: b.resolvedIncidents + 1 }
                    : b
                )
              );
            } else if (!wasOpen && isNowOpen) {
              setBuildings((bList) =>
                bList.map((b) =>
                  b.id === inc.buildingId
                    ? { ...b, openIncidents: b.openIncidents + 1, resolvedIncidents: Math.max(0, b.resolvedIncidents - 1) }
                    : b
                )
              );
            }
          }
          return updated;
        }
        return inc;
      })
    );
  };

  const deleteIncident = (id) => {
    const target = incidents.find((i) => i.id === id);
    setIncidents((prev) => prev.filter((i) => i.id !== id));
    if (target && target.status !== 'Resuelta') {
      setBuildings((bList) =>
        bList.map((b) =>
          b.id === target.buildingId ? { ...b, openIncidents: Math.max(0, b.openIncidents - 1) } : b
        )
      );
    }
    if (selectedIncidentId === id) {
      setSelectedIncidentId(null);
      setIsInspectorOpen(false);
    }
    addToast(`Incidencia eliminada o descartada correctamente.`, 'info', 'Incidencia Retirada');
  };

  const toggleAffectedMe = (id) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === id) {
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
    const target = incidents.find((i) => i.id === id);
    if (target) {
      if (!target.hasAffectedMe) {
        addToast(`Te has sumado a la incidencia ${target.codeNumber}. Avisaremos al técnico.`, 'success', '+1 Me Afecta');
      } else {
        addToast(`Has retirado tu confirmación de la incidencia ${target.codeNumber}.`, 'info');
      }
    }
  };

  const assignArchitect = (buildingId, architectId) => {
    const arch = architects.find((a) => a.id === architectId);
    if (!arch) return;

    setBuildings((prev) =>
      prev.map((b) => {
        if (b.id === buildingId) {
          return {
            ...b,
            architectId: arch.id,
            architectName: arch.name,
            architectRole: arch.role
          };
        }
        return b;
      })
    );

    // Update architect assigned count
    setArchitects((prev) =>
      prev.map((a) => {
        if (a.id === architectId) {
          const current = a.assignedBuildingIds || [];
          return {
            ...a,
            assignedBuildingIds: Array.from(new Set([...current, buildingId])),
            buildingsCount: (a.assignedBuildingIds || []).includes(buildingId) ? a.buildingsCount : a.buildingsCount + 1
          };
        }
        return a;
      })
    );

    addToast(
      `${arch.name} ha sido asignado/a como responsable del edificio.`,
      'success',
      'Arquitecto Asignado'
    );
    setIsAssignModalOpen(false);
    setBuildingToAssign(null);
  };

  const addBuilding = (data) => {
    const arch = architects.find((a) => a.id === data.architectId) || architects[0];
    const newB = {
      id: `b${buildings.length + 1}`,
      name: data.name,
      code: data.code || `ED-${buildings.length + 1}`,
      campus: data.campus || 'Campus de San Vicente del Raspeig',
      floors: parseInt(data.floors, 10) || 3,
      architectId: arch.id,
      architectName: arch.name,
      architectRole: arch.role,
      status: 'Operativo',
      modelStatus: 'Sincronizado IFC 4',
      modelVersion: 'v1.0',
      modelSize: '24.5 MB',
      lastUpdated: 'Recién creado',
      openIncidents: 0,
      resolvedIncidents: 0,
      totalArea: `${data.totalArea || '8.500'} m²`,
      image: data.image || 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=800&q=80'
    };

    setBuildings((prev) => [newB, ...prev]);
    addToast(`Edificio "${newB.name}" dado de alta satisfactoriamente.`, 'success', 'Nuevo Edificio Registrado');
    setIsNewBuildingModalOpen(false);
  };

  const deleteBuilding = (id) => {
    const target = buildings.find((b) => b.id === id);
    setBuildings((prev) => prev.filter((b) => b.id !== id));
    addToast(`Edificio "${target?.name || id}" dado de baja del inventario activo.`, 'info', 'Edificio Desactivado');
  };

  const inviteArchitect = (data) => {
    const newArch = {
      id: `arc${architects.length + 1}`,
      name: data.name,
      email: data.email,
      phone: data.phone || '+34 965 90 3400',
      role: data.role || 'Arquitecto Técnico Colegiado',
      specialty: data.specialty || 'Gestión BIM e Instalaciones',
      collegeNumber: data.collegeNumber || `COAAT-A-${Math.floor(1000 + Math.random() * 9000)}`,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      buildingsCount: 0,
      assignedBuildingIds: [],
      activeTickets: 0,
      resolvedTickets: 0,
      status: 'Activo',
      responseRate: '100%'
    };
    setArchitects((prev) => [newArch, ...prev]);
    addToast(`Invitación formal enviada a ${newArch.email}. Credenciales de acceso generadas.`, 'success', 'Técnico Invitado');
  };

  const toggleArchitectStatus = (id) => {
    setArchitects((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const next = a.status === 'Activo' ? 'Suspendido' : 'Activo';
          addToast(`El acceso de ${a.name} ahora está: ${next}.`, next === 'Activo' ? 'success' : 'warning');
          return { ...a, status: next };
        }
        return a;
      })
    );
  };

  const updateModelVersion = (buildingId, versionData) => {
    setBuildings((prev) =>
      prev.map((b) => {
        if (b.id === buildingId) {
          return {
            ...b,
            modelVersion: versionData.version || 'v2.5',
            modelStatus: `Sincronizado ${versionData.format || 'IFC 4x3'}`,
            modelSize: versionData.size || '48.1 MB',
            lastUpdated: 'Recién actualizado'
          };
        }
        return b;
      })
    );
    addToast(
      `Modelo 3D (${versionData.format}) v${versionData.version} cargado y compilado en el motor visor con éxito.`,
      'success',
      'Modelo 3D Actualizado'
    );
    setIsUploadModelModalOpen(false);
  };

  const resetDemoData = () => {
    setBuildings(INITIAL_BUILDINGS);
    setArchitects(INITIAL_ARCHITECTS);
    setIncidents(INITIAL_INCIDENTS);
    setActiveBuildingId('b1');
    setActiveFloor(2);
    setSelectedIncidentId('INC-023');
    setIsInspectorOpen(false);
    setViewMode('3D');
    addToast('Todos los datos han vuelto a su estado de fábrica original de demostración.', 'info', 'Datos Reseteados');
  };

  return (
    <AppContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        activeBuildingId,
        setActiveBuildingId,
        activeBuilding,
        activeFloor,
        setActiveFloor,
        viewMode,
        setViewMode,
        buildings,
        architects,
        incidents,
        selectedIncidentId,
        selectedIncident,
        handleSelectIncident,
        closeInspector,
        isInspectorOpen,
        setIsInspectorOpen,
        isNewIncidentModalOpen,
        setIsNewIncidentModalOpen,
        preselectedRoom,
        setPreselectedRoom,
        isAssignModalOpen,
        setIsAssignModalOpen,
        buildingToAssign,
        setBuildingToAssign,
        isNewBuildingModalOpen,
        setIsNewBuildingModalOpen,
        isUploadModelModalOpen,
        setIsUploadModelModalOpen,
        toasts,
        addToast,
        removeToast,
        addIncident,
        updateIncident,
        deleteIncident,
        toggleAffectedMe,
        assignArchitect,
        addBuilding,
        deleteBuilding,
        inviteArchitect,
        toggleArchitectStatus,
        updateModelVersion,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
