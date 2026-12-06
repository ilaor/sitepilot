// ============================================================
// SITEPILOT — Datos de demostración (en memoria)
// Universidad de Alicante · Campus de San Vicente del Raspeig
// Todos los edificios comparten de momento el mismo modelo 3D
// (planta baja del edificio 0033) a efectos de demo.
// ============================================================

export const ENTITY = {
  name: 'Universidad de Alicante',
  short: 'UA',
  department: 'Servicio de Infraestructuras'
};

export const INITIAL_FOLDERS = [
  { id: 'f1', name: 'Facultad Ciencias', createdAt: '12/09/2026' },
  { id: 'f2', name: 'Economía', createdAt: '12/09/2026' },
  { id: 'f3', name: 'Bibliotecas', createdAt: '14/09/2026' }
];

export const INITIAL_ARCHITECTS = [
  { id: 'arc1', name: 'Elena Gómez', role: 'Arquitecta', college: 'COACV-8821' },
  { id: 'arc2', name: 'Ana Martínez', role: 'Arquitecta técnica', college: 'COAAT-A-3482' },
  { id: 'arc3', name: 'Carlos Ruiz', role: 'Ingeniero de edificación', college: 'COAAT-A-2915' },
  { id: 'arc4', name: 'Marcos Sanchís', role: 'Ingeniero técnico industrial', college: 'COGITI-A-5104' }
];

// architectIds: uno o varios responsables técnicos por edificio
const b = (id, folderId, code, name, use, architectIds, floors, area, year, status = 'Operativo') => ({
  id, folderId, code, name, use, architectIds: [].concat(architectIds), floors, area, year, status,
  model: 'GLB · Draco', modelUpdated: '28/11/2026'
});

export const INITIAL_BUILDINGS = [
  b('b2', 'f1', '0024', 'Politécnica IV', 'Docente / Laboratorios', ['arc2', 'arc4'], 'PB + 3', 12450, 2006),
  b('b4', 'f1', '0005', 'Facultad de Ciencias I', 'Laboratorios', 'arc4', 'S-1 + PB + 2', 18600, 1994, 'En obras'),
  b('b7', 'f1', '0006', 'Facultad de Ciencias II', 'Docente', 'arc3', 'PB + 2', 9800, 1998),
  b('b8', 'f1', '0007', 'Facultad de Ciencias III', 'Investigación', 'arc4', 'PB + 3', 11200, 2004),
  b('b3', 'f1', '0012', 'Aulario II', 'Aulario', 'arc3', 'PB + 2', 8900, 2001),
  b('b6', 'f2', '0008', 'Germán Bernácer', 'Económicas y Empresariales', 'arc3', 'PB + 2', 9750, 1999),
  b('b9', 'f2', '0009', 'Facultad de Económicas', 'Docente / Administrativo', ['arc1', 'arc3'], 'PB + 3', 14300, 1997),
  b('b5', 'f2', '0011', 'Aulario I', 'Aulario', 'arc2', 'PB + 1', 7100, 1996),
  b('b1', 'f3', '0017', 'Biblioteca General', 'Biblioteca', 'arc1', 'S-1 + PB + 3', 15200, 1998),
  b('b10', 'f3', '0033', 'Biblioteca de Ciencias', 'Biblioteca / Sala de estudio', 'arc2', 'PB', 4300, 2009)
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
    id: '1', num: 1, buildingId: 'b2', roomId: 'r04',
    title: 'Proyector sin imagen',
    description: 'El proyector del techo enciende pero no muestra señal por HDMI ni por VGA. Afecta a todas las clases de la mañana.',
    category: 'electricidad', userPriority: 'alta', status: 'en_proceso',
    worldPos: { x: -48.6, y: 0.05, z: -8.4 },
    reporterId: CURRENT_USER_ID, reporter: 'Javier Pérez', date: '02/12/2026',
    affectedCount: 14, hasAffectedMe: true,
    technicalNotes: 'Revisar matriz HDMI en el armario del aula. Posible fallo de la tarjeta de entrada.',
    estimatedCost: 180,
    replies: [{ author: 'Ana Martínez', role: 'Técnica responsable', date: '03/12/2026', text: 'Recibido. El jueves pasa el técnico audiovisual a revisar la matriz de señal.' }]
  }),
  inc({
    id: '2', num: 2, buildingId: 'b2', roomId: 'r03',
    title: 'Fuga de agua junto a la fuente',
    description: 'Hay un charco permanente bajo la fuente del hall. El suelo resbala.',
    category: 'fontaneria', userPriority: 'alta', status: 'abierta',
    worldPos: { x: -6.2, y: 0.05, z: 1.8 },
    reporterId: 'u-2', reporter: 'Lucía Ferrer', date: '04/12/2026', affectedCount: 9
  }),
  inc({
    id: '3', num: 3, buildingId: 'b2', roomId: 'r12',
    title: 'Enchufes de la bancada 3 sin corriente',
    description: 'Ninguno de los cuatro enchufes de la bancada 3 funciona. El resto del laboratorio sí.',
    category: 'electricidad', userPriority: 'media', status: 'abierta',
    worldPos: { x: 34.2, y: 0.05, z: -4.1 },
    reporterId: 'u-3', reporter: 'Pablo Soler', date: '01/12/2026', affectedCount: 6,
    technicalNotes: 'Probable diferencial del circuito C4 disparado. Ver cuadro CE-L21.'
  }),
  inc({
    id: '4', num: 4, buildingId: 'b2', roomId: 'r02',
    title: 'Fluorescente parpadeando',
    description: 'Una de las luminarias de la galería parpadea constantemente desde hace una semana.',
    category: 'iluminacion', userPriority: 'baja', status: 'abierta',
    worldPos: { x: -12.5, y: 0.05, z: -17.2 },
    reporterId: CURRENT_USER_ID, reporter: 'Javier Pérez', date: '28/11/2026', affectedCount: 3
  }),
  inc({
    id: '5', num: 5, buildingId: 'b2', roomId: 'r08',
    title: 'Aire acondicionado no enfría',
    description: 'El split de la cafetería expulsa aire a temperatura ambiente. Por la tarde la sala supera los 28 °C.',
    category: 'climatizacion', userPriority: 'media', status: 'en_proceso',
    worldPos: { x: -64.8, y: 0.05, z: 14.9 },
    reporterId: 'u-4', reporter: 'Teresa Mora', date: '25/11/2026', affectedCount: 21,
    technicalNotes: 'Recarga de gas R-32 pendiente de pedido.', estimatedCost: 320
  }),
  inc({
    id: '6', num: 6, buildingId: 'b2', roomId: 'r06',
    title: 'Cisterna que no deja de correr',
    description: 'La cisterna del segundo inodoro pierde agua continuamente.',
    category: 'fontaneria', userPriority: 'baja', status: 'resuelta',
    worldPos: { x: -66.4, y: 0.05, z: 2.2 },
    reporterId: CURRENT_USER_ID, reporter: 'Javier Pérez', date: '18/11/2026', affectedCount: 2,
    technicalNotes: 'Sustituido el mecanismo de descarga.', estimatedCost: 35,
    replies: [{ author: 'Ana Martínez', role: 'Técnica responsable', date: '20/11/2026', text: 'Mecanismo sustituido. Gracias por avisar.' }]
  }),
  inc({
    id: '7', num: 7, buildingId: 'b2', roomId: 'r13',
    title: 'Puerta de emergencia no cierra',
    description: 'La barra antipánico de la salida del laboratorio queda enganchada y la puerta no cierra sola.',
    category: 'carpinteria', userPriority: 'alta', status: 'abierta',
    worldPos: { x: 51.4, y: 0.05, z: 2.6 },
    reporterId: 'u-5', reporter: 'Rubén Llorca', date: '05/12/2026', affectedCount: 4
  }),
  inc({
    id: '8', num: 8, buildingId: 'b2', roomId: 'r10',
    title: 'Banco roto en el corredor',
    description: 'Un listón del banco junto a la entrada sur está suelto y tiene astillas.',
    category: 'mobiliario', userPriority: 'baja', status: 'abierta',
    worldPos: { x: 8.4, y: 0.05, z: 15.6 },
    reporterId: 'u-6', reporter: 'Marta Gómez', date: '30/11/2026', affectedCount: 1
  }),
  inc({
    id: '9', num: 9, buildingId: 'b2', roomId: 'r01',
    title: 'Persiana atascada',
    description: 'La persiana de la tercera ventana no sube. El aula queda a oscuras en ese lado.',
    category: 'carpinteria', userPriority: 'media', status: 'resuelta',
    worldPos: { x: -58.2, y: 0.05, z: -22.4 },
    reporterId: 'u-7', reporter: 'Iván Lara', date: '20/11/2026', affectedCount: 5,
    technicalNotes: 'Cinta sustituida.', estimatedCost: 25
  })
];

// Notas técnicas por estancia. Clave: `${buildingId}:${roomId}`
export const INITIAL_ROOM_NOTES = {
  'b2:r04': {
    walls: 'Ladrillo cerámico 11,5 cm + enlucido de yeso, pintura plástica',
    floor: 'Terrazo 40×40',
    ceiling: 'Falso techo registrable 60×60, h = 3,10 m',
    sockets: '12',
    circuit: 'C2 / C3 · Cuadro CE-A14',
    hvac: 'Fancoil de techo FC-14 (2,8 kW)',
    plumbing: '', waterPoints: '', drains: '', shutoff: '', pipes: '', hotWater: '',
    notes: 'Bajo la tarima discurre una canaleta con datos y corriente para la mesa del profesor.',
    points: [
      { id: 'p1', type: 'cuadro', label: 'CE-A14', pos: { x: -42.4, y: 1.4, z: -10.6 } },
      { id: 'p2', type: 'enchufe', label: 'Tarima profesor', pos: { x: -44.6, y: 0.3, z: -6.0 } },
      { id: 'p3', type: 'clima', label: 'FC-14', pos: { x: -48.6, y: 3.2, z: -8.2 } }
    ],
    updatedAt: '27/11/2026'
  },
  'b2:r12': {
    walls: 'Panel sándwich lacado en blanco (laboratorio)',
    floor: 'Vinílico conductivo en rollo',
    ceiling: 'Losa vista pintada, instalaciones colgadas',
    sockets: '24',
    circuit: 'C1–C6 · Cuadro CE-L21',
    hvac: 'Extracción forzada + rejillas de impulsión',
    plumbing: 'Toma de agua y desagüe en cada bancada',
    waterPoints: '8',
    drains: '8 sifones de bancada + sumidero central',
    shutoff: 'Llave general junto a la puerta norte (LL-L21)',
    pipes: 'Multicapa PEX-AL-PEX Ø20 / desagüe PP',
    hotWater: 'No',
    notes: '',
    points: [
      { id: 'p4', type: 'cuadro', label: 'CE-L21', pos: { x: 28.6, y: 1.4, z: -12.2 } },
      { id: 'p5', type: 'agua', label: 'Llave general bancadas', pos: { x: 29.4, y: 0.4, z: 3.8 } }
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
