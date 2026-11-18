import React, { useState, useRef } from 'react';
import {
  Layers,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Compass,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Plus,
  Box,
  Square
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUILDING_ROOMS } from '../data/mockData';

export const Building3DCanvas = ({
  simplified = false, // If true, tailored for student view
  onRoomClickForReport = null
}) => {
  const {
    activeBuilding,
    activeFloor,
    setActiveFloor,
    viewMode,
    setViewMode,
    incidents,
    selectedIncidentId,
    handleSelectIncident,
    setPreselectedRoom,
    setIsNewIncidentModalOpen
  } = useApp();

  const [zoomLevel, setZoomLevel] = useState(1);
  const [showPins, setShowPins] = useState(true);
  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Rooms for current active floor (fallback to Floor 2 if floor not directly in mock)
  const currentRooms = BUILDING_ROOMS[activeFloor] || BUILDING_ROOMS[2];

  // Incidents for current building and current floor
  const floorIncidents = incidents.filter(
    (inc) => inc.buildingId === activeBuilding.id && inc.floor === activeFloor
  );

  // Pan handlers
  const handleMouseDown = (e) => {
    // Only drag on canvas background, not when clicking rooms or pins
    if (e.target.tagName === 'svg' || e.target.classList.contains('canvas-background')) {
      setIsPanning(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isPanning) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const resetCamera = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Convert 2D coordinates to Isometric projection
  // isoX = (x - y) * cos(30deg)
  // isoY = (x + y) * sin(30deg)
  const toIsometric = (x, y, z = 0) => {
    const rad = Math.PI / 6; // 30 degrees
    const isoX = 400 + (x - y) * Math.cos(rad);
    const isoY = 160 + (x + y) * Math.sin(rad) - z * 24;
    return { x: isoX, y: isoY };
  };

  // Helper for polygon points in isometric
  const getIsoRoomPoints = (room, zOffset = 0) => {
    const p1 = toIsometric(room.x, room.y, zOffset);
    const p2 = toIsometric(room.x + room.width, room.y, zOffset);
    const p3 = toIsometric(room.x + room.width, room.y + room.height, zOffset);
    const p4 = toIsometric(room.x, room.y + room.height, zOffset);
    return `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`;
  };

  // Side walls for isometric extrusion (giving realistic 3D architectural slab feeling)
  const getIsoWallLeft = (room, wallHeight = 16) => {
    const p4 = toIsometric(room.x, room.y + room.height, 0);
    const p3 = toIsometric(room.x + room.width, room.y + room.height, 0);
    return `${p4.x},${p4.y} ${p3.x},${p3.y} ${p3.x},${p3.y + wallHeight} ${p4.x},${p4.y + wallHeight}`;
  };

  const getIsoWallRight = (room, wallHeight = 16) => {
    const p2 = toIsometric(room.x + room.width, room.y, 0);
    const p3 = toIsometric(room.x + room.width, room.y + room.height, 0);
    return `${p2.x},${p2.y} ${p3.x},${p3.y} ${p3.x},${p3.y + wallHeight} ${p2.x},${p2.y + wallHeight}`;
  };

  const getCenterOfRoom = (room) => {
    if (viewMode === '3D') {
      return toIsometric(room.x + room.width / 2, room.y + room.height / 2, 0);
    }
    return { x: room.x + room.width / 2, y: room.y + room.height / 2 };
  };

  const getIncidentPos = (inc) => {
    if (viewMode === '3D') {
      return toIsometric(inc.coords.x, inc.coords.y, 2);
    }
    return { x: inc.coords.x, y: inc.coords.y };
  };

  const handleRoomClick = (room) => {
    if (onRoomClickForReport) {
      onRoomClickForReport(room);
    } else {
      // Default: set preselected and open modal
      setPreselectedRoom(room);
      setIsNewIncidentModalOpen(true);
    }
  };

  return (
    <div
      className="relative w-full h-[580px] lg:h-[640px] bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Background Architectural Grid Pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #38bdf8 1px, transparent 0)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* TOP FLOATING CONTROLS: Plantas & Vista */}
      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none z-20">
        {/* Selector de Plantas (Pill selector) */}
        <div className="flex items-center bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/80 shadow-lg pointer-events-auto">
          <span className="text-xs font-semibold text-slate-400 px-2.5 py-1 flex items-center gap-1.5 border-r border-slate-700/60 mr-1">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Nivel:</span>
          </span>
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3].map((floorNum) => {
              const countOnFloor = incidents.filter(
                (i) => i.buildingId === activeBuilding.id && i.floor === floorNum && i.status !== 'Resuelta'
              ).length;
              const isActive = activeFloor === floorNum;
              return (
                <button
                  key={floorNum}
                  onClick={() => setActiveFloor(floorNum)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 ring-1 ring-blue-400'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  Planta {floorNum}
                  {countOnFloor > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                        isActive ? 'bg-white text-blue-700' : 'bg-red-500/80 text-white'
                      }`}
                    >
                      {countOnFloor}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Alternador 3D Isométrico vs 2D Cenital */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700/80 shadow-lg flex items-center gap-1">
            <button
              onClick={() => setViewMode('3D')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                viewMode === '3D'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Isométrico</span>
            </button>
            <button
              onClick={() => setViewMode('2D')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                viewMode === '2D'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Square className="w-3.5 h-3.5" />
              <span>Plano Cenital 2D</span>
            </button>
          </div>
        </div>
      </div>

      {/* FLOATING ACTION TOOLBAR: Cámara y Pines (Right Side) */}
      <div className="absolute right-4 top-20 flex flex-col gap-2 z-20 pointer-events-auto">
        <div className="bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/80 shadow-xl flex flex-col gap-1">
          <button
            onClick={() => setZoomLevel((z) => Math.min(z + 0.2, 2.2))}
            title="Aumentar Zoom"
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(z - 0.2, 0.6))}
            title="Reducir Zoom"
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <div className="w-full h-px bg-slate-800 my-0.5" />
          <button
            onClick={resetCamera}
            title="Centrar Vista"
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowPins((v) => !v)}
            title={showPins ? 'Ocultar Pines' : 'Mostrar Pines'}
            className={`p-2 rounded-lg transition-colors ${
              showPins ? 'text-blue-400 bg-blue-950/40' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
            }`}
          >
            {showPins ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
        </div>

        {/* Rosa de los vientos / Brújula arquitectónica */}
        <div className="bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-slate-700/80 shadow-lg flex flex-col items-center justify-center text-slate-400">
          <Compass className="w-5 h-5 text-blue-400 transform -rotate-45" />
          <span className="text-[9px] font-bold tracking-wider mt-0.5 text-slate-300">NORTE</span>
        </div>
      </div>

      {/* FOOTER INFO BAR (Bottom Left) */}
      <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-3 pointer-events-none">
        <div className="bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/80 text-[11px] text-slate-300 flex items-center gap-2 pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-white">{activeBuilding.name}</span>
          <span className="text-slate-500">|</span>
          <span className="text-blue-400 font-medium">Planta {activeFloor}</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">Escala 1:100 · BIM {activeBuilding.modelVersion}</span>
        </div>

        {simplified && (
          <div className="bg-blue-600/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-[11px] text-white flex items-center gap-1.5 shadow-lg shadow-blue-500/20 pointer-events-auto animate-pulse">
            <Plus className="w-3.5 h-3.5" />
            <span>Haz clic en un aula para reportar una avería</span>
          </div>
        )}
      </div>

      {/* SVG INTERACTIVE ARCHITECTURAL CANVAS */}
      <div className="w-full h-full cursor-grab active:cursor-grabbing flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 820 600"
          className="w-full h-full max-w-full max-h-full transition-transform duration-300 ease-out canvas-background"
          style={{
            transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
            transformOrigin: 'center center'
          }}
        >
          <defs>
            {/* Gradients for 3D room slabs */}
            <linearGradient id="roomFloorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="roomHoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="slabBaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#090d16" stopOpacity="0.7" />
            </linearGradient>
            
            {/* Drop shadow filters for pins */}
            <filter id="pinShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.6" />
            </filter>
          </defs>

          {/* 3D ISOMETRIC VIEW */}
          {viewMode === '3D' && (
            <g id="isometric-building-layer">
              {/* Floor Slab Foundation (Basement / Ground Shadow) */}
              <polygon
                points={
                  `${toIsometric(180, 210, -1).x},${toIsometric(180, 210, -1).y} ` +
                  `${toIsometric(650, 210, -1).x},${toIsometric(650, 210, -1).y} ` +
                  `${toIsometric(650, 490, -1).x},${toIsometric(650, 490, -1).y} ` +
                  `${toIsometric(180, 490, -1).x},${toIsometric(180, 490, -1).y}`
                }
                fill="url(#slabBaseGrad)"
                stroke="#334155"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Side Extrusions for the whole building block */}
              <polygon
                points={
                  `${toIsometric(180, 490, 0).x},${toIsometric(180, 490, 0).y} ` +
                  `${toIsometric(650, 490, 0).x},${toIsometric(650, 490, 0).y} ` +
                  `${toIsometric(650, 490, 0).x},${toIsometric(650, 490, 0).y + 20} ` +
                  `${toIsometric(180, 490, 0).x},${toIsometric(180, 490, 0).y + 20}`
                }
                fill="#0f172a"
                stroke="#1e293b"
                strokeWidth="1"
              />
              <polygon
                points={
                  `${toIsometric(650, 210, 0).x},${toIsometric(650, 210, 0).y} ` +
                  `${toIsometric(650, 490, 0).x},${toIsometric(650, 490, 0).y} ` +
                  `${toIsometric(650, 490, 0).x},${toIsometric(650, 490, 0).y + 20} ` +
                  `${toIsometric(650, 210, 0).x},${toIsometric(650, 210, 0).y + 20}`
                }
                fill="#0b0f19"
                stroke="#1e293b"
                strokeWidth="1"
              />

              {/* ROOMS / SPACES IN ISOMETRIC */}
              {currentRooms.map((room) => {
                const isHovered = hoveredRoom?.id === room.id;
                const roomIncidents = floorIncidents.filter((i) => i.roomId === room.id);
                const hasHigh = roomIncidents.some((i) => i.priority === 'Alta' && i.status !== 'Resuelta');
                const center = getCenterOfRoom(room);

                return (
                  <g
                    key={room.id}
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredRoom(room)}
                    onMouseLeave={() => setHoveredRoom(null)}
                    onClick={() => handleRoomClick(room)}
                  >
                    {/* Isometric Walls Extrusion */}
                    <polygon
                      points={getIsoWallLeft(room, 12)}
                      fill={isHovered ? '#1e3a8a' : '#0b1120'}
                      stroke="#1e293b"
                      strokeWidth="0.8"
                    />
                    <polygon
                      points={getIsoWallRight(room, 12)}
                      fill={isHovered ? '#172554' : '#080d1a'}
                      stroke="#1e293b"
                      strokeWidth="0.8"
                    />

                    {/* Room Floor Top Face */}
                    <polygon
                      points={getIsoRoomPoints(room, 0)}
                      fill={
                        isHovered
                          ? 'url(#roomHoverGrad)'
                          : hasHigh
                          ? '#7f1d1d'
                          : 'url(#roomFloorGrad)'
                      }
                      fillOpacity={hasHigh ? 0.4 : 1}
                      stroke={
                        isHovered
                          ? '#60a5fa'
                          : hasHigh
                          ? '#ef4444'
                          : '#334155'
                      }
                      strokeWidth={isHovered || hasHigh ? '2' : '1'}
                    />

                    {/* Architectural inner grid inside room */}
                    <line
                      x1={toIsometric(room.x + 8, room.y + 8, 0).x}
                      y1={toIsometric(room.x + 8, room.y + 8, 0).y}
                      x2={toIsometric(room.x + room.width - 8, room.y + 8, 0).x}
                      y2={toIsometric(room.x + room.width - 8, room.y + 8, 0).y}
                      stroke="#38bdf8"
                      strokeOpacity={isHovered ? '0.4' : '0.1'}
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />

                    {/* Room Name & Code Label in Isometric */}
                    <text
                      x={center.x}
                      y={center.y - 4}
                      textAnchor="middle"
                      fill={isHovered ? '#ffffff' : '#94a3b8'}
                      fontSize="10"
                      fontWeight="bold"
                      className="pointer-events-none drop-shadow-md"
                    >
                      {room.name}
                    </text>
                    <text
                      x={center.x}
                      y={center.y + 9}
                      textAnchor="middle"
                      fill={isHovered ? '#93c5fd' : '#64748b'}
                      fontSize="8"
                      fontFamily="monospace"
                      className="pointer-events-none"
                    >
                      {room.code} · {room.area}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* 2D CENITAL BLUEPRINT VIEW */}
          {viewMode === '2D' && (
            <g id="cenital-blueprint-layer" transform="translate(110, 40)">
              {/* Outer Boundary Wall */}
              <rect
                x="190"
                y="230"
                width="440"
                height="250"
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth="3"
                rx="8"
              />

              {/* Blueprint Grid Lines */}
              {Array.from({ length: 9 }).map((_, idx) => (
                <line
                  key={`v-${idx}`}
                  x1={200 + idx * 50}
                  y1="230"
                  x2={200 + idx * 50}
                  y2="480"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                  strokeDasharray="2 2"
                />
              ))}
              {Array.from({ length: 5 }).map((_, idx) => (
                <line
                  key={`h-${idx}`}
                  x1="190"
                  y1={240 + idx * 50}
                  x2="630"
                  y2={240 + idx * 50}
                  stroke="#1e293b"
                  strokeWidth="0.8"
                  strokeDasharray="2 2"
                />
              ))}

              {/* Rooms in 2D Top View */}
              {currentRooms.map((room) => {
                const isHovered = hoveredRoom?.id === room.id;
                const roomIncidents = floorIncidents.filter((i) => i.roomId === room.id);
                const hasHigh = roomIncidents.some((i) => i.priority === 'Alta' && i.status !== 'Resuelta');

                return (
                  <g
                    key={room.id}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredRoom(room)}
                    onMouseLeave={() => setHoveredRoom(null)}
                    onClick={() => handleRoomClick(room)}
                  >
                    <rect
                      x={room.x}
                      y={room.y}
                      width={room.width}
                      height={room.height}
                      fill={
                        isHovered
                          ? '#1e3a8a'
                          : hasHigh
                          ? '#450a0a'
                          : '#1e293b'
                      }
                      fillOpacity={isHovered ? 0.9 : 0.75}
                      stroke={
                        isHovered
                          ? '#60a5fa'
                          : hasHigh
                          ? '#ef4444'
                          : '#475569'
                      }
                      strokeWidth={isHovered ? '2' : '1.2'}
                      rx="4"
                    />

                    {/* Room center texts */}
                    <text
                      x={room.x + room.width / 2}
                      y={room.y + room.height / 2 - 4}
                      textAnchor="middle"
                      fill={isHovered ? '#ffffff' : '#f1f5f9'}
                      fontSize="11"
                      fontWeight="bold"
                      className="pointer-events-none"
                    >
                      {room.name}
                    </text>
                    <text
                      x={room.x + room.width / 2}
                      y={room.y + room.height / 2 + 10}
                      textAnchor="middle"
                      fill={isHovered ? '#93c5fd' : '#94a3b8'}
                      fontSize="9"
                      fontFamily="monospace"
                      className="pointer-events-none"
                    >
                      {room.code} · Cap: {room.capacity}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* INTERACTIVE INCIDENT PINS (HOTSPOTS) */}
          {showPins && (
            <g id="incident-pins-layer" transform={viewMode === '2D' ? 'translate(110, 40)' : ''}>
              {floorIncidents.map((incident) => {
                const pos = getIncidentPos(incident);
                const isSelected = selectedIncidentId === incident.id;
                const isResolved = incident.status === 'Resuelta';
                const isHigh = incident.priority === 'Alta' && !isResolved;
                const isMedium = incident.priority === 'Media' && !isResolved;
                const isLow = incident.priority === 'Baja' && !isResolved;

                // Color configuration
                let pinColor = '#3B82F6'; // Blue
                let pingClass = '';
                if (isResolved) {
                  pinColor = '#10B981'; // Green
                } else if (isHigh) {
                  pinColor = '#EF4444'; // Red
                  pingClass = 'animate-ping';
                } else if (isMedium) {
                  pinColor = '#F59E0B'; // Amber
                  pingClass = 'animate-ping';
                }

                return (
                  <g
                    key={incident.id}
                    className="cursor-pointer group"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectIncident(incident);
                    }}
                  >
                    {/* Pulsing ring animation for active incidents */}
                    {!isResolved && (
                      <circle
                        cx={pos.x}
                        cy={pos.y - 12}
                        r="14"
                        fill={pinColor}
                        fillOpacity="0.3"
                        className={pingClass}
                        style={{ transformOrigin: `${pos.x}px ${pos.y - 12}px` }}
                      />
                    )}

                    {/* Pin Shadow on floor */}
                    <ellipse
                      cx={pos.x}
                      cy={pos.y}
                      rx="7"
                      ry="3.5"
                      fill="#000000"
                      fillOpacity="0.6"
                    />

                    {/* Pin Stem */}
                    <line
                      x1={pos.x}
                      y1={pos.y}
                      x2={pos.x}
                      y2={pos.y - 12}
                      stroke={pinColor}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {/* Pin Head Bubble with Code Number */}
                    <g
                      transform={`translate(${pos.x}, ${pos.y - 14})`}
                      filter="url(#pinShadow)"
                      className="transition-transform duration-200 group-hover:scale-125"
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r={isSelected ? '12' : '10'}
                        fill={pinColor}
                        stroke="#ffffff"
                        strokeWidth={isSelected ? '2.5' : '1.5'}
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize={isSelected ? '8' : '7'}
                        fontWeight="900"
                        fontFamily="system-ui"
                      >
                        {incident.codeNumber.replace('#', '')}
                      </text>
                    </g>

                    {/* Floating Tooltip Pill on Pin Hover / Selection */}
                    <g
                      transform={`translate(${pos.x}, ${pos.y - 34})`}
                      className={`transition-opacity duration-150 ${
                        isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <rect
                        x="-75"
                        y="-16"
                        width="150"
                        height="26"
                        rx="6"
                        fill="#0f172a"
                        stroke={pinColor}
                        strokeWidth="1.2"
                        className="shadow-xl"
                      />
                      <text
                        x="0"
                        y="0"
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="9"
                        fontWeight="bold"
                      >
                        {incident.title.length > 22
                          ? incident.title.substring(0, 20) + '...'
                          : incident.title}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Hovered Room Info Card (Bottom Center) */}
      {hoveredRoom && (
        <div className="absolute bottom-4 right-4 bg-slate-900/95 backdrop-blur-md p-3 rounded-xl border border-blue-500/40 shadow-2xl flex items-center gap-3 z-30 pointer-events-none animate-fadeIn">
          <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg">
            <Box className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">{hoveredRoom.name}</span>
              <span className="text-[10px] bg-slate-800 text-blue-300 px-1.5 py-0.5 rounded font-mono">
                {hoveredRoom.code}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Superficie: <strong className="text-slate-200">{hoveredRoom.area}</strong> · Capacidad: <strong className="text-slate-200">{hoveredRoom.capacity} pax</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
