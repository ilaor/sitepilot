# CLAUDE.md — Contexto Integral del Proyecto SitePilot (DevPilot)

Este documento define la identidad, arquitectura de producto, estado de desarrollo, línea visual y estrategia de comunicación de **SitePilot** y su equipo creador, **DevPilot**. Utilízalo como fuente única de verdad para generar código, guiones de vídeo, copys para redes sociales, artículos SEO o documentación técnica.

---

## 1. Qué es SitePilot (Propuesta de Valor)

**SitePilot** es una **webapp de gestión de mantenimiento e incidencias en edificios públicos o grupos de edificios ya construidos** (campus universitarios, ayuntamientos, hospitales, complejos institucionales) mediante un **gemelo digital 3D interactivo**.

### El caso de uso principal (Físico $\rightarrow$ Digital con Códigos QR)
1. **Despliegue físico:** Las entidades asociadas (ej. Universidad de Alicante o un Ayuntamiento) colocan **códigos QR en puntos visibles** de sus edificios (pasillos, aulas, entradas, zonas comunes).
2. **Reporte ciudadano / estudiantil:** Cualquier alumno, trabajador o ciudadano de a pie escanea el QR con su móvil, accede directamente al modelo 3D del edificio en el navegador (sin instalar apps) y **marca sobre el espacio 3D el punto exacto donde ocurre un desperfecto** (ej. un aire acondicionado roto, una fuga de agua, un enchufe quemado o una luminaria fundida).
3. **Ventaja competitiva clave:** A diferencia de los buzones de quejas tradicionales basados en texto, formularios genéricos o correos dispersos, **SitePilot localiza cada incidencia con precisión espacial sobre el modelo 3D** (edificio, planta, habitación y coordenadas exactas), eliminando ambigüedades para los equipos de mantenimiento.

---

## 2. Arquitectura de Roles y Flujo de Trabajo (3 Niveles)

La plataforma opera bajo una jerarquía estricta de **3 roles** de mayor a menor alcance:

### Nivel 1: Entidad / Administrador Institucional (Ej. Universidad de Alicante, Ayuntamiento)
* **Alcance:** Visión global de **todos los edificios** pertenecientes a la institución.
* **Funciones:**
  * Dar de alta, editar o gestionar el catálogo de edificios del campus o municipio.
  * Asignar o reasignar **Arquitectos / Técnicos responsables** a cada edificio individual.
  * Supervisar métricas globales (total de incidencias abiertas/resueltas, tiempos de respuesta y estado general por inmueble).

### Nivel 2: Arquitecto / Técnico Responsable (Ej. Gestor asignado al *Edificio Politécnica IV*)
* **Alcance:** Gestión individual de los **edificios concretos** que tiene asignados o ha proyectado.
* **Funciones actuales:**
  * Subir y mantener actualizado el modelo 3D del edificio.
  * Visualizar sobre el gemelo 3D todas las incidencias reportadas por los usuarios en su edificio.
  * Gestionar el ciclo de vida de cada ticket (*Abierta $\rightarrow$ En proceso $\rightarrow$ Resuelta*), asignar prioridades, añadir notas de reparación y estimar costes.
* **Nueva funcionalidad en desarrollo / integración (Capa Técnica de Espacios):**
  * Se está integrando un apartado específico para que el arquitecto/técnico pueda **añadir notas técnicas estructuradas sobre zonas o habitaciones concretas del modelo 3D** (ej. tipo de materiales de construcción, ubicación de enchufes y cuadros eléctricos, trazado de tuberías, especificaciones de climatización o detalles útiles para futuras reformas y mantenimiento preventivo).

### Nivel 3: Usuario Final (Alumnos, personal del centro o ciudadanos)
* **Alcance:** Consulta y reporte sobre el edificio que está utilizando en ese momento.
* **Funciones:**
  * Acceder vía web o escaneando el código QR del edificio.
  * Navegar por el visor 3D por plantas, pinchar en la sala o punto exacto del desperfecto y enviar una incidencia con categoría, descripción y fotografía.
  * Consultar incidencias ya abiertas por otros usuarios en ese mismo punto y pulsar **«+1 Me afecta también»** para evitar duplicados y priorizar averías.
  * Hacer seguimiento en tiempo real del estado de sus reportes.

---

## 3. Contexto de Desarrollador y Web Corporativa (`sitepilot.site`)

* **Equipo creador:** **DevPilot**, equipo de 5 estudiantes de Ingeniería Multimedia de la Universidad de Alicante integrado por **Javier, Iván, Pablo, Teresa y Rubén**.
* **Contexto académico:** Proyecto desarrollado bajo la metodología **ABP (Aprendizaje Basado en Proyectos)**, operando como una startup real con estatutos internos, reparto de roles técnicos y validación de mercado con profesionales del sector.
* **Web corporativa / desarrollador:** `https://sitepilot.site` (y landing de equipo `https://sitepilot.site/devpilot/`).
* **Contacto oficial:** `devpilot10@gmail.com`
* **Lemas y mensajes clave de marca:**
  * *"Aprendemos construyendo un producto real."*
  * *"Un solo modelo para toda la información técnica del edificio."*
  * *"Visualiza, analiza y gestiona sin salir del modelo."*
  * *"Gestiona espacios, no papeles."*

---

## 4. Stack Tecnológico y Estado Actual del Proyecto

* **Frontend:** React, Vite, Tailwind CSS (en este repo solo como reset `@tailwind base`; el estilo real vive en `src/styles/sitepilot.css`), visualización 3D en navegador con Three.js. Detalle completo del prototipo en la sección 8.
* **Backend y Datos:** Base de datos relacional (PostgreSQL) con modelado espacial de incidencias y control de acceso por roles; despliegue en Vercel.
* **Asistente IA:** **BIMO**, chatbot integrado para consultas sobre incidencias, historial y documentación técnica del edificio.
* **Estado de madurez (Previo al Hito 1):**
  * **Operativo / Desarrollado:** Núcleo del backend, primera versión funcional del chatbot BIMO, estructura web y ecosistemas de redes/SEO activos.
  * **En fase de pulido:** Interfaz frontend (mockups navegables refinando UX/UI antes de cierre de hito).
  * **En fase de investigación (I+D):** Optimización de renderizado 3D web con **Three.js**, modelado 3D de edificios reales de la Universidad de Alicante (ej. *Politécnica IV*), gestión documental asistida por IA y el módulo de anotaciones técnicas por habitación para arquitectos.

---

## 5. Identidad Visual, Tipografía y Mascota (BIMO)

### Paleta de Color Oficial
* **Fondo principal:** Blanco puro (`#FFFFFF`) y gris técnico muy claro (`#F8FAFC`) con **trama de cuadrícula arquitectónica / plano técnico** muy sutil en gris (`#E2E8F0` / `#E5E7EB`) como textura de fondo en piezas gráficas.
* **Color primario de marca (Acento):** Azul corporativo / cobalto (`#2563EB` / `rgb(55, 80, 160)`). Se usa para resaltar palabras clave en titulares, botones de acción y tarjetas destacadas.
* **Color de contraste / Tipografía:** Negro profundo / Azul noche muy oscuro (`#0F172A` / `#0D1B3D`).
* **Colores semánticos de incidencias:** Rojo (`#EF4444` - Alta/Abierta), Ámbar (`#F59E0B` - Media/En proceso), Verde Esmeralda (`#10B981` - Resuelta), Azul (`#3B82F6` - Informativa).

### Logotipo y Tipografía
* **Isotipo:** Un galón / flecha geométrica gruesa en negro puro apuntando hacia la izquierda (evoca un rincón arquitectónico, cursor espacial o tejado minimalista), acompañado del wordmark **SitePilot** en sans-serif geométrica bold.
* **Tipografía en redes y web:**
  * **Titulares de impacto (Instagram/Reels):** Sans-serif condensada, muy gruesa y en **MAYÚSCULAS** (estilo *Impact / Anton / Bebas Neue / Plus Jakarta Sans ExtraBold* con interlineado apretado). Siempre combinan texto en negro con **1 o 2 palabras clave en azul `#2563EB`** (ej. *"GESTIONA **ESPACIOS**, NO PAPELES"*).
  * **Cuerpo e interfaz:** Sans-serif geométrica limpia (*Plus Jakarta Sans* / *Poppins*).

### La Mascota: BIMO
* **Quién es:** El asistente inteligente integrado en SitePilot.
* **Apariencia visual:** Cabeza de robot minimalista y amigable en blanco y negro, con visor oscuro redondeado, dos ojos blancos expresivos en forma de arco/óvalo sonriente y auriculares/orejeras blancas a los lados.
* **Personalidad:** Cercano, resolutivo, ágil y técnico sin ser pedante. Sirve para humanizar la herramienta en vídeos introductorios y historias destacadas.

---

## 6. Ecosistema de Redes Sociales y Estilo de Contenido

### Enlaces y Usuarios Oficiales (¡No confundir los handles!)
* **Instagram:** `https://www.instagram.com/sitepilotabp/` — **`@sitepilotabp`**
* **TikTok:** `https://www.tiktok.com/@sitepilot` — **`@sitepilot`**
* **X (Twitter):** `https://x.com/sitepilott` — **`@sitepilott`** (con doble `t` al final)

### Análisis Detallado de Instagram (`@sitepilotabp`)
* **Estética del Feed:** Muy limpia, minimalista y coherente. Alterna carruseles sobre fondo blanco con cuadrícula arquitectónica (tipografía negra + acentos azules) con portadas de Reels en azul corporativo sólido (`#2563EB`) con tipografía blanca y capturas de interfaz.
* **Historias Destacadas (Highlights):** Círculos blancos con borde fino negro y texto centrado en mayúsculas negras: **`BIMO`**, **`RRSS`**, **`WEB`**.
* **Tono y Formalidad:** **Profesional-cercano (tuteo técnico)**. Habla de tú al usuario/arquitecto con seguridad y claridad, evitando tanto el lenguaje burocrático aburrido como el humor infantil o los memes forzados.
* **Nivel de "Dopamina" y Ritmo de los Vídeos (Reels y TikTok):**
  * **Ritmo:** Medio-alto (estilo *SaaS / PropTech showcase* moderno, dinámico pero limpio; nada de edición caótica).
  * **Duración:** 15 a 30 segundos.
  * **Estructura:** Gancho visual y textual en los primeros 2 segundos + grabación de pantalla real mostrando clics, zoom en el modelo 3D, cambio de plantas o escaneo QR + cierre con el resultado (*"Del modelo 3D a incidencia resuelta"*).
  * **Regla de oro:** Centrarse **100 % en enseñar la herramienta funcionando**, no en vídeos teóricos hablando sobre qué es el mantenimiento.

### Diferenciación por Canal
1. **Instagram (`@sitepilotabp`):** Escaparate principal de marca. Carruseles explicativos (los 3 roles, fichas técnicas, flujo QR), Reels demostrando interfaz y Stories interactivas (encuestas de validación UI).
2. **TikTok (`@sitepilot`):** Vídeos cortos y directos (15-25s) mostrando recorridos por el visor 3D, cómo un alumno reporta un fallo en segundos y transiciones móvil $\rightarrow$ escritorio.
3. **X (`@sitepilott`):** Bitácora técnica inmediata para desarrolladores, arquitectos y perfiles tech. Se publican *changelogs* (`v0.1`, `v0.2`), nuevas *features* al instante sin necesidad de piezas visuales elaboradas, decisiones de arquitectura (Three.js, PostgreSQL, IA) y enlaces al blog SEO.

---

## 7. Directrices y Guardrails para Claude

* **Enfoque de producto actualizado:** Presenta siempre SitePilot como una **plataforma de gestión de incidencias y mantenimiento en edificios públicos/institucionales mediante gemelos 3D y códigos QR** (no lo limites únicamente a auditorías de accesibilidad, que fue un enfoque inicial ya superado).
* **Respeto exacto a los usuarios de redes:** Verifica siempre que usas `@sitepilotabp` para Instagram, `@sitepilot` para TikTok y `@sitepilott` para X.
* **Estilo de redacción:** Directo, concreto y orientado a producto. Evita introducciones vacías o adjetivos genéricos; prioriza describir acciones reales dentro de la plataforma (ej. *"pinchar sobre el Aula 0.14 en el 3D"* en lugar de *"una experiencia innovadora e inmersiva"*).
---

## 8. Este repositorio: prototipo navegable (`mockups`)

Prototipo frontend **sin backend** (todo el estado vive en memoria, React Context) desplegado en **Vercel** desde `main` del repo `ilaor/sitepilot`. Sirve para validar UX/UI de los tres roles antes del Hito 1. Cada `push` a `main` redepliega automáticamente.

### 8.1 Cómo ejecutarlo
* `npm install` · `npm run dev` (puerto 3000) · `npm run build` (salida en `dist/`).
* `vercel.json` reescribe todas las rutas a `index.html` (SPA).
* **Parámetros de URL** (se mantienen sincronizados con el rol activo):
  * `?rol=usuario|arquitecto|entidad` — vista inicial (por defecto `usuario`).
  * `&edificio=<id>` — edificio de la vista usuario (p. ej. `b2`). **Es el enlace que codifica el QR** de cada edificio.
* Selector **«Demo +»** (abajo a la izquierda): cambia de rol y restablece los datos. Solo existe para presentar; se oculta cuando hay una ventana abierta.

### 8.2 Estructura de archivos
```
src/
  App.jsx                    Intro de marca + vista según rol + DemoSwitch + avisos
  main.jsx / index.css       Entrada; index.css importa styles/sitepilot.css + @tailwind base
  styles/sitepilot.css       SISTEMA VISUAL COMPLETO (tokens, componentes, responsive)
  context/AppContext.jsx     Estado global y acciones (incidencias, carpetas, edificios, notas técnicas)
  data/mockData.js           Carpetas, edificios, arquitectos, incidencias, notas técnicas, perfiles, categorías, prioridades, estados
  data/rooms.js              Estancias del modelo (rectángulos en coordenadas de mundo) + tipos de punto técnico
  lib/modelCache.js          Carga ÚNICA del GLB Draco compartida por todos los visores (+ progreso para la intro)
  lib/qrPdf.js               Generación del cartel QR A5 en PDF (qrcode + jsPDF con import diferido)
  lib/plaque3d.js            Placa QR para impresión 3D multicolor: geometría por color + exportación 3MF y STL (zip)
  components/PlaquePreview.jsx  Vista previa 3D orbitable de la placa
  components/ThreeBimViewer.jsx  Visor 3D/2D reutilizable (API imperativa flyTo/reset)
  components/Logo.jsx        ChevronMark (isotipo SVG), Spinner (preloader), LogoIntro, LogoTab
  components/ui.jsx          Sheet (ventana modal), ProfileMenu, PriorityTag, StatusTag, Semaforo, ToastStack, DemoSwitch
  views/StudentPortal.jsx    Vista usuario final
  views/ArchitectViewer.jsx  Vista arquitecto / técnico
  views/EntityDashboard.jsx  Vista entidad
public/
  model_draco.glb            Modelo 3D (planta baja del edificio 0033, ~3,4 MB comprimido con Draco)
  draco/                     Decodificador Draco (wasm) servido estático
  logo.png / favicon.png     Wordmark y isotipo
  1.png · 2.png · 3.png      Avatares de perfil: 1 = Entidad (negro), 2 = Arquitecto (azul), 3 = Usuario (gris)
antiguo/                     Mockup anterior en HTML/JS plano (solo referencia, no se despliega)
```

### 8.3 Sistema visual (reglas que hay que respetar)
* **Minimal, técnico, de plano.** Fondo blanco con retícula azul muy tenue (`.grid-bg`), líneas finas de 1 px en tinta.
* **Paleta reducida, sin grises decorativos:** blanco `#FFFFFF` / `#F8FAFC`, tinta `#0F172A`, azul `#2563EB` (acento, etiquetas, retícula) y semáforo solo para estado/prioridad (`#EF4444`, `#F59E0B`, `#10B981`). Texto secundario = tinta al 70 % o azul en mono; no introducir slate/gray.
* **Nada redondeado:** `border-radius: 0` global (forzado en `*`). Botones, inputs, chips, avatares y ventanas son rectangulares.
* **Tipografía:** Plus Jakarta Sans (interfaz, títulos en mayúscula con 1–2 palabras en azul) + JetBrains Mono para etiquetas técnicas (`.label`, `.mono`: mayúsculas, tracking amplio, 10–11 px).
* **Sombras planas** desplazadas (`6px 6px 0`), nunca difuminadas. Marcas de cota en esquinas (`.ticks`).
* **Sin emojis** en ningún texto de la interfaz. Iconos solo de `lucide-react` con trazo fino (1.25–1.75).
* **Preloader:** cualquier carga muestra `<Spinner />` = el isotipo (favicon) girando.
* **Logo:** intro a pantalla completa (`LogoIntro`) que recrea la animación de referencia (el galón entra girando, se desplaza a la izquierda y descubre el wordmark) y espera a que cargue el modelo. Después queda en `LogoTab`: pestaña blanca que cuelga del borde superior izquierdo; al primer gesto sobre el 3D se reduce al isotipo (pulsarla alterna). En vistas con barra superior y pantallas estrechas va siempre en isotipo.
* **Ventanas** (`Sheet`): grandes en escritorio, pantalla completa en móvil (≤ 640 px), cabecera con índice mono (`02 / NUEVA INCIDENCIA`), pie con acciones.
* **Responsive:** la vista usuario se diseña primero para móvil (llegan por QR). Breakpoints: 1100, 860 (panel lateral del arquitecto pasa abajo y es plegable), 640 (ventanas a pantalla completa).

### 8.4 Visor 3D (`ThreeBimViewer`)
* Escena blanca + retícula, luz hemisférica azulada. **Coronación de muros en tinta y paramentos blancos** (colores por vértice calculados al cargar según la normal): en 3D se leen los muros y en 2D sale un plano de arquitectura real.
* **Modo 2D funcional:** cámara ortográfica cenital sobre el mismo modelo (norte arriba), con paneo y zoom. Disponible en arquitecto y entidad (`allow2D`), no en usuario.
* **Pines anclados:** posición recalculada cada frame escribiendo `transform` directamente en el DOM (sin re-render de React) y con el **pie del pin exactamente sobre el punto 3D**. Antes se dispersaban por estado obsoleto, renders a 60 fps y posiciones fuera del modelo.
* **Clic vs. arrastre:** solo cuenta como clic si el puntero se mueve menos de 6 px (orbitar no crea incidencias). El raycast devuelve `worldPos` y la estancia (`room`) en la que cae.
* API: `ref.current.flyTo(pos, { distance, zoom, duration })`, `ref.current.reset()`. Encuadre inicial adaptado a pantallas verticales (mira a lo largo del eje largo del edificio).
* Props clave: `incidents`, `pinColor`, `pinMuted`, `onSelectIncident`, `onPick`, `rooms`, `roomsInteractive`, `selectedRoomId`, `documentedRoomIds`, `annotations`, `tempMarker`, `viewMode`/`onViewModeChange`, `onInteract`.

### 8.5 Modelo y estancias
* `model_draco.glb` es **una única malla extruida desde un SVG de planta** (`0033pb.svg`): no contiene habitaciones ni metadatos IFC. Mide ~150 × 55 m y 4,4 m de alto; tras normalizar queda centrado en XZ con el suelo en y = 0 (−z = norte).
* Por eso las **estancias se definen a mano** en `src/data/rooms.js` como rectángulos `[x0, z0, x1, z1]` (15 estancias: aulas, laboratorios, hall, galerías, aseos, cafetería, escalera, etc.). Se dibujan como volúmenes invisibles que se iluminan en azul al pasar el ratón o seleccionarlas.
* Todos los edificios de la demo usan este mismo modelo.
* **Camino a producción (investigado):** el formato estándar para esto es **IFC**, donde cada habitación es un `IfcSpace` con geometría, nombre y propiedades. Con **That Open Engine** (antes IFC.js: `web-ifc` + `@thatopen/components`) se puede cargar el IFC en el navegador sobre Three.js, obtener los `IfcSpace` automáticamente (hover/selección por espacio, sin dibujarlos a mano) y leer sus `Pset`. Alternativas: xeokit (visor BIM web) o exportar desde Revit/ArchiCAD a GLB conservando un nodo por espacio. El resto de la UI (notas por estancia, puntos técnicos) no cambia: solo hay que sustituir `ROOMS` por los espacios del modelo.

### 8.6 Vistas

**Usuario final (`StudentPortal`)** — solo el visor a pantalla completa, sin barras laterales ni buscadores.
* Arriba izquierda: `LogoTab` + etiqueta mono del edificio. Arriba derecha: botón **Mis incidencias** (con contador) + avatar (3.png) que despliega hacia abajo el icono de **ajustes** (todavía sin función).
* Al tocar el modelo: el visor **hace zoom al punto**, aparece una mira sobre él y se abre la **ventana grande de alta**: categoría (8 tarjetas con icono), título, detalles, «¿Cuánto te afecta?» (baja/media/alta = semáforo), foto (cámara o galería). Columna lateral con la ubicación detectada (edificio, planta, estancia, coordenadas), mini plano de situación y **incidencias ya abiertas en esa estancia con «+1 Me afecta también»** para evitar duplicados.
* Al enviar: pantalla de confirmación (marca animada, código `#0NN`, estancia) con accesos a «Ver mis incidencias» o «Volver al modelo». El pin nuevo aparece en el modelo.
* Pulsar un pin existente abre su ficha rápida con +1.
* **Mis incidencias:** ventana que ocupa casi toda la pantalla; pestañas Reportadas / Me afectan; lista con código, título y descripción; al pulsar, detalle con datos, foto, seguimiento (Recibida → En proceso → Solucionada), respuesta del técnico y «Ver en el modelo».

**Arquitecto / técnico (`ArchitectViewer`)** — barra superior (selector de sus edificios, resumen del semáforo de pendientes, avatar 2.png), visor con conmutador 3D/2D y panel lateral con dos pestañas:
* **Incidencias:** lista + espacio sincronizados (pulsar en la lista vuela al pin y al revés). Filtros por **prioridad de los usuarios (semáforo)** y por estado (Pendientes / Solucionadas / Todas). Pines coloreados por prioridad; las solucionadas se ven en verde hueco. Cada ficha permite notas de reparación, coste estimado, estado de trabajo (Nueva / En curso) y **marcar como solucionada** (o reabrir).
* **Capa técnica** (anotaciones por estancia): las estancias se iluminan al pasar el ratón; al pulsar una se abre su ficha técnica estructurada: acabados (paredes, suelo, techo), electricidad (nº de enchufes, circuitos/cuadro), climatización, fontanería, observaciones y **puntos técnicos colocados en el modelo** (enchufe, cuadro eléctrico, luminaria, climatización, llave de paso, toma de datos), que se sitúan pulsando dentro de la estancia y se ven como marcas cuadradas con su sigla. La lista de estancias indica el nivel de documentación (5 segmentos) y cuántas incidencias tiene cada una. Guardado automático.

**Entidad (`EntityDashboard`)** — la única vista con buscador.
* Inicio: carpetas creadas por la entidad (de momento **Facultad Ciencias, Economía, Bibliotecas**) con icono de carpeta, nº de edificios e incidencias abiertas. Migas de pan `Universidad de Alicante / Carpeta`.
* Botón **+** contextual: en la raíz crea carpeta; dentro de una carpeta da de alta un edificio (formulario: nombre, código, uso, responsable, superficie, plantas, año, modelo GLB/IFC opcional).
* Dentro de la carpeta: tabla con Código, Edificio, Responsable (con «Cambiar»), Abiertas, Resueltas, Estado y **Cartel QR**.
* **Cartel QR (PDF A5, 148 × 210 mm):** vista previa y descarga. Logo pequeño arriba a la izquierda, **QR protagonista en el centro** (enlace a la vista usuario de ese edificio, `?rol=usuario&edificio=<id>`, con el dominio desde el que se genera), cotas azules en las esquinas, una línea de instrucción y el nombre del edificio pequeño abajo a la derecha.
* **Placa QR para impresión 3D** (pestaña «Placa 3D» de la misma ventana; el botón de la tabla dice «PDF / 3D»): la misma composición convertida en sólidos para colgarla en las entradas.
  * **Tres piezas, una por color:** base blanca `#FFFFFF`; tinta `#0F172A` (módulos del QR, logo y nombre) y azul `#2563EB` (cotas, instrucción y código), las dos en relieve sobre la base.
  * **Opciones:** tamaño A5 (148 × 210) o A6 (105 × 148), grosor de la base 3/4/5 mm, relieve 0,6/1/1,5 mm y 4 taladros Ø4,5 en las esquinas (opcionales). Módulo del QR: ~3 mm en A5 y ~2,1 mm en A6.
  * **Descargas:** **3MF multicolor** (un objeto con las tres piezas ya separadas y con su color de material: en Bambu Studio, PrusaSlicer u Orca solo hay que asignar un filamento a cada pieza) y **STL por color** (zip con un STL por pieza, todas con el mismo origen, y un `LEEME.txt`).
  * **Cómo se genera** (`plaque3d.js`, todo en el navegador): el QR sale de `QRCode.create` (un píxel por módulo); los textos (Plus Jakarta Sans 800) y el logo (`logo.png`) se rasterizan a 10 px/mm. Los bitmaps se vectorizan siguiendo los bordes de los píxeles y se extruyen con `ExtrudeGeometry`. Las esquinas donde dos píxeles se tocan en diagonal se separan una fracción de píxel, y cada vértice recibe un desplazamiento determinista de 0,0001 mm para que la triangulación no deje juntas en T. Resultado: mallas estancas (sin aristas abiertas ni no-manifold, orientación coherente), comprobado en 180 combinaciones. El QR renderizado desde la geometría se lee correctamente.
  * Unidades en mm; la placa está en el plano XY y el relieve crece en +Z.
  * Igual que el PDF, el QR usa el dominio desde el que se genera: hay que descargar las placas desde la web desplegada, no desde local.
* Pulsar una fila abre un panel lateral con el visor del edificio (3D/2D), sus datos y accesos a cambiar responsable, cartel QR y abrir la vista usuario.
* La búsqueda filtra carpetas y, si hay texto, muestra también los edificios coincidentes de todas las carpetas.

### 8.7 Modelo de datos (en memoria)
* **Incidencia:** `id, num, code, buildingId, roomId, title, description, category, userPriority ('alta'|'media'|'baja'), status ('abierta'|'en_proceso'|'resuelta'), worldPos {x,y,z}, photo, reporterId, reporter, date, affectedCount, hasAffectedMe, technicalNotes, estimatedCost, replies[]`.
* **Notas técnicas:** `roomNotes['<buildingId>:<roomId>'] = { walls, floor, ceiling, sockets, circuit, hvac, plumbing, notes, points: [{ id, type, label, pos }], updatedAt }`.
* **Edificio:** `id, folderId, code, name, use, architectId, floors, area, year, status, model, modelUpdated`. **Carpeta:** `id, name, createdAt`.
* Usuario de demo: Javier Pérez (`u-javier`). Arquitecta de demo: Ana Martínez (`arc2`, edificios b2, b5, b10). Las cifras de abiertas/resueltas de la entidad suman un histórico simulado (`SEED`) a las incidencias vivas.
* Al conectar el backend (PostgreSQL), sustituir las acciones de `AppContext` por llamadas a la API manteniendo estas formas.

### 8.8 Pendiente / limitaciones conocidas
* Sin persistencia: recargar devuelve los datos iniciales.
* Una sola planta y un solo modelo para todos los edificios; no hay selector de plantas.
* Estancias dibujadas a mano (ver 8.5 para el camino IFC).
* Ajustes de perfil, subida real de modelos y notificaciones son decorativos.
* BIMO (chatbot) todavía no está integrado en este prototipo.
* `public/Sin título-1_2 (còpia).mov` es la referencia del logo animado; no se usa en la app ni se sube al repo.
