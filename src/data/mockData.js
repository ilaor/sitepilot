// ============================================================
// SITEPILOT — Datos de demostración (en memoria)
// Universidad de Alicante · Campus de San Vicente del Raspeig
// Biblioteca General (b2): modelo de demo BUA con incidencias y notas técnicas.
// Resto: modelos generados desde los planos oficiales de SIGUA
// (public/models/<código>.glb y .json; ver data/sites.js).
// ============================================================

export const ENTITY = {
  name: 'Universidad de Alicante',
  short: 'UA',
  department: 'Servicio de Infraestructuras'
};

// Carpeta virtual con todos los edificios (no se edita ni se borra)
export const ALL_FOLDER = { id: 'todos', name: 'Todos los edificios', virtual: true };

export const INITIAL_FOLDERS = [
  { id: 'f1', name: 'Facultades', createdAt: '12/09/2026' },
  { id: 'f2', name: 'Escuelas', createdAt: '12/09/2026' },
  { id: 'f3', name: 'Aularios', createdAt: '12/09/2026' },
  { id: 'f4', name: 'Gobierno y servicios', createdAt: '14/09/2026' },
  { id: 'f5', name: 'Bibliotecas y cultura', createdAt: '14/09/2026' }
];

export const INITIAL_ARCHITECTS = [
  { id: 'arc1', name: 'Elena Gómez', role: 'Arquitecta', college: 'COACV-8821' },
  { id: 'arc2', name: 'Ana Martínez', role: 'Arquitecta técnica', college: 'COAAT-A-3482' },
  { id: 'arc3', name: 'Carlos Ruiz', role: 'Ingeniero de edificación', college: 'COAAT-A-2915' },
  { id: 'arc4', name: 'Marcos Sanchís', role: 'Ingeniero técnico industrial', college: 'COGITI-A-5104' },
  { id: 'arc5', name: 'Lucía Ferrer', role: 'Arquitecta', college: 'COACV-9140' },
  { id: 'arc6', name: 'Jorge Navarro', role: 'Ingeniero de edificación', college: 'COAAT-A-3377' }
];

// architectIds: uno o varios responsables técnicos por edificio
// modelKey: 'bua' (modelo de demo) o el código SIGUA del modelo en public/models
const b = (id, folderId, code, name, use, architectIds, floors, area, modelKey = code) => ({
  id, folderId, code, name, use, architectIds: [].concat(architectIds), floors, area, year: null, status: 'Operativo',
  modelKey, model: modelKey === 'bua' ? 'GLB · Draco' : 'GLB · SIGUA', modelUpdated: '08/12/2026'
});

export const INITIAL_BUILDINGS = [
  // Facultades
  b('b0007', 'f1', '0007', 'Facultad de Ciencias II', 'Docente / Laboratorios', 'arc4', 'PB + 4', 14027),
  b('b0008', 'f1', '0008', 'Facultad de Ciencias I', 'Laboratorios', 'arc4', 'S-1 + PB + 3', 6095),
  b('b0011', 'f1', '0011', 'Facultad de Derecho', 'Docente / Administrativo', ['arc1', 'arc5'], 'PB + 3', 19789),
  b('b0018', 'f1', '0018', 'Filosofía y Letras III', 'Docente', 'arc5', 'PB + 3', 5216),
  b('b0019', 'f1', '0019', 'Filosofía y Letras II', 'Docente', 'arc5', 'S-1 + PB + 2', 5975),
  b('b0020', 'f1', '0020', 'Filosofía y Letras I', 'Docente', 'arc5', 'PB + 3', 4913),
  b('b0026', 'f1', '0026', 'Facultad de Ciencias de la Salud', 'Docente / Laboratorios', 'arc6', 'PB + 1', 2278),
  b('b0031', 'f1', '0031', 'Ciencias Económicas y Empresariales', 'Docente / Administrativo', 'arc3', 'S-1 + PB + 2', 9439),
  b('b0034', 'f1', '0034', 'Ciencias Sociales', 'Docente', ['arc1', 'arc6'], 'S-1 + PB + 2', 8288),
  b('b0702', 'f1', '0702', 'Facultad de Educación', 'Docente', 'arc1', 'PB + 2', 14285),
  // Escuelas
  b('b0016', 'f2', '0016', 'Escuela Politécnica Superior I', 'Docente / Laboratorios', 'arc2', 'PB + 2', 3818),
  b('b0039', 'f2', '0039', 'Escuela Politécnica Superior IV', 'Docente / Laboratorios', ['arc2', 'arc6'], 'S-1 + PB + 2', 12211),
  b('b0038', 'f2', '0038', 'Óptica y Optometría', 'Docente / Clínica', 'arc6', 'S-1 + PB + 2', 8151),
  // Aularios
  b('b0025', 'f3', '0025', 'Aulario General I', 'Aulario', 'arc2', 'S-1 + PB + 3', 22420),
  b('b0030', 'f3', '0030', 'Aulario General II', 'Aulario', 'arc3', 'S-1 + PB + 2', 15689),
  b('b0041', 'f3', '0041', 'Ciencias VI · Aulario', 'Aulario', 'arc4', 'S-1 + PB + 1', 7510),
  // Gobierno y servicios
  b('b0028', 'f4', '0028', 'Rectorado y Servicios Generales', 'Administrativo', ['arc1', 'arc3'], 'S-1 + PB + 1', 11171),
  b('b0036', 'f4', '0036', 'Edificio Germán Bernácer', 'Administrativo / Investigación', 'arc3', 'S-1 + PB + 1', 7032),
  b('b0027', 'f4', '0027', 'Torre de Control', 'Servicios', 'arc4', 'S-1 + PB + 3', 1008),
  // Bibliotecas y cultura
  b('b2', 'f5', '0033', 'Biblioteca General', 'Biblioteca', ['arc2', 'arc4'], 'PB + 2', 15200, 'bua'),
  b('b0040', 'f5', '0040', 'Museo de la Universidad (MUA)', 'Cultural / Exposiciones', 'arc5', 'S-1 + PB + 1', 10999)
];

// Usuario final de la demo
export const CURRENT_USER_ID = 'u-javier';

export const CATEGORIES = [
  { id: 'electricidad', label: 'Electricidad' },
  { id: 'iluminacion', label: 'Iluminación' },
  { id: 'climatizacion', label: 'Climatización' },
  { id: 'fontaneria', label: 'Agua / Fontanería' },
  { id: 'carpinteria', label: 'Puertas y ventanas' },
  { id: 'mobiliario', label: 'Mobiliario' },
  { id: 'limpieza', label: 'Limpieza' },
  { id: 'otros', label: 'Otro' }
];

export const categoryLabel = (id) => (CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1]).label;

export const PRIORITIES = {
  alta: { id: 'alta', label: 'Alta', color: '#EF4444', level: 3 },
  media: { id: 'media', label: 'Media', color: '#F59E0B', level: 2 },
  baja: { id: 'baja', label: 'Baja', color: '#10B981', level: 1 }
};

export const STATUS = {
  abierta: { id: 'abierta', label: 'Recibida', color: '#2563EB' },
  en_proceso: { id: 'en_proceso', label: 'En proceso', color: '#F59E0B' },
  resuelta: { id: 'resuelta', label: 'Solucionada', color: '#10B981' }
};

const inc = (o) => ({
  affectedCount: 1,
  hasAffectedMe: false,
  photo: null,
  technicalNotes: '',
  estimatedCost: 0,
  replies: [],
  ...o,
  code: `#${String(o.num).padStart(3, '0')}`
});

export const INITIAL_INCIDENTS = [
  inc({
    id: '1', num: 1, buildingId: 'b2', roomId: 'pb-seminarios',
    title: 'Proyector sin imagen',
    description: 'El proyector del seminario enciende pero no muestra señal por HDMI ni por VGA. Afecta a todas las sesiones de la mañana.',
    category: 'electricidad', userPriority: 'alta', status: 'en_proceso',
    worldPos: { x: -44.2, y: 0.05, z: 25.6 },
    reporterId: CURRENT_USER_ID, reporter: 'Javier Pérez', date: '02/12/2026',
    affectedCount: 14, hasAffectedMe: true,
    technicalNotes: 'Revisar matriz HDMI en el armario del seminario. Posible fallo de la tarjeta de entrada.',
    estimatedCost: 180,
    replies: [{ author: 'Ana Martínez', role: 'Técnica responsable', date: '03/12/2026', text: 'Recibido. El jueves pasa el técnico audiovisual a revisar la matriz de señal.' }]
  }),
  inc({
    id: '2', num: 2, buildingId: 'b2', roomId: 'pb-hall',
    title: 'Fuga de agua junto a la fuente',
    description: 'Hay un charco permanente bajo la fuente del hall de entrada. El suelo resbala.',
    category: 'fontaneria', userPriority: 'alta', status: 'abierta',
    worldPos: { x: 26.4, y: 0.05, z: -8.2 },
    reporterId: 'u-2', reporter: 'Lucía Ferrer', date: '04/12/2026', affectedCount: 9
  }),
  inc({
    id: '3', num: 3, buildingId: 'b2', roomId: 'pb-lectura',
    title: 'Enchufes de la mesa 3 sin corriente',
    description: 'Ninguno de los cuatro enchufes de la mesa 3 funciona. El resto de la sala sí.',
    category: 'electricidad', userPriority: 'media', status: 'abierta',
    worldPos: { x: 9.6, y: 0.05, z: 23.8 },
    reporterId: 'u-3', reporter: 'Pablo Soler', date: '01/12/2026', affectedCount: 6,
    technicalNotes: 'Probable diferencial del circuito C4 disparado. Ver cuadro CE-S02.'
  }),
  inc({
    id: '4', num: 4, buildingId: 'b2', roomId: 'p1-pasillo',
    title: 'Fluorescente parpadeando',
    description: 'Una de las luminarias del pasillo de la primera planta parpadea constantemente desde hace una semana.',
    category: 'iluminacion', userPriority: 'baja', status: 'abierta',
    worldPos: { x: -4.8, y: 4.42, z: -6.4 },
    reporterId: CURRENT_USER_ID, reporter: 'Javier Pérez', date: '28/11/2026', affectedCount: 3
  }),
  inc({
    id: '5', num: 5, buildingId: 'b2', roomId: 'p1-hemeroteca',
    title: 'Aire acondicionado no enfría',
    description: 'La rejilla de la hemeroteca expulsa aire a temperatura ambiente. Por la tarde la sala supera los 28 °C.',
    category: 'climatizacion', userPriority: 'media', status: 'en_proceso',
    worldPos: { x: 30.2, y: 4.42, z: -22.6 },
    reporterId: 'u-4', reporter: 'Teresa Mora', date: '25/11/2026', affectedCount: 21,
    technicalNotes: 'Recarga de gas R-32 pendiente de pedido.', estimatedCost: 320
  }),
  inc({
    id: '6', num: 6, buildingId: 'b2', roomId: 'pb-aseos',
    title: 'Cisterna que no deja de correr',
    description: 'La cisterna del segundo inodoro de los aseos de la planta baja pierde agua continuamente.',
    category: 'fontaneria', userPriority: 'baja', status: 'resuelta',
    worldPos: { x: -49.6, y: 0.05, z: -10.2 },
    reporterId: CURRENT_USER_ID, reporter: 'Javier Pérez', date: '18/11/2026', affectedCount: 2,
    technicalNotes: 'Sustituido el mecanismo de descarga.', estimatedCost: 35,
    replies: [{ author: 'Ana Martínez', role: 'Técnica responsable', date: '20/11/2026', text: 'Mecanismo sustituido. Gracias por avisar.' }]
  }),
  inc({
    id: '7', num: 7, buildingId: 'b2', roomId: 'p2-este',
    title: 'Puerta de emergencia no cierra',
    description: 'La barra antipánico de la salida de emergencia de la segunda planta queda enganchada y la puerta no cierra sola.',
    category: 'carpinteria', userPriority: 'alta', status: 'abierta',
    worldPos: { x: 55.4, y: 10.39, z: -29.6 },
    reporterId: 'u-5', reporter: 'Rubén Llorca', date: '05/12/2026', affectedCount: 4
  }),
  inc({
    id: '8', num: 8, buildingId: 'b2', roomId: 'pb-porche',
    title: 'Banco roto en el porche',
    description: 'Un listón del banco del porche, junto a las columnas, está suelto y tiene astillas.',
    category: 'mobiliario', userPriority: 'baja', status: 'abierta',
    worldPos: { x: -30.4, y: 0.05, z: -26.2 },
    reporterId: 'u-6', reporter: 'Marta Gómez', date: '30/11/2026', affectedCount: 1
  }),
  inc({
    id: '9', num: 9, buildingId: 'b2', roomId: 'p2-oeste',
    title: 'Persiana atascada',
    description: 'La persiana de la tercera ventana no sube. Esa zona de la sala queda a oscuras.',
    category: 'carpinteria', userPriority: 'media', status: 'resuelta',
    worldPos: { x: -40.6, y: 10.39, z: -24.8 },
    reporterId: 'u-7', reporter: 'Iván Lara', date: '20/11/2026', affectedCount: 5,
    technicalNotes: 'Cinta sustituida.', estimatedCost: 25
  })
];

// Notas técnicas por estancia. Clave: `${buildingId}:${roomId}`
export const INITIAL_ROOM_NOTES = {
  'b2:pb-seminarios': {
    walls: 'Ladrillo cerámico 11,5 cm + enlucido de yeso, pintura plástica',
    floor: 'Terrazo 40×40',
    ceiling: 'Falso techo registrable 60×60, h = 2,40 m',
    sockets: '12',
    circuit: 'C2 / C3 · Cuadro CE-A14',
    hvac: 'Fancoil de techo FC-14 (2,8 kW)',
    plumbing: '', waterPoints: '', drains: '', shutoff: '', pipes: '', hotWater: '',
    notes: 'Bajo la tarima discurre una canaleta con datos y corriente para la mesa del profesor.',
    points: [
      { id: 'p1', type: 'cuadro', label: 'CE-A14', pos: { x: -50.2, y: 1.4, z: 19.6 } },
      { id: 'p2', type: 'enchufe', label: 'Tarima profesor', pos: { x: -44.0, y: 0.3, z: 29.2 } },
      { id: 'p3', type: 'clima', label: 'FC-14', pos: { x: -41.4, y: 2.2, z: 22.4 } }
    ],
    updatedAt: '27/11/2026'
  },
  'b2:pb-mediateca': {
    walls: 'Tabique de placa de yeso laminado con aislamiento acústico',
    floor: 'Moqueta técnica en losetas',
    ceiling: 'Losa vista pintada, instalaciones colgadas',
    sockets: '24',
    circuit: 'C1–C6 · Cuadro CE-M01',
    hvac: 'Climatización por conductos + rejillas lineales',
    plumbing: 'Fregadero en el office de préstamo de equipos',
    waterPoints: '2',
    drains: 'Sifón del fregadero + sumidero en el office',
    shutoff: 'Llave junto a la puerta del office (LL-M01)',
    pipes: 'Multicapa PEX-AL-PEX Ø20 / desagüe PP',
    hotWater: 'No',
    notes: '',
    points: [
      { id: 'p4', type: 'cuadro', label: 'CE-M01', pos: { x: 36.2, y: 1.4, z: 1.2 } },
      { id: 'p5', type: 'agua', label: 'LL-M01', pos: { x: 46.6, y: 0.4, z: 13.4 } }
    ],
    updatedAt: '21/11/2026'
  }
};

export const USER_PROFILES = {
  ENTITY: { name: 'Servicio de Infraestructuras', detail: 'Universidad de Alicante', avatar: '/1.png' },
  ARCHITECT: { name: 'Ana Martínez', detail: 'Arquitecta técnica · COAAT-A-3482', avatar: '/2.png' },
  STUDENT: { name: 'Javier Pérez', detail: 'Estudiante · Ing. Multimedia', avatar: '/3.png' }
};

export const ARCHITECT_ID = 'arc2';
