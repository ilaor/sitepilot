import React, { useState } from 'react';
import {
  Send,
  Plus,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  ThumbsUp,
  Building,
  ChevronDown,
  Layers,
  Info,
  Calendar,
  MessageSquare,
  Eye,
  Trash2,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Building3DCanvas } from '../components/Building3DCanvas';
import { IncidentInspector } from '../components/IncidentInspector';

export const StudentPortal = ({ activeTab, setActiveTab }) => {
  const {
    activeBuilding,
    activeBuildingId,
    setActiveBuildingId,
    buildings,
    activeFloor,
    setActiveFloor,
    incidents,
    setIsNewIncidentModalOpen,
    setPreselectedRoom,
    handleSelectIncident,
    toggleAffectedMe,
    deleteIncident,
    addToast
  } = useApp();

  // Incidents reported by this student (Javier Pérez)
  const myIncidents = incidents.filter(
    (i) => i.reporter.toLowerCase().includes('javier') || i.reporterEmail?.includes('javier')
  );

  const handleRoomClickToReport = (room) => {
    setPreselectedRoom(room);
    setIsNewIncidentModalOpen(true);
    addToast(
      `Seleccionada: ${room.name} (${room.code}). Completa los detalles del aviso.`,
      'info'
    );
  };

  const handleViewIn3D = (incident) => {
    setActiveBuildingId(incident.buildingId);
    setActiveFloor(incident.floor);
    setActiveTab('student-report');
    handleSelectIncident(incident);
    addToast(
      `Enfocando incidencia ${incident.codeNumber} en Planta ${incident.floor} (${incident.roomName}).`,
      'info'
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* 1. SECCIÓN: EXPLORAR EDIFICIO Y REPORTAR */}
      {activeTab === 'student-report' && (
        <div className="space-y-5">
          {/* Top Quick Selection & CTA Header */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  ¿En qué edificio te encuentras?
                </span>
                <div className="relative mt-0.5">
                  <select
                    value={activeBuilding.id}
                    onChange={(e) => setActiveBuildingId(e.target.value)}
                    className="appearance-none text-base sm:text-lg font-extrabold text-slate-900 pr-8 bg-transparent hover:text-blue-600 focus:outline-none cursor-pointer"
                  >
                    {buildings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Main Action Button */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setPreselectedRoom(null);
                  setIsNewIncidentModalOpen(true);
                }}
                className="w-full md:w-auto px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Reportar Nueva Incidencia</span>
              </button>
            </div>
          </div>

          {/* Helper Banner for Students */}
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 border border-blue-200 p-3.5 sm:p-4 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 text-white rounded-xl shadow-xs shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <p className="text-xs sm:text-sm text-slate-700 font-medium">
                <strong>¿Ves una avería en el aula?</strong> Haz clic sobre cualquier sala del modelo 3D para posicionar tu reporte, o pulsa en las incidencias existentes para indicar <em>"+1 Me afecta también"</em>.
              </p>
            </div>
          </div>

          {/* Interactive 3D Canvas (Simplified with student interactions) */}
          <Building3DCanvas
            simplified={true}
            onRoomClickForReport={handleRoomClickToReport}
          />

          {/* Community Active Incidents (Avoid Duplicates) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span>Incidencias ya reportadas en {activeBuilding.name}</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Si tu problema ya está en la lista, no crees un duplicado: pulsa <em>"+1 Me afecta"</em> para darle mayor prioridad
                </p>
              </div>

              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                Planta {activeFloor}
              </span>
            </div>

            {/* List of incidents on this floor */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {incidents
                .filter((i) => i.buildingId === activeBuilding.id && i.floor === activeFloor)
                .map((inc) => {
                  const isResolved = inc.status === 'Resuelta';

                  return (
                    <div
                      key={inc.id}
                      className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/60 flex flex-col justify-between space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border text-blue-600">
                              {inc.codeNumber}
                            </span>
                            <span className="text-xs font-bold text-slate-700">
                              {inc.roomName}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                                isResolved
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {inc.status}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 leading-tight">
                            {inc.title}
                          </h4>
                          <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">
                            {inc.description}
                          </p>
                        </div>
                      </div>

                      {/* Footer with "+1 Me afecta también" */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                        <span className="text-[11px] text-slate-500">
                          {inc.affectedCount} alumnos afectados
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSelectIncident(inc)}
                            className="text-xs text-blue-600 hover:underline font-semibold"
                          >
                            Ver detalles
                          </button>

                          <button
                            onClick={() => toggleAffectedMe(inc.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                              inc.hasAffectedMe
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-50'
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>{inc.hasAffectedMe ? 'Me afecta ✓' : '+1 Me afecta'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* 2. SECCIÓN: MIS INCIDENCIAS REPORTADAS */}
      {activeTab === 'student-history' && (
        <div className="space-y-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Mis Incidencias Reportadas ({myIncidents.length})
              </h2>
              <p className="text-xs text-slate-500">
                Historial de avisos enviados por ti y seguimiento de las respuestas del equipo de arquitectura
              </p>
            </div>
            <button
              onClick={() => {
                setPreselectedRoom(null);
                setIsNewIncidentModalOpen(true);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nuevo Reporte</span>
            </button>
          </div>

          {/* Cards of my incidents */}
          <div className="space-y-4">
            {myIncidents.length > 0 ? (
              myIncidents.map((inc) => {
                const isResolved = inc.status === 'Resuelta';
                const isInProgress = inc.status === 'En proceso';

                return (
                  <div
                    key={inc.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 hover:shadow-sm transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-sm text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {inc.codeNumber}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">
                          {inc.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            isResolved
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isInProgress
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {isResolved ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : isInProgress ? (
                            <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                          )}
                          {inc.status}
                        </span>
                      </div>
                    </div>

                    {/* Location & Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="text-slate-600 space-y-1">
                        <div>
                          Ubicación: <strong className="text-slate-800">{inc.buildingName}</strong>
                        </div>
                        <div>
                          Planta y Sala: <strong className="text-slate-800">Planta {inc.floor} · {inc.roomName}</strong>
                        </div>
                        <div className="text-slate-400 text-[11px] flex items-center gap-1 pt-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Reportado el: {inc.date}</span>
                        </div>
                      </div>

                      {/* Technician Response / Notes */}
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                        <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider flex items-center gap-1 mb-1">
                          <MessageSquare className="w-3 h-3" />
                          Respuesta de la Arquitecta Responsable ({inc.assignedTo}):
                        </span>
                        <p className="text-slate-700 italic">
                          "{inc.technicalNotes || 'El equipo técnico está planificando la visita de inspección.'}"
                        </p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 flex items-center justify-end gap-3 text-xs">
                      <button
                        onClick={() => {
                          if (window.confirm('¿Deseas retirar o cancelar este reporte?')) {
                            deleteIncident(inc.id);
                          }
                        }}
                        className="text-slate-500 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        Cancelar Reporte
                      </button>

                      <button
                        onClick={() => handleViewIn3D(inc)}
                        className="bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver en el Modelo 3D</span>
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500">
                <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-bold text-slate-800 mb-1">No tienes incidencias reportadas activas</h3>
                <p className="text-xs text-slate-400">
                  Cuando reportes cualquier avería o daño en un edificio aparecerá aquí con su estado y seguimiento.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Slide-out Inspector Drawer */}
      <IncidentInspector />
    </div>
  );
};
