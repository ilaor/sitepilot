import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BUILDINGS,
  INITIAL_ARCHITECTS,
  INITIAL_INCIDENTS,
  INITIAL_FOLDERS,
  INITIAL_ROOM_NOTES,
  CURRENT_USER_ID,
  ARCHITECT_ID
} from '../data/mockData';

const AppContext = createContext(null);

// Roles en la URL: ?rol=usuario|arquitecto|entidad&edificio=b2 (lo usa el QR)
const ROLE_FROM_PARAM = { usuario: 'STUDENT', arquitecto: 'ARCHITECT', entidad: 'ENTITY' };
const PARAM_FROM_ROLE = { STUDENT: 'usuario', ARCHITECT: 'arquitecto', ENTITY: 'entidad' };

const readUrl = () => {
  const p = new URLSearchParams(window.location.search);
  const role = ROLE_FROM_PARAM[p.get('rol')] || 'STUDENT';
  const building = p.get('edificio');
  return { role, building: INITIAL_BUILDINGS.some((b) => b.id === building) ? building : null };
};

export const buildingUrl = (buildingId) =>
  `${window.location.origin}/?rol=usuario&edificio=${encodeURIComponent(buildingId)}`;

export const emptyRoomNotes = () => ({
  walls: '', floor: '', ceiling: '', sockets: '', circuit: '', hvac: '',
  plumbing: '', waterPoints: '', drains: '', shutoff: '', pipes: '', hotWater: '',
  notes: '', points: [], updatedAt: null
});

const today = () => new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const AppProvider = ({ children }) => {
  const initial = useMemo(readUrl, []);
  const [currentRole, setCurrentRole] = useState(initial.role);
  const [studentBuildingId, setStudentBuildingId] = useState(initial.building || 'b2');
  const [architectBuildingId, setArchitectBuildingId] = useState('b2');

  const [folders, setFolders] = useState(INITIAL_FOLDERS);
  const [buildings, setBuildings] = useState(INITIAL_BUILDINGS);
  const [architects, setArchitects] = useState(INITIAL_ARCHITECTS);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [roomNotes, setRoomNotes] = useState(INITIAL_ROOM_NOTES);
  const [toasts, setToasts] = useState([]);

  // Mantener la URL sincronizada con el rol (enlace compartible)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    p.set('rol', PARAM_FROM_ROLE[currentRole]);
    if (currentRole === 'STUDENT') p.set('edificio', studentBuildingId);
    else p.delete('edificio');
    window.history.replaceState(null, '', `${window.location.pathname}?${p.toString()}`);
  }, [currentRole, studentBuildingId]);

  const addToast = useCallback((message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3800);
  }, []);

  const architectName = (id) => architects.find((a) => a.id === id)?.name || 'Sin asignar';
  const architectNames = (ids = []) => {
    const names = ids.map((id) => architects.find((a) => a.id === id)?.name).filter(Boolean);
    return names.length ? names.join(', ') : 'Sin asignar';
  };
  const buildingById = (id) => buildings.find((b) => b.id === id) || null;

  // ---------------- Incidencias ----------------
  const addIncident = (data) => {
    const num = incidents.reduce((m, i) => Math.max(m, i.num), 0) + 1;
    const created = {
      id: String(num),
      num,
      code: `#${String(num).padStart(3, '0')}`,
      buildingId: data.buildingId,
      roomId: data.roomId || null,
      title: data.title,
      description: data.description,
      category: data.category,
      userPriority: data.userPriority,
      status: 'abierta',
      worldPos: data.worldPos,
      photo: data.photo || null,
      reporterId: CURRENT_USER_ID,
      reporter: 'Javier Pérez',
      date: today(),
      affectedCount: 1,
      hasAffectedMe: true,
      technicalNotes: '',
      estimatedCost: 0,
      replies: []
    };
    setIncidents((prev) => [created, ...prev]);
    return created;
  };

  const updateIncident = (id, patch) =>
    setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const toggleAffected = (id) => {
    let nowOn = false;
    setIncidents((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        nowOn = !i.hasAffectedMe;
        return { ...i, hasAffectedMe: nowOn, affectedCount: Math.max(1, i.affectedCount + (nowOn ? 1 : -1)) };
      })
    );
    return nowOn;
  };

  const setSolved = (id, solved) => {
    updateIncident(id, { status: solved ? 'resuelta' : 'en_proceso' });
    addToast(solved ? 'Incidencia marcada como solucionada.' : 'Incidencia reabierta.', solved ? 'success' : 'info');
  };

  // ---------------- Notas técnicas por estancia ----------------
  const notesFor = (buildingId, roomId) => roomNotes[`${buildingId}:${roomId}`] || null;

  const updateRoomNotes = (buildingId, roomId, patch) => {
    const key = `${buildingId}:${roomId}`;
    setRoomNotes((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || emptyRoomNotes()), ...patch, updatedAt: today() }
    }));
  };

  // ---------------- Entidad: carpetas y edificios ----------------
  const addFolder = (name) => {
    const folder = { id: `f${Date.now()}`, name: name.trim(), createdAt: today() };
    setFolders((prev) => [...prev, folder]);
    addToast(`Carpeta "${folder.name}" creada.`, 'success');
    return folder;
  };

  const updateFolder = (id, name) => {
    setFolders((prev) => prev.map((f) => (f.id === id ? { ...f, name: name.trim() } : f)));
    addToast(`Carpeta renombrada a "${name.trim()}".`, 'success');
  };

  const deleteFolder = (id) => {
    const folder = folders.find((f) => f.id === id);
    setFolders((prev) => prev.filter((f) => f.id !== id));
    if (folder) addToast(`Carpeta "${folder.name}" eliminada.`, 'info');
  };

  // ---------------- Entidad: técnicos ----------------
  const addArchitect = (data) => {
    const architect = {
      id: `arc${Date.now()}`,
      name: data.name.trim(),
      role: data.role,
      college: data.college.trim() || '—',
      email: data.email.trim(),
      phone: data.phone.trim()
    };
    setArchitects((prev) => [...prev, architect]);
    if (data.buildingIds && data.buildingIds.length) {
      setBuildings((prev) => prev.map((b) => (data.buildingIds.includes(b.id) ? { ...b, architectIds: [...b.architectIds, architect.id] } : b)));
    }
    addToast(`${architect.name} dado/a de alta como técnico.`, 'success');
    return architect;
  };

  const addBuilding = (data) => {
    const building = {
      id: `b${Date.now()}`,
      folderId: data.folderId,
      code: data.code || String(Math.floor(Math.random() * 9000) + 1000),
      name: data.name.trim(),
      use: data.use || 'Docente',
      architectIds: data.architectIds || [],
      floors: data.floors || 'PB',
      area: Number(data.area) || 0,
      year: data.year || new Date().getFullYear(),
      status: 'Operativo',
      model: data.modelName ? 'Pendiente de procesar' : 'Sin modelo',
      modelUpdated: today()
    };
    setBuildings((prev) => [...prev, building]);
    addToast(`Edificio "${building.name}" dado de alta.`, 'success');
    return building;
  };

  const assignArchitects = (buildingId, architectIds) => {
    setBuildings((prev) => prev.map((b) => (b.id === buildingId ? { ...b, architectIds } : b)));
    addToast(architectIds.length ? `Responsables actualizados: ${architectNames(architectIds)}.` : 'Edificio sin responsable técnico.', 'success');
  };

  const resetDemo = () => {
    setFolders(INITIAL_FOLDERS);
    setArchitects(INITIAL_ARCHITECTS);
    setBuildings(INITIAL_BUILDINGS);
    setIncidents(INITIAL_INCIDENTS);
    setRoomNotes(INITIAL_ROOM_NOTES);
    addToast('Datos de demo restablecidos.', 'info');
  };

  const value = {
    currentRole, setCurrentRole,
    studentBuildingId, setStudentBuildingId,
    architectBuildingId, setArchitectBuildingId,
    architectId: ARCHITECT_ID,
    currentUserId: CURRENT_USER_ID,
    folders, buildings, architects, incidents, roomNotes,
    buildingById, architectName, architectNames,
    addIncident, updateIncident, toggleAffected, setSolved,
    notesFor, updateRoomNotes,
    addFolder, updateFolder, deleteFolder, addBuilding, assignArchitects, addArchitect,
    toasts, addToast, resetDemo
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
};
