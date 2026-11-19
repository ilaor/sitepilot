# SitePilot 🏢✨
> *"Visualiza, analiza y gestiona incidencias sin salir del modelo 3D"*

**SitePilot** es una plataforma web SaaS institucional para la gestión y mantenimiento de edificios existentes mediante gemelos digitales interactivos y modelos 3D / BIM. Diseñada con una arquitectura limpia en **React + Vite + Tailwind CSS + Lucide React**, lista para desplegarse en **Vercel** sin configuración adicional (`vercel.json` incluido).

---

## 🚀 Despliegue Inmediato en Vercel

1. Sube este repositorio a tu cuenta de GitHub o GitLab.
2. Ve a [vercel.com/new](https://vercel.com/new) e importa el repositorio.
3. El framework se detectará automáticamente como **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Pulsa **Deploy**. El archivo `vercel.json` ya incluye el soporte de reescritura para Single Page Application (SPA).

---

## 🎮 Barra Superior de Demostración (Selector Global de Roles)

En la parte superior fija de la aplicación se encuentra un selector tipo *pill switcher* que permite cambiar en tiempo real entre las 3 perspectivas de usuario con un solo clic:

1. **`Vista Entidad (Admin - Universidad de Alicante)`**
   - Control global del parque de 12 edificios del Campus de San Vicente del Raspeig.
   - KPIs ejecutivos: Total Edificios, Técnicos Asignados, Incidencias Activas y Tasa de Resolución (87%).
   - Asignación dinámica de arquitectos/técnicos por edificio.
   - Alta de nuevos edificios en inventario.
   - Listado consolidado de incidencias globales y **Exportación de informes a CSV/Excel**.

2. **`Vista Arquitecto / Técnico (Gestor de Edificio: Ana Martínez)`**
   - **Lienzo Arquitectónico 3D/2.5D Isométrico y Plano Cenital 2D**:
     - Visualización fluida en SVG interactivo sin sobrecarga WebGL.
     - Selector de plantas (Planta 0 a Planta 3) y controles de cámara (Zoom, recentrado, visualización de pines).
     - Hotspots y pines interactivos con efecto pulso según severidad (`#023` Alta en Aula 0.14, `#019` Media en Pasillo Norte, `#024` Baja en Escalera Este, `#025` Resuelta en Entrada Principal).
   - **Inspector lateral de incidencia**:
     - Edición de prioridad (`Alta`, `Media`, `Baja`).
     - Transiciones de estado en tiempo real: `En proceso`, `Marcar como Resuelta`, `Descartar`.
     - Diagnóstico BIM, notas técnicas y coste estimado (€).
   - Subida y actualización de modelos BIM (.IFC / .GLB).

3. **`Vista Usuario / Alumno (Reporte de Incidencias: Javier Pérez)`**
   - Selector directo: *"¿En qué edificio te encuentras?"*.
   - Reporte interactivo: clic sobre cualquier aula en el modelo 3D para registrar la avería en esa sala exacta.
   - Prevención de duplicados con el botón social **`+1 Me afecta también`**.
   - Historial de reportes del estudiante con seguimiento de estados y respuesta del arquitecto técnico.

> 💡 **Botón "Resetear Datos Demo":** Restaura el estado en memoria al inicio de fábrica en cualquier momento de la presentación.

---

## 🛠️ Tecnologías Empleadas

- **Frontend:** React 18
- **Bundler:** Vite 5
- **Estilos:** Tailwind CSS 3.4
- **Iconografía:** Lucide React
- **Estado:** React Context API (Estado en memoria reactivo entre roles)
- **Despliegue:** Soporte nativo para Vercel (`vercel.json`)

---

## 💻 Desarrollo Local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build
```

