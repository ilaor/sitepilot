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
* **Producción: `https://sitepilot.site`** (VPS del equipo, Apache con HTTPS de Let's Encrypt). `/var/www/frontend` muestra **de momento la portada «próximamente»** (copia en `/var/www/frontend_backup_landing_20261206`); la app se publicará ahí cuando el backend del servidor tenga la integración (rama `feature/integracion-frontend`). En el mismo dominio conviven `/api` (backend Node en Docker, puerto 3000, vía `ProxyPass`), `/devpilot` (WordPress del equipo) y `/aprender`. Apache ya reescribe las rutas a `index.html`.
* **Publicar:** abrir la conexión SSH compartida (contraseña + código de verificación, usuario `ivan`, puerto 4400) y ejecutar `./deploy.sh` (compila y sube con `rsync`, conservando `.htaccess`, la verificación de Google y `sitemap.xml`). Vercel sigue desplegando `main` como copia de pruebas.
* **Parámetros de URL** (se mantienen sincronizados con el rol activo):
  * `?rol=usuario|arquitecto|entidad` — vista inicial (por defecto `usuario`).
  * `&edificio=<id>` — edificio de la vista usuario (p. ej. `b2`). **Es el enlace que codifica el QR** de cada edificio.
* Selector **«Demo +»** (abajo a la izquierda): cambia de rol y restablece los datos. Solo existe para presentar; se oculta cuando hay una ventana abierta.

### 8.2 Estructura de archivos
```
src/
  App.jsx                    Intro de marca + vista según rol + DemoSwitch + avisos
  main.jsx / index.css       Entrada; index.css importa styles/sitepilot.css + @tailwind base; arranca setupBimo()
  styles/sitepilot.css       SISTEMA VISUAL COMPLETO (tokens, componentes, responsive)
  context/AppContext.jsx     Estado global y acciones (incidencias, carpetas, edificios, notas técnicas)
  data/mockData.js           Carpetas, edificios, arquitectos, incidencias, notas técnicas, perfiles, categorías, prioridades, estados
  data/rooms.js              Plantas (LEVELS) + estancias por planta (rectángulos en coordenadas de mundo) + tipos de punto técnico
  lib/modelCache.js          Carga ÚNICA del GLB Draco compartida por todos los visores (+ progreso para la intro)
  lib/bimo.js                Adapta el chat BIMO (df-messenger, shadow DOM) al sistema visual y a la esquina del visor
  lib/api.js · lib/apiMap.js Modo API (login + llamadas al backend) y traducción de sus datos a las formas de 8.7; sin backend, modo demo
  lib/qrPdf.js               Generación del cartel QR A5 en PDF (qrcode + jsPDF con import diferido)
  lib/plaque3d.js            Placa QR para impresión 3D multicolor: geometría por color + exportación 3MF y STL (zip)
  components/PlaquePreview.jsx  Vista previa 3D orbitable de la placa
  data/sites.js              «Site» de cada edificio (modelo + plantas + estancias) y hook useSite(building)
  components/ThreeBimViewer.jsx  Visor 3D/2D reutilizable (prop site; API imperativa flyTo/reset)
  components/Logo.jsx        ChevronMark (isotipo SVG), Spinner (preloader), LogoIntro, LogoTab
  components/ui.jsx          Sheet (ventana modal), ProfileMenu, PriorityTag, StatusTag, Semaforo, ToastStack, DemoSwitch
  views/StudentPortal.jsx    Vista usuario final
  views/ArchitectViewer.jsx  Vista arquitecto / técnico
  views/EntityDashboard.jsx  Vista entidad
public/
  model_bua.glb              Modelo 3D de demo: Biblioteca General (BUA), 3 plantas, ~110 KB con Draco
  models/<código>.glb|.json  20 edificios reales de la UA generados desde SIGUA (ver 8.5) + index.json
  style-chatbot.css          Colores del chat de BIMO (variables de df-messenger)
  img/bimo_cara.png          Icono de BIMO
  draco/                     Decodificador Draco (wasm) servido estático
  logo.png / favicon.png     Wordmark y isotipo
  1.png · 2.png · 3.png      Avatares de perfil: 1 = Entidad (negro), 2 = Arquitecto (azul), 3 = Usuario (gris)
tools/blender_export_bua.py  Script de Blender que genera model_bua.glb desde BUA_Edificio.blend (ver 8.5)
tools/sigua/                 Generador de los modelos SIGUA: descarga, simplificación, GLB y exportación a public/models
antiguo/                     Mockup anterior en HTML/JS plano (solo referencia, no se despliega)
index.html                   Además de la app: Google Tag Manager y <df-messenger> de BIMO (Dialogflow)
```

### 8.3 Sistema visual (reglas que hay que respetar)
* **Minimal, técnico, de plano.** Fondo blanco con retícula azul muy tenue (`.grid-bg`), líneas finas de 1 px en tinta.
* **Paleta reducida, sin grises decorativos:** blanco `#FFFFFF` / `#F8FAFC`, tinta `#0F172A`, azul `#2563EB` (acento, etiquetas, retícula) y semáforo solo para estado/prioridad (`#EF4444`, `#F59E0B`, `#10B981`). Texto secundario = tinta al 70 % o azul en mono; no introducir slate/gray.
* **Nada redondeado:** `border-radius: 0` global (forzado en `*`). Botones, inputs, chips, avatares y ventanas son rectangulares.
* **Tipografía:** Plus Jakarta Sans (interfaz, títulos en mayúscula con 1–2 palabras en azul) + JetBrains Mono para etiquetas técnicas (`.label`, `.mono`: mayúsculas, tracking amplio, 10–11 px).
* **Sin sombras.** Ningún elemento lleva sombra (ni ventanas, ni perfil, ni botones, ni menús); la única excepción es la pestaña del logo (`.logo-tab`, `6px 6px 0`). Marcas de cota en esquinas (`.ticks`).
* **Sin emojis** en ningún texto de la interfaz. Iconos solo de `lucide-react` con trazo fino (1.25–1.75).
* **Preloader:** cualquier carga muestra `<Spinner />` = el isotipo (favicon) girando.
* **Logo:** intro a pantalla completa (`LogoIntro`) que recrea la animación de referencia (el galón entra girando, se desplaza a la izquierda y descubre el wordmark) y espera a que cargue el modelo. Después queda en `LogoTab`: pestaña blanca que cuelga del borde superior izquierdo; al primer gesto sobre el 3D se reduce al isotipo (pulsarla alterna). En vistas con barra superior y pantallas estrechas va siempre en isotipo.
* **Ventanas** (`Sheet`): grandes en escritorio, pantalla completa en móvil (≤ 640 px), cabecera con índice mono (`02 / NUEVA INCIDENCIA`), pie con acciones.
* **Responsive:** la vista usuario se diseña primero para móvil (llegan por QR). Breakpoints: 1100, 860 (panel lateral del arquitecto pasa abajo y es plegable), 640 (ventanas a pantalla completa).

### 8.4 Visor 3D (`ThreeBimViewer`)
* Escena blanca + retícula, luz hemisférica azulada. **Coronación de muros en tinta y paramentos blancos** (colores por triángulo al cargar: solo las caras horizontales a la altura de los muros de su planta, ±25 cm; rampas y estanterías quedan en blanco): en 3D se leen los muros y en 2D sale un plano de arquitectura real.
* **Navegación (sin brújula):**
  * **3D:** arrastrar con el ratón o un dedo **gira la cámara**; en el trackpad, **dos dedos desplazan** la vista y pellizcar hace zoom; rueda del ratón = zoom hacia el cursor; botón derecho = desplazar. En móvil, dos dedos desplazan y pellizcan.
  * **2D:** arrastrar desplaza el plano.
  * El trackpad se distingue de la rueda del ratón por el evento `wheel` (`wheelDeltaY === -3 * deltaY` o `deltaMode === 0`; el pellizco llega con `ctrlKey`).
* **Plantas** (selector vertical tipo ascensor sobre 3D/2D: *Todo* (solo 3D), P2, P1, PB):
  * En 3D, una planta muestra esa y las de debajo; los pines y marcas solo de la elegida. *Todo* lo muestra todo.
  * En **2D** se ve **solo la planta elegida** (plano por plantas, con el mismo encuadre en todas para que se superpongan).
  * Al enfocar un punto (`flyTo`) el visor cambia a su planta.
* **Modo 2D funcional:** cámara ortográfica cenital sobre el mismo modelo (norte arriba), con paneo y zoom. Disponible en las tres vistas (`allow2D`).
* **Pines anclados:** posición recalculada cada frame escribiendo `transform` directamente en el DOM (sin re-render de React) y con el **pie del pin exactamente sobre el punto 3D**. Antes se dispersaban por estado obsoleto, renders a 60 fps y posiciones fuera del modelo.
* **Clic vs. arrastre:** solo cuenta como clic si el puntero se mueve menos de 6 px (desplazarse no crea incidencias). El raycast (contra los suelos visibles) devuelve `worldPos` (a la cota de su planta), `level` y la estancia (`room`) en la que cae.
* API: `ref.current.flyTo(pos, { distance, zoom, duration, offsetPx })` (`offsetPx` deja el punto a la izquierda del centro cuando hay un panel abierto a la derecha), `ref.current.reset()`, `ref.current.setLevel(id)`. Encuadre inicial calculado para que la caja del modelo quepa entera (en vertical mira a lo largo del eje largo del edificio).
* Props clave: `incidents`, `pinColor`, `pinMuted`, `onSelectIncident`, `onPick`, `rooms`, `roomsInteractive`, `selectedRoomId`, `documentedRoomIds`, `annotations`, `tempMarker`, `viewMode`/`onViewModeChange`, `onLevelChange`, `onInteract`.
* **BIMO** (chat de Dialogflow) ocupa la esquina inferior derecha como botón cuadrado de 40 px; las herramientas del visor suben 52 px (`.has-bimo`). Se oculta con ventanas, paneles, cajón, intro o menú de perfil abiertos, y el selector de demo se oculta con el chat abierto (`.bimo-open`). No sale la burbuja de bienvenida automática.

### 8.5 Modelo y estancias
* **Modelo de prueba: Biblioteca General de la UA (BUA)**, `public/model_bua.glb`, generado desde `BUA_Edificio.blend` con:
  `"/Applications/Blender.app/Contents/MacOS/Blender" -b BUA_Edificio.blend --python tools/blender_export_bua.py -- public/model_bua.glb`
  * El script quita las losas y techos (para ver el interior), corta la fachada por plantas, crea un suelo por planta y exporta 6 nodos: `L0_walls`/`L0_floor` (PB, y = 0, muros de 2,4 m), `L1_*` (P1, y = 4,37) y `L2_*` (P2, y = 10,34). Los muros de P1/P2 miden 2,16 m.
  * `modelCache.js` reconoce los nodos por nombre (`/^L(\d)_(walls|floor)/`) y guarda `userData.level` / `kind`; los suelos reciben los clics.
  * Ejes: Blender Z arriba → Three Y arriba (`x = bx`, `y = bz`, `z = −by`); −z = norte. Huella de PB ~129 × 68 m (x −64..65, z −34..34) con patio central; P1 y P2 solo cubren el bloque norte (z −34..−3).
* El modelo no trae espacios, así que las **estancias se definen a mano** en `src/data/rooms.js` como rectángulos `[x0, z0, x1, z1]` **por planta** (`LEVELS`: PB, P1, P2): 16 en PB (control, información, hall, aseos, galería, depósito, sala de lectura, mediateca, patio, porche…), 7 en P1 (hemeroteca, sala de lectura, investigadores…) y 6 en P2. Se dibujan como volúmenes invisibles a la cota de su planta que se iluminan en azul al pasar el ratón o seleccionarlas.
* La BUA solo se usa para **b2 = Biblioteca General** (código SIGUA real **0033**), el edificio de demo con incidencias y notas técnicas.

**Edificios reales de la UA (SIGUA).** El resto del catálogo usa modelos generados desde los planos oficiales por planta del SIG de la UA (WFS `https://www.sigua.ua.es/cgi-bin/siguawms`, capas `<PS|PB|P1..P4>_BASICO_BN`, EPSG:25830). Scripts en `tools/sigua/` (Python 3 + shapely para simplificar; Blender 5 en consola para el GLB):
  1. `sigua_download.py <salida> <códigos…>` → por edificio, GeoJSON de cada planta en metros locales (origen en el centro del edificio).
  2. `simplificar.py <carpeta>` → `simplificado.json`: huella de cada planta (forjado de 30 cm), muros simplificados (fuera restos, tabiques entre cuartos pequeños y macizos de más de 1,5 m, que quedan solo con su contorno), **estancias agrupadas** (≥ 12 m² una a una con su nombre real; pasillos/escaleras en «Pasillos y accesos»; cuartos pequeños contiguos en un bloque «Aseos», «Despachos»…) y **pilares** cada ~6 m bajo lo que no tiene planta debajo.
  3. `sigua_to_glb.py -- <carpeta>` (Blender) → `modelo_3d.glb`: plantas cada 4 m (PS = −4, PB = 0…), muros a toda la altura libre (3,7 m, llegan al forjado de encima: **ninguna planta queda volando**). Nodos `L<i>_slab`, `L<i>_walls` y `L<i>_floor__<id>` (extras glTF: código, nombre, tipo, uso, superficie). Caras orientadas a mano (tapas hacia arriba).
  4. `exportar_web.py public/models <carpetas…>` → `<código>.glb` + `<código>.json` (plantas y estancias con polígono en coordenadas del visor: x = este, z = −norte).
  * `data/sites.js`: `useSite(building)` devuelve el site de `building.modelKey` (`'bua'` o el código SIGUA), cargando el JSON bajo demanda. Las vistas pasan `site` y `site.rooms` al visor; `site.levelOfY`, `site.roomById` y `site.roomAt` (punto en polígono) sustituyen a las funciones de `rooms.js`.
  * El visor recarga el modelo al cambiar de edificio (`modelCache` guarda uno por URL), pinta la coronación de muros con la altura de cada planta, admite sótanos (el terreno baja al elegir una planta bajo rasante) y dibuja las estancias como polígonos extruidos. Al pinchar un muro toma la estancia cuyo volumen cruza el rayo.
* **Camino a producción (investigado):** el formato estándar para esto es **IFC**, donde cada habitación es un `IfcSpace` con geometría, nombre y propiedades. Con **That Open Engine** (antes IFC.js: `web-ifc` + `@thatopen/components`) se puede cargar el IFC en el navegador sobre Three.js, obtener los `IfcSpace` automáticamente (hover/selección por espacio, sin dibujarlos a mano) y leer sus `Pset`. Alternativas: xeokit (visor BIM web) o exportar desde Revit/ArchiCAD a GLB conservando un nodo por espacio. El resto de la UI (notas por estancia, puntos técnicos) no cambia: solo hay que sustituir `ROOMS` por los espacios del modelo.

### 8.6 Vistas

**Usuario final (`StudentPortal`)** — solo el visor a pantalla completa (3D o plano 2D), sin barras laterales ni buscadores.
* Arriba izquierda: `LogoTab` + **nombre oficial del edificio** (sin código). Arriba derecha: botón de texto **Mis incidencias** con su número + avatar (3.png) que despliega el icono de **ajustes** (todavía sin función).
* **Privacidad:** en el modelo el usuario **solo ve sus incidencias** (las que ha reportado y las que ha marcado como «me afecta»), nunca las del resto (p. ej. una ventana que no cierra es información sensible). La única excepción: al dar de alta, la ventana muestra las abiertas por otros **en la misma estancia** para pulsar «+1 Me afecta también» en vez de duplicar.
* Al tocar el modelo: el visor **hace zoom al punto**, aparece una mira sobre él y se abre la **ventana grande de alta**: categoría (8 tarjetas con icono), título, detalles, «¿Cuánto te afecta?» (baja/media/alta = semáforo), foto (cámara o galería). Una sola columna, sin bloque de ubicación ni mini plano (el título ya dice la estancia); si otros ya han reportado en esa estancia aparecen arriba con «+1 Me afecta también».
* Al enviar: pantalla de confirmación (marca animada, código `#0NN`, estancia) con accesos a «Ver mis incidencias» o «Volver al modelo». El pin nuevo aparece en el modelo.
* **Mis incidencias:** **panel lateral** a la derecha en escritorio (el modelo sigue visible y usable) y **pantalla completa en móvil** (≤ 640 px). Una sola lista: reportadas + las que le afectan (marcadas con «Te afecta»). Al pulsar una (o su pin), detalle en el mismo panel: estado, datos, foto, seguimiento (Recibida → En proceso → Solucionada), respuesta del técnico, «Ver en el modelo» y, si no es suya, «Ya no me afecta».

**Arquitecto / técnico (`ArchitectViewer`)** — el **modelo ocupa toda la pantalla**. Barra superior: selector de sus edificios (los que tienen su id en `architectIds`), conmutador de texto (sin iconos) **Incidencias · N / Capa técnica** y avatar (2.png). Cada botón abre su **panel flotante** a la derecha (abajo en ≤ 860 px), que se cierra con la X para quedarse solo con el 3D; pulsar el botón activo también lo cierra. Al empezar no hay ningún panel abierto.
* **Incidencias:** filtro por prioridad con **el total de cada una** (Todas / Alta / Media / Baja, según el filtro de estado Pendientes / Solucionadas / Todas) y lista. Pines coloreados por prioridad; las solucionadas en verde hueco. Al pulsar una (en la lista o su pin) el visor vuela al punto y el panel pasa a mostrar **solo su detalle** (sin lista ni filtros; flecha para volver): descripción, foto, **prioridad editable por el técnico** (se guarda la indicada por el usuario en `reportedPriority`), estancia, notas de reparación, coste, estado de trabajo (Nueva / En curso) y **marcar como solucionada** (o reabrir).
* **Capa técnica** (anotaciones por estancia): las estancias se iluminan al pasar el ratón; al pulsar una se abre su ficha: acabados (paredes, suelo, techo), electricidad (nº de enchufes, circuitos/cuadro), climatización, **fontanería** (nº de tomas de agua, agua caliente, llave de corte, desagües y sumideros, material de tuberías, aparatos y observaciones), observaciones y **puntos técnicos colocados en el modelo** (enchufe, cuadro eléctrico, luminaria, climatización, llave de paso, toma de agua, desagüe, toma de datos), que se ven como marcas cuadradas con su sigla. La lista de estancias va agrupada por planta e indica el nivel de documentación (5 segmentos) y cuántas incidencias tiene cada una. Guardado automático.

**Entidad (`EntityDashboard`)** — la única vista con buscador.
* Inicio: primero la carpeta virtual **Todos los edificios** (invertida en tinta, sin lápiz; su tabla añade la columna Carpeta) y después las carpetas por tipo: **Facultades, Escuelas, Aularios, Gobierno y servicios, Bibliotecas y cultura**, con icono de carpeta y nº de edificios (sin numeración ni incidencias). Cada carpeta real tiene un lápiz para **editarla** (renombrar; eliminar solo si está vacía). Migas de pan `Universidad de Alicante / Carpeta`.
* Botón **+** con desplegable: **Dar de alta edificio** (nombre, código, uso, carpeta, **uno o varios responsables técnicos**, superficie, plantas, año, modelo GLB/IFC opcional), **Dar de alta técnico** (nombre, nº de colegiado, perfil, correo, teléfono y edificios asignados) y, en la raíz, **Nueva carpeta**.
* Dentro de la carpeta: tabla con Código, Edificio, Responsables (todos, con «Editar»: selección múltiple), Abiertas, Resueltas y **Cartel QR**.
* **Cartel QR (PDF A5, 148 × 210 mm):** vista previa y descarga. Logo pequeño arriba a la izquierda, **QR protagonista en el centro** (enlace a la vista usuario de ese edificio, `?rol=usuario&edificio=<id>`, con el dominio desde el que se genera), cotas azules en las esquinas, una línea de instrucción y el nombre del edificio pequeño abajo a la derecha.
* **Placa QR para impresión 3D** (pestaña «Placa 3D» de la misma ventana; el botón de la tabla dice «PDF / 3D»): la misma composición convertida en sólidos para colgarla en las entradas.
  * **Tres piezas, una por color:** base blanca `#FFFFFF`; tinta `#0F172A` (módulos del QR, logo y nombre) y azul `#2563EB` (cotas, instrucción y código), las dos en relieve sobre la base.
  * **Opciones:** tamaño A5 (148 × 210) o A6 (105 × 148), grosor de la base 3/4/5 mm, relieve 0,6/1/1,5 mm y 4 taladros Ø4,5 en las esquinas (opcionales). Módulo del QR: ~3 mm en A5 y ~2,1 mm en A6.
  * **Descargas:** **3MF multicolor** (un objeto con las tres piezas ya separadas y con su color de material: en Bambu Studio, PrusaSlicer u Orca solo hay que asignar un filamento a cada pieza) y **STL por color** (zip con un STL por pieza, todas con el mismo origen, y un `LEEME.txt`).
  * **Cómo se genera** (`plaque3d.js`, todo en el navegador): el QR sale de `QRCode.create` (un píxel por módulo); los textos (Plus Jakarta Sans 800) y el logo (`logo.png`) se rasterizan a 10 px/mm. Los bitmaps se vectorizan siguiendo los bordes de los píxeles y se extruyen con `ExtrudeGeometry`. Las esquinas donde dos píxeles se tocan en diagonal se separan una fracción de píxel, y cada vértice recibe un desplazamiento determinista de 0,0001 mm para que la triangulación no deje juntas en T. Resultado: mallas estancas (sin aristas abiertas ni no-manifold, orientación coherente), comprobado en 180 combinaciones. El QR renderizado desde la geometría se lee correctamente.
  * Unidades en mm; la placa está en el plano XY y el relieve crece en +Z.
  * Igual que el PDF, el QR usa el dominio desde el que se genera: hay que descargar las placas desde la web desplegada, no desde local.
* Pulsar una fila abre un panel lateral con el visor del edificio (3D/2D), sus datos y accesos a responsables, cartel QR y abrir la vista usuario.
* La búsqueda filtra carpetas y, si hay texto, muestra también los edificios coincidentes de todas las carpetas.

### 8.7 Modelo de datos (en memoria)
* **Incidencia:** `id, num, code, buildingId, roomId, title, description, category, userPriority ('alta'|'media'|'baja'), reportedPriority (la del usuario si el técnico la cambia), status ('abierta'|'en_proceso'|'resuelta'), worldPos {x,y,z}, photo, reporterId, reporter, date, affectedCount, hasAffectedMe, technicalNotes, estimatedCost, replies[]`.
* **Notas técnicas:** `roomNotes['<buildingId>:<roomId>'] = { walls, floor, ceiling, sockets, circuit, hvac, waterPoints, hotWater, shutoff, drains, pipes, plumbing, notes, points: [{ id, type, label, pos }], updatedAt }`.
* **Edificio:** `id, folderId, code, name, use, architectIds[], floors, area, year, status, modelKey ('bua' | código SIGUA), model, modelUpdated`. Catálogo: 21 edificios reales del campus (ids `b<código>`, salvo la Biblioteca General `b2`). **Carpeta:** `id, name, createdAt`. **Técnico:** `id, name, role, college, email, phone`.
* Usuario de demo: Javier Pérez (`u-javier`). Seis técnicos (`arc1`–`arc6`). Arquitecta de demo: Ana Martínez (`arc2`: Biblioteca General, EPS I, EPS IV y Aulario General I). Varios edificios tienen dos responsables (Biblioteca, Derecho, Ciencias Sociales, EPS IV, Rectorado) para enseñar la asignación múltiple. Las cifras de abiertas/resueltas de la entidad suman un histórico simulado (`SEED`) a las incidencias vivas.
* Al conectar el backend (PostgreSQL), sustituir las acciones de `AppContext` por llamadas a la API manteniendo estas formas.

### 8.8 Pendiente / limitaciones conocidas
* Sin persistencia: recargar devuelve los datos iniciales.
* Modelos SIGUA aproximados: alturas fijas (4 m por planta), sin escaleras, huecos ni fachada real; la BUA mantiene estancias dibujadas a mano (ver 8.5 para el camino IFC).
* Las incidencias y notas de demo solo existen en la Biblioteca General.
* Ajustes de perfil, subida real de modelos y notificaciones son decorativos.
* BIMO es el agente de Dialogflow del equipo tal cual (`language-code="en"`, por eso el campo dice «Ask something…»); no consulta todavía las incidencias del prototipo.
* `public/Sin título-1_2 (còpia).mov` es la referencia del logo animado; no se usa en la app ni se sube al repo.
