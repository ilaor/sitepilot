import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const Building3DCanvas = ({ onRoomClick = null }) => {
  const {
    activeBuilding,
    activeLevel,
    viewMode,
    incidents,
    selectedIncidentId,
    handleSelectIncident
  } = useApp();

  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    if (e.target.tagName === 'svg' || e.target.classList.contains('canvas-drag-surface')) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Coordenadas isométricas para renderizado arquitectónico
  const toIso = (x, y, z = 0) => {
    const rad = Math.PI / 6; // 30 grados
    const isoX = 400 + (x - y) * Math.cos(rad);
    const isoY = 175 + (x + y) * Math.sin(rad) - z * 18;
    return { x: isoX, y: isoY };
  };

  // Espacios arquitectónicos de la planta activa
  const spaces = [
    { id: 's1', name: 'Sala de lectura 2A', code: 'SL-2A', area: '1012 m²', x: 190, y: 220, w: 180, h: 110 },
    { id: 's2', name: 'Núcleo de comunicaciones', code: 'NUC-02', area: '405 m²', x: 390, y: 220, w: 110, h: 110 },
    { id: 's3', name: 'Fondo especializado 2B', code: 'FE-2B', area: '607 m²', x: 190, y: 350, w: 180, h: 110 },
    { id: 's4', name: 'Escalera protegida E2', code: 'ESC-E2', area: '405 m²', x: 390, y: 350, w: 110, h: 110 },
  ];

  return (
    <div
      className="canvas-drag-surface"
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        cursor: isDragging ? 'grabbing' : 'grab',
        overflow: 'hidden'
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <svg
        viewBox="0 0 800 520"
        style={{
          width: '100%',
          height: '100%',
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
          transformOrigin: 'center center',
          transition: isDragging ? 'none' : 'transform 0.15s ease-out'
        }}
      >
        <defs>
          {/* Suelo arquitectónico técnico con trama CAD sutil */}
          <pattern id="cadGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.6" />
          </pattern>
        </defs>

        {/* Malla de rasante */}
        <rect x="0" y="0" width="800" height="520" fill="url(#cadGrid)" />

        {/* 1. MODO 3D / AXONOMÉTRICO */}
        {viewMode === '3D' && (
          <g id="iso-model">
            {/* Losa de cimentación y sombra técnica */}
            <polygon
              points={
                `${toIso(160, 190, -1).x},${toIso(160, 190, -1).y} ` +
                `${toIso(530, 190, -1).x},${toIso(530, 190, -1).y} ` +
                `${toIso(530, 480, -1).x},${toIso(530, 480, -1).y} ` +
                `${toIso(160, 480, -1).x},${toIso(160, 480, -1).y}`
              }
              fill="#f1f5f9"
              stroke="#cbd5e1"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Espesor de forjado del edificio */}
            <polygon
              points={
                `${toIso(160, 480, 0).x},${toIso(160, 480, 0).y} ` +
                `${toIso(530, 480, 0).x},${toIso(530, 480, 0).y} ` +
                `${toIso(530, 480, 0).x},${toIso(530, 480, 0).y + 14} ` +
                `${toIso(160, 480, 0).x},${toIso(160, 480, 0).y + 14}`
              }
              fill="#e2e8f0"
              stroke="#cbd5e1"
              strokeWidth="0.8"
            />
            <polygon
              points={
                `${toIso(530, 190, 0).x},${toIso(530, 190, 0).y} ` +
                `${toIso(530, 480, 0).x},${toIso(530, 480, 0).y} ` +
                `${toIso(530, 480, 0).x},${toIso(530, 480, 0).y + 14} ` +
                `${toIso(530, 190, 0).x},${toIso(530, 190, 0).y + 14}`
              }
              fill="#cbd5e1"
              stroke="#94a3b8"
              strokeWidth="0.8"
            />

            {/* Habitaciones / Módulos de la planta */}
            {spaces.map((sp) => {
              const p1 = toIso(sp.x, sp.y, 0);
              const p2 = toIso(sp.x + sp.w, sp.y, 0);
              const p3 = toIso(sp.x + sp.w, sp.y + sp.h, 0);
              const p4 = toIso(sp.x, sp.y + sp.h, 0);
              const center = toIso(sp.x + sp.w / 2, sp.y + sp.h / 2, 0);

              return (
                <g
                  key={sp.id}
                  onClick={() => onRoomClick && onRoomClick(sp)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Cara superior del módulo */}
                  <polygon
                    points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`}
                    fill="#ffffff"
                    stroke="#1d4ed8"
                    strokeWidth="1.2"
                  />

                  {/* Aristas volumétricas interiores */}
                  <line
                    x1={p4.x}
                    y1={p4.y}
                    x2={p4.x}
                    y2={p4.y + 10}
                    stroke="#94a3b8"
                    strokeWidth="0.8"
                  />
                  <line
                    x1={p3.x}
                    y1={p3.y}
                    x2={p3.x}
                    y2={p3.y + 10}
                    stroke="#94a3b8"
                    strokeWidth="0.8"
                  />
                  <polygon
                    points={`${p4.x},${p4.y} ${p3.x},${p3.y} ${p3.x},${p3.y + 10} ${p4.x},${p4.y + 10}`}
                    fill="#f8fafc"
                    stroke="#cbd5e1"
                    strokeWidth="0.6"
                  />

                  {/* Texto de estancia */}
                  <text
                    x={center.x}
                    y={center.y - 3}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {sp.name}
                  </text>
                  <text
                    x={center.x}
                    y={center.y + 10}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {sp.code} · {sp.area}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* 2. MODO PLANTA CENITAL 2D */}
        {viewMode === 'Planta' && (
          <g id="plan-model" transform="translate(100, 20)">
            {/* Contorno exterior */}
            <rect
              x="170"
              y="180"
              width="360"
              height="280"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2.5"
            />

            {spaces.map((sp) => (
              <g
                key={sp.id}
                onClick={() => onRoomClick && onRoomClick(sp)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={sp.x}
                  y={sp.y}
                  width={sp.w}
                  height={sp.h}
                  fill="#ffffff"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                <text
                  x={sp.x + sp.w / 2}
                  y={sp.y + sp.h / 2 - 2}
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {sp.name}
                </text>
                <text
                  x={sp.x + sp.w / 2}
                  y={sp.y + sp.h / 2 + 13}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {sp.code} · {sp.area}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* 3. MODO SECCIÓN ALZADO */}
        {viewMode === 'Sección' && (
          <g id="section-model" transform="translate(120, 50)">
            <rect x="150" y="80" width="360" height="300" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            {[
              { label: 'CUB +15,00', y: 80 },
              { label: 'P3 +11,40', y: 155 },
              { label: 'P2 +7,80 (Activa)', y: 230, active: true },
              { label: 'P1 +4,20', y: 305 },
              { label: 'PB ±0,00', y: 380 },
            ].map((lvl, idx) => (
              <g key={idx}>
                <line
                  x1="120"
                  y1={lvl.y}
                  x2="530"
                  y2={lvl.y}
                  stroke={lvl.active ? '#1d4ed8' : '#94a3b8'}
                  strokeWidth={lvl.active ? '2' : '1'}
                  strokeDasharray={lvl.active ? 'none' : '4 4'}
                />
                <text
                  x="110"
                  y={lvl.y + 4}
                  textAnchor="end"
                  fill={lvl.active ? '#1d4ed8' : '#64748b'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={lvl.active ? '700' : '500'}
                >
                  {lvl.label}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
};
