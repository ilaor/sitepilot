# SitePilot - Mockup Estático Minimalista

Mockup interactivo desarrollado con **HTML5 semántico, CSS moderno y Vanilla JavaScript**, replicando fielmente la interfaz del panel de auditoría arquitectónica 3D de **SitePilot**.

---

## 🎨 Especificaciones de Diseño

- **Paleta de Color**:
  - **Azul principal**: `rgb(55, 80, 160)` (`#3750a0`)
  - **Neutros**: Blanco puro (`#ffffff`), fondos sutiles (`#f8fafc`, `#f1f5f9`), texto contrastado negro/carbón (`#0f172a`, `#1e293b`).
  - **Acentos de estado**:
    - Alta gravedad: Rojo (`#ef4444`)
    - Media gravedad: Ámbar (`#f59e0b`)
    - Baja gravedad: Verde esmeralda (`#10b981`)
    - Informativo: Azul corporativo (`rgb(55, 80, 160)`)
- **Estilo**: Minimalista, limpio, con bordes sutiles, microanimaciones fluidas y cristal templado (*glassmorphism*) en los docks flotantes.
- **Tipografía**: *Plus Jakarta Sans* (cargada vía Google Fonts).

---

## 📂 Estructura de Archivos

```
sitepilot-mockup/
├── index.html        # Estructura semántica completa del dashboard
├── styles.css        # Sistema de diseño, tokens CSS, layout y responsive
├── app.js            # Lógica interactiva para mockups (clics, pines, tabs, zoom)
├── logo.png          # Logotipo transparente por defecto (reemplazable por el tuyo)
└── README.md         # Documentación y guía de uso
```

---

## 🚀 Cómo visualizara e interactuar

1. Abre directamente el archivo `index.html` en cualquier navegador web moderno (Chrome, Safari, Firefox, Edge).
2. O levanta un servidor estático local rápido:
   ```bash
   npx serve .
   # O con Python:
   python3 -m http.server 8080
   ```

---

## 🧩 Integración y Personalización

### 1. Reemplazar el Logo (`logo.png`)
Tal como solicitaste, el archivo está referenciado directamente en `index.html` como `logo.png`.
Simplemente sustituye el archivo `logo.png` en esta carpeta por tu propia imagen en PNG (se recomienda fondo transparente).

### 2. Espacio para el Visor 3D
En el centro de la interfaz se encuentra el contenedor:
```html
<div class="viewport-canvas-container" id="viewport-canvas-container">
  <div class="box-3d-placeholder" id="box-3d-placeholder">
    <!-- Aquí puedes incrustar tu <canvas id="webgl-canvas"></canvas> (Three.js, Spline, Babylon.js, etc.) -->
    <div class="placeholder-3d-label-box" id="placeholder-3d-label-box">
      <div class="badge-3d-text">3D</div>
      <div class="badge-3d-subtitle">Espacio para modelo 3D / Visor BIM</div>
    </div>
  </div>
</div>
```
Los controles flotantes (selector de plantas 0 a 3, alternador 3D/2D, botones de zoom, leyenda inferior y puntos de incidencias) ya están posicionados de forma absoluta por encima del lienzo con `z-index` adecuado.

### 3. Interacciones disponibles en el Mockup
- **Puntos de incidencia (Hotspots)**: Al pulsar en cualquiera de los puntos de color sobre el visor, se actualiza automáticamente la ficha de la derecha (*Incidencia seleccionada*) con los datos de dicha incidencia (puerta estrecha, rampa, desniveles, etc.).
- **Selector de Plantas (3, 2, 1, 0)**: Permite alternar la planta activa.
- **Alternador 3D / 2D**: Cambia el modo y estado visual.
- **Botones de Zoom (+, −, ↻)**: Escala suavemente el visor y recentra la vista.
- **Pestañas y menú lateral**: Clicables con respuesta táctil y notificaciones toast.
- **Totalmente Responsive**: En móviles y tablets la barra lateral se convierte en un menú desplegable (drawer con botón hamburguesa) y el panel de detalle se recoloca bajo el visor 3D para una experiencia táctil fluida.
