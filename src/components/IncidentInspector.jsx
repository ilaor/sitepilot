import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Calendar,
  User,
  AlertCircle,
  Clock,
  CheckCircle2,
  Trash2,
  Save,
  Euro,
  FileText,
  ThumbsUp,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  ImageIcon
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const IncidentInspector = () => {
  const {
    selectedIncident,
    isInspectorOpen,
    closeInspector,
    updateIncident,
    deleteIncident,
    toggleAffectedMe,
    currentRole,
    addToast
  } = useApp();

  const [notes, setNotes] = useState('');
  const [cost, setCost] = useState('');
  const [priority, setPriority] = useState('Media');
  const [isPhotoExpanded, setIsPhotoExpanded] = useState(false);

  useEffect(() => {
    if (selectedIncident) {
      setNotes(selectedIncident.technicalNotes || '');
      setCost(selectedIncident.estimatedCost !== undefined ? String(selectedIncident.estimatedCost) : '0');
      setPriority(selectedIncident.priority || 'Media');
    }
  }, [selectedIncident]);

  if (!isInspectorOpen || !selectedIncident) return null;

  const isResolved = selectedIncident.status === 'Resuelta';
  const isInProgress = selectedIncident.status === 'En proceso';
  const isOpen = selectedIncident.status === 'Abierta';

  const handleStatusChange = (newStatus) => {
    updateIncident(selectedIncident.id, {
      status: newStatus,
      history: [
        {
          date: 'Hoy · Recién actualizado',
          user: currentRole === 'ARCHITECT' ? 'Ana Martínez' : 'Admin UA',
          action: `Estado cambiado a "${newStatus}"`
        },
        ...(selectedIncident.history || [])
      ]
    });

    addToast(
      `Incidencia ${selectedIncident.codeNumber} actualizada a estado: ${newStatus}.`,
      newStatus === 'Resuelta' ? 'success' : 'info',
      'Estado Actualizado'
    );
  };

  const handleSaveChanges = () => {
    const numCost = parseFloat(cost) || 0;
    updateIncident(selectedIncident.id, {
      technicalNotes: notes,
      estimatedCost: numCost,
      priority: priority,
      history: [
        {
          date: 'Hoy · Recién guardado',
          user: currentRole === 'ARCHITECT' ? 'Ana Martínez' : 'Admin UA',
          action: `Nota técnica y coste estimado (${numCost} €) actualizados`
        },
        ...(selectedIncident.history || [])
      ]
    });

    addToast(
      `Ficha técnica de ${selectedIncident.codeNumber} guardada correctamente.`,
      'success',
      'Cambios Guardados'
    );
  };

  const handleDelete = () => {
    if (window.confirm(`¿Estás seguro de descartar o eliminar la incidencia ${selectedIncident.codeNumber}?`)) {
      deleteIncident(selectedIncident.id);
    }
  };

  return (
    <>
      {/* Semi-transparent Backdrop for mobile */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
        onClick={closeInspector}
      />

      {/* Inspector Panel */}
      <aside aria-label="Ficha de la incidencia" className="fixed top-0 right-0 bottom-0 w-full sm:w-[460px] bg-white border-l border-slate-200 z-50 shadow-2xl flex flex-col overflow-hidden animate-slideLeft">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-black font-mono tracking-wider ${
                isResolved
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : selectedIncident.priority === 'Alta'
                  ? 'bg-red-100 text-red-800 border border-red-300'
                  : selectedIncident.priority === 'Media'
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-blue-100 text-blue-800 border border-blue-300'
              }`}
            >
              {selectedIncident.codeNumber}
            </span>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Ficha Técnica
            </span>
          </div>

          <button
            onClick={closeInspector}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            aria-label="Cerrar inspector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Title & Status Badge */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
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
                {selectedIncident.status}
              </span>

              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 font-medium">
                {selectedIncident.category}
              </span>
            </div>

            <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
              {selectedIncident.title}
            </h2>
          </div>

          {/* Location details card */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-500 block">Ubicación BIM en el edificio:</span>
                <span className="font-bold text-slate-800">
                  {selectedIncident.buildingName} · Planta {selectedIncident.floor} · {selectedIncident.roomName}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {selectedIncident.date}
              </span>
              <span className="flex items-center gap-1 text-slate-700 font-medium">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {selectedIncident.reporter}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Descripción reportada
            </h3>
            <p className="text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed">
              {selectedIncident.description}
            </p>
          </div>

          {/* Simulated Photo Preview */}
          {selectedIncident.photo && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" />
                  Fotografía adjunta
                </h3>
                <span className="text-[11px] text-blue-600 cursor-pointer hover:underline" onClick={() => setIsPhotoExpanded(!isPhotoExpanded)}>
                  {isPhotoExpanded ? 'Reducir' : 'Ampliar foto'}
                </span>
              </div>
              <div
                className={`relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer group transition-all duration-200 ${
                  isPhotoExpanded ? 'h-64' : 'h-36'
                }`}
                onClick={() => setIsPhotoExpanded(!isPhotoExpanded)}
              >
                <img
                  src={selectedIncident.photo}
                  alt={selectedIncident.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5">
                  <span className="text-white text-xs font-medium">Clic para alternar tamaño</span>
                </div>
              </div>
            </div>
          )}

          {/* "+1 Me afecta también" Social Counter (Crucial for students & general visibility) */}
          <div className="bg-blue-50/80 p-3.5 rounded-xl border border-blue-200 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-blue-900 block">
                Impacto en la comunidad universitaria
              </span>
              <span className="text-[11px] text-blue-700">
                <strong>{selectedIncident.affectedCount}</strong> personas han confirmado esta incidencia
              </span>
            </div>
            <button
              onClick={() => toggleAffectedMe(selectedIncident.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedIncident.hasAffectedMe
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-100'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>{selectedIncident.hasAffectedMe ? 'Te afecta (✓)' : '+1 Me afecta'}</span>
            </button>
          </div>

          {/* WORKFLOW CONTROLS (Only for Architect and Entity roles) */}
          {currentRole !== 'STUDENT' && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                <span>Gestión Técnica y Flujo de Trabajo</span>
                <span className="text-[10px] text-blue-600 font-bold">Rol Técnico</span>
              </h3>

              {/* Status quick buttons */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                  Cambiar Estado de la Incidencia:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleStatusChange('En proceso')}
                    className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      isInProgress
                        ? 'bg-amber-500 text-white ring-2 ring-amber-300'
                        : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>En Proceso</span>
                  </button>

                  <button
                    onClick={() => handleStatusChange('Resuelta')}
                    className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      isResolved
                        ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Marcar Resuelta</span>
                  </button>
                </div>
              </div>

              {/* Priority Selector */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                  Prioridad Técnica Asignada:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Alta', 'Media', 'Baja'].map((p) => (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                        priority === p
                          ? p === 'Alta'
                            ? 'bg-red-500 text-white border-red-600'
                            : p === 'Media'
                            ? 'bg-amber-500 text-white border-amber-600'
                            : 'bg-blue-500 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Technical Note */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                  Añadir Nota Técnica / Diagnóstico BIM:
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="Detalla piezas a sustituir, orden de trabajo, SAT..."
                />
              </div>

              {/* Estimated Cost */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                  Coste Estimado (€):
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                    €
                  </span>
                  <input
                    type="number"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full text-xs pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Save & Discard buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={handleSaveChanges}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar Cambios</span>
                </button>

                <button
                  onClick={handleDelete}
                  className="p-2.5 text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors cursor-pointer"
                  title="Descartar o borrar incidencia"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* History Timeline */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Trazabilidad y Registro de Cambios
            </h3>
            <div className="space-y-3 pl-3 border-l-2 border-slate-200">
              {(selectedIncident.history || []).map((h, idx) => (
                <div key={idx} className="relative text-xs">
                  <div className="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                  <div className="text-slate-500 text-[10px] font-medium">{h.date} · {h.user}</div>
                  <div className="text-slate-800 font-medium">{h.action}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
