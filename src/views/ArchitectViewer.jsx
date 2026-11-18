import React, { useState } from 'react';
import {
  Box,
  UploadCloud,
  ListTodo,
  FileCode2,
  History,
  Layers,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronDown,
  Building,
  HardHat,
  Filter,
  Plus,
  Euro,
  ExternalLink,
  ShieldCheck,
  FileText
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Building3DCanvas } from '../components/Building3DCanvas';
import { IncidentInspector } from '../components/IncidentInspector';

export const ArchitectViewer = ({ activeTab, setActiveTab }) => {
  const {
    activeBuilding,
    activeBuildingId,
    setActiveBuildingId,
    buildings,
    incidents,
    handleSelectIncident,
    setIsUploadModelModalOpen,
    setIsNewIncidentModalOpen
  } = useApp();

  const [filterPriority, setFilterPriority] = useState('Todos');
  const [filterStatus, setFilterStatus] = useState('Todos');

  // Incidents for this building
  const buildingIncidents = incidents.filter((i) => i.buildingId === activeBuilding.id);

  const filteredIncidents = buildingIncidents.filter((i) => {
    const matchP = filterPriority === 'Todos' || i.priority === filterPriority;
    const matchS = filterStatus === 'Todos' || i.status === filterStatus;
    return matchP && matchS;
  });

  const totalCost = buildingIncidents.reduce((sum, i) => sum + (i.estimatedCost || 0), 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* CONTEXTUAL HEADER: Selector de Edificio + Botón Subir Modelo 3D */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
            <HardHat className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Edificio bajo gestión:</span>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Ana Martínez (Responsable)
              </span>
            </div>
            {/* Building dropdown */}
            <div className="relative mt-1">
              <select
                value={activeBuilding.id}
                onChange={(e) => setActiveBuildingId(e.target.value)}
                className="appearance-none text-base sm:text-lg font-extrabold text-slate-900 pr-8 bg-transparent hover:text-blue-600 focus:outline-none cursor-pointer"
              >
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code}) — {b.campus}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Action Button: Subir / Actualizar Modelo 3D (.IFC / .GLB) */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsUploadModelModalOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Subir / Actualizar Modelo 3D (.IFC / .GLB)</span>
          </button>
        </div>
      </div>

      {/* 1. SECCIÓN PRINCIPAL: VISOR 3D DEL EDIFICIO (CENTRAL PIECE) */}
      {activeTab === 'viewer-3d' && (
        <div className="space-y-4">
          {/* Quick Metrics Bar above 3D */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Incidencias Edificio</span>
                <span className="text-xl font-extrabold text-slate-800">{buildingIncidents.length}</span>
              </div>
              <span className="text-xs bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded">
                {buildingIncidents.filter(i => i.status !== 'Resuelta').length} activas
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Modelo Compilado</span>
                <span className="text-sm font-extrabold text-slate-800">{activeBuilding.modelVersion}</span>
              </div>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded">
                {activeBuilding.modelStatus}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Coste Estimado Total</span>
                <span className="text-base font-extrabold text-slate-800">{totalCost} €</span>
              </div>
              <Euro className="w-4 h-4 text-slate-400" />
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Superficie BIM</span>
                <span className="text-sm font-extrabold text-slate-800">{activeBuilding.totalArea}</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">{activeBuilding.floors} Plantas</span>
            </div>
          </div>

          {/* Interactive 3D/2.5D Canvas */}
          <Building3DCanvas />

          {/* Incident Hotspots Quick Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Box className="w-4 h-4 text-blue-600" />
                <span>Pines y Puntos Calientes Activos en el Edificio</span>
              </span>
              <span className="text-xs text-slate-500">
                Haz clic en cualquier pin o tarjeta para inspeccionar su ficha técnica
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {buildingIncidents.map((inc) => {
                const isResolved = inc.status === 'Resuelta';
                return (
                  <div
                    key={inc.id}
                    onClick={() => handleSelectIncident(inc)}
                    className="p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-sm bg-slate-50/50 hover:bg-white transition-all cursor-pointer flex flex-col justify-between space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-black font-mono px-2 py-0.5 rounded ${
                          isResolved
                            ? 'bg-emerald-100 text-emerald-800'
                            : inc.priority === 'Alta'
                            ? 'bg-red-100 text-red-800'
                            : inc.priority === 'Media'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {inc.codeNumber}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        P{inc.floor} · {inc.roomName}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {inc.title}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>{inc.status}</span>
                      <span className="font-semibold text-slate-700">
                        {inc.estimatedCost ? `${inc.estimatedCost} €` : 'Sin coste'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. SECCIÓN: LISTA DE INCIDENCIAS */}
      {activeTab === 'incidents-list' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Incidencias de {activeBuilding.name}
              </h2>
              <p className="text-xs text-slate-500">
                Gestión operativa, asignación de costes y cambios de estado
              </p>
            </div>

            {/* Quick Filters */}
            <div className="flex items-center gap-2">
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium"
              >
                <option value="Todos">Todas las prioridades</option>
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium"
              >
                <option value="Todos">Todos los estados</option>
                <option value="Abierta">Abierta</option>
                <option value="En proceso">En proceso</option>
                <option value="Resuelta">Resuelta</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3.5">Código</th>
                  <th className="p-3.5">Ubicación</th>
                  <th className="p-3.5">Título / Problema</th>
                  <th className="p-3.5">Prioridad</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5">Notificante</th>
                  <th className="p-3.5 text-right">Coste (€)</th>
                  <th className="p-3.5 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredIncidents.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => handleSelectIncident(inc)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="p-3.5 font-mono font-bold text-blue-600">{inc.codeNumber}</td>
                    <td className="p-3.5">
                      <span className="font-bold text-slate-800">Planta {inc.floor}</span> · {inc.roomName}
                    </td>
                    <td className="p-3.5 font-medium text-slate-800">{inc.title}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inc.priority === 'Alta'
                            ? 'bg-red-100 text-red-700'
                            : inc.priority === 'Media'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {inc.priority}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inc.status === 'Resuelta'
                            ? 'bg-emerald-100 text-emerald-800'
                            : inc.status === 'En proceso'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {inc.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-600">{inc.reporter}</td>
                    <td className="p-3.5 text-right font-bold text-slate-800">
                      {inc.estimatedCost ? `${inc.estimatedCost} €` : '—'}
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectIncident(inc);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
                      >
                        Abrir Ficha
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. SECCIÓN: GESTIÓN DEL MODELO 3D */}
      {activeTab === 'model-bim' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Gestión del Modelo 3D BIM — {activeBuilding.name}
              </h2>
              <p className="text-xs text-slate-500">
                Historial de revisiones geométricas y capas paramétricas
              </p>
            </div>
            <button
              onClick={() => setIsUploadModelModalOpen(true)}
              className="px-3.5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors flex items-center gap-1.5"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Subir Nueva Versión</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Capas BIM activas */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Capas y Disciplinas BIM Sincronizadas</span>
              </h3>
              {[
                { name: 'Arquitectura y Tabiquería', format: 'IfcWall / IfcSpace', active: true, count: '142 elementos' },
                { name: 'Climatización y Ventilación (HVAC)', format: 'IfcDuctSegment / IfcFlowTerminal', active: true, count: '68 unidades' },
                { name: 'Instalación Eléctrica y Alumbrado', format: 'IfcLightFixture / IfcCableCarrier', active: true, count: '210 puntos' },
                { name: 'Fontanería y Evacuación', format: 'IfcSanitaryTerminal / IfcPipe', active: true, count: '45 aparatos' },
              ].map((layer, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800 block">{layer.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{layer.format}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    {layer.count}
                  </span>
                </div>
              ))}
            </div>

            {/* Historial de versiones */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <History className="w-4 h-4 text-blue-600" />
                <span>Historial de Versiones IFC / GLB</span>
              </h3>
              {[
                { version: 'v2.4 (Actual)', date: '18 Nov 2026', author: 'Ana Martínez', desc: 'Revisión MEP planta 2 y 3. Incorporación de splits Daikin.' },
                { version: 'v2.3', date: '04 Nov 2026', author: 'Ana Martínez', desc: 'Ajuste de tabiquería en Aula Magna y laboratorios.' },
                { version: 'v2.0', date: '15 Oct 2026', author: 'Oficina Técnica UA', desc: 'Carga inicial del gemelo digital IFC4.' },
              ].map((rev, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900">{rev.version}</span>
                    <span className="text-[10px] text-slate-400">{rev.date}</span>
                  </div>
                  <p className="text-slate-600 text-[11px] mb-1">{rev.desc}</p>
                  <span className="text-[10px] text-blue-600 font-medium">Por: {rev.author}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. SECCIÓN: HISTORIAL DE MANTENIMIENTO */}
      {activeTab === 'maintenance-history' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Historial de Mantenimiento Preventivo y Correctivo
            </h2>
            <p className="text-xs text-slate-500">
              Registro histórico de actuaciones, costes y verificaciones técnicas
            </p>
          </div>

          <div className="space-y-3">
            {[
              { id: 'OT-8821', title: 'Sustitución bombín cerradura antipánico', room: 'Entrada Principal (Planta 0)', date: '16 Nov 2026', cost: '85 €', status: 'Verificada y Cerrada', tech: 'Ana Martínez' },
              { id: 'OT-8794', title: 'Limpieza y desinfección filtros Fan-coils', room: 'Aula Magna y Aulas P1', date: '02 Nov 2026', cost: '420 €', status: 'Verificada y Cerrada', tech: 'Ana Martínez' },
              { id: 'OT-8710', title: 'Calibración luminarias de emergencia P0-P3', room: 'Todas las plantas', date: '14 Oct 2026', cost: '210 €', status: 'Verificada y Cerrada', tech: 'Carlos Ruiz' }
            ].map((item) => (
              <div key={item.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono font-bold text-blue-600">{item.id}</span>
                    <span className="font-bold text-slate-900">{item.title}</span>
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    Ubicación: <strong className="text-slate-700">{item.room}</strong> · Realizada el: {item.date}
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-auto">
                  <div className="text-right">
                    <span className="font-extrabold text-slate-800 text-sm block">{item.cost}</span>
                    <span className="text-[10px] text-emerald-600 font-bold">{item.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Slide-out Inspector Drawer */}
      <IncidentInspector />
    </div>
  );
};
