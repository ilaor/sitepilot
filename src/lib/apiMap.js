// Traducción entre las filas del backend (PostgreSQL) y las formas que usa la interfaz
// (las mismas que src/data/mockData.js), para que las vistas no cambien.

const date = (v) => (v ? new Date(v).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—');

// estado_incidencia_enum -> estado de la interfaz
const STATUS_FROM_API = {
  Detectada: 'abierta', Revisada: 'abierta', Asignada: 'abierta',
  'En proceso': 'en_proceso',
  Verificada: 'resuelta', Resuelta: 'resuelta'
};
const STATUS_TO_API = { abierta: 'Detectada', en_proceso: 'En proceso', resuelta: 'Resuelta' };

// prioridad_enum -> semáforo (Crítica cuenta como alta)
const prioFromApi = (p) => ({ Baja: 'baja', Media: 'media', Alta: 'alta', Critica: 'alta' }[p] || 'media');
const PRIO_TO_API = { baja: 'Baja', media: 'Media', alta: 'Alta' };

export const folderFromApi = (f) => ({ id: f.id, name: f.nombre, createdAt: date(f.created_at) });

export const buildingFromApi = (b) => ({
  id: b.id,
  folderId: b.folder_id,
  code: b.codigo || '—',
  name: b.nombre,
  use: b.tipo_edificio || '—',
  architectIds: b.technician_ids || [],
  floors: b.plantas || '—',
  area: Number(b.superficie) || 0,
  year: b.anio_construccion || '—',
  status: b.estado === 'Activa' ? 'Operativo' : b.estado,
  model: b.referencia_modelo ? 'GLB · Draco' : 'Sin modelo',
  modelUpdated: date(b.updated_at)
});

export const buildingToApi = (d) => ({
  nombre: d.name.trim(),
  codigo: d.code || undefined,
  tipo_edificio: d.use || undefined,
  folder_id: d.folderId || undefined,
  technician_ids: d.architectIds || [],
  superficie: Number(d.area) || undefined,
  plantas: d.floors || undefined,
  anio_construccion: Number(d.year) || undefined
});

export const technicianFromApi = (t) => ({
  id: t.id,
  name: t.nombre,
  role: 'Técnico/a',
  college: '—',
  email: t.email,
  phone: ''
});

export const incidentFromApi = (i, num) => {
  const prio = prioFromApi(i.prioridad);
  const reported = i.prioridad_usuario ? prioFromApi(i.prioridad_usuario) : null;
  return {
    id: i.id,
    num,
    code: `#${String(num).padStart(3, '0')}`,
    buildingId: i.building_id,
    roomId: i.estancia || null,
    title: i.titulo,
    description: i.descripcion,
    category: i.categoria || 'otros',
    userPriority: prio,
    reportedPriority: reported && reported !== prio ? reported : undefined,
    status: STATUS_FROM_API[i.estado] || 'abierta',
    worldPos: { x: i.pos_x ?? 0, y: i.pos_y ?? 0.05, z: i.pos_z ?? 0 },
    photo: null,
    reporterId: i.reported_by,
    reporter: i.reporter_nombre || 'Usuario',
    date: date(i.fecha_deteccion),
    affectedCount: i.afectados || 1,
    hasAffectedMe: false,
    technicalNotes: i.resolucion || '',
    estimatedCost: Number(i.coste_estimado) || 0,
    replies: []
  };
};

// Solo los campos que el técnico cambia desde la interfaz
export const incidentPatchToApi = (patch) => {
  const out = {};
  if (patch.status) out.estado = STATUS_TO_API[patch.status];
  if (patch.userPriority) out.prioridad = PRIO_TO_API[patch.userPriority];
  if ('technicalNotes' in patch) out.resolucion = patch.technicalNotes;
  if ('estimatedCost' in patch) out.coste_estimado = patch.estimatedCost;
  return out;
};
