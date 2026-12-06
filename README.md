# SitePilot

> Visualiza, analiza y gestiona incidencias sin salir del modelo 3D.

Prototipo navegable de **SitePilot**, la webapp de DevPilot para gestionar el mantenimiento y las incidencias de edificios públicos mediante un gemelo digital 3D y códigos QR. Construido con React, Vite y Three.js y desplegado en Vercel.

## Vistas

- **Usuario** (`?rol=usuario&edificio=b2`): llega por QR, toca el punto exacto del modelo 3D y reporta la incidencia (categoría, descripción, prioridad, foto). Puede sumarse con «+1 Me afecta también» y seguir sus reportes.
- **Arquitecto** (`?rol=arquitecto`): incidencias en lista y en el espacio, filtradas por el semáforo de prioridad de los usuarios; capa técnica para documentar cada estancia (materiales, instalaciones, puntos técnicos). Vista 3D y plano 2D.
- **Entidad** (`?rol=entidad`): carpetas de edificios, alta de edificios, asignación de responsables y cartel QR de cada edificio en PDF A5 o como placa para impresión 3D multicolor (3MF o STL por color).

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # salida en dist/
```

La documentación completa del producto, el sistema visual y la arquitectura del prototipo está en [CLAUDE.md](CLAUDE.md).
