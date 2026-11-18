import React, { useState } from 'react';
import { X, UploadCloud, FileCode2, CheckCircle2, Box, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const UploadModelModal = () => {
  const {
    isUploadModelModalOpen,
    setIsUploadModelModalOpen,
    activeBuilding,
    updateModelVersion
  } = useApp();

  const [format, setFormat] = useState('IFC 4x3');
  const [version, setVersion] = useState('v2.5');
  const [fileName, setFileName] = useState('EPS_IV_Arquitectura_MEP_2026.ifc');
  const [notes, setNotes] = useState('Actualización de distribución interior en Planta 2 y 3. Incorporación de ductos de climatización.');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isUploadModelModalOpen) return null;

  const handleUpload = (e) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      updateModelVersion(activeBuilding.id, {
        version,
        format,
        size: '48.4 MB'
      });
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Subir / Actualizar Modelo 3D BIM
              </h2>
              <p className="text-xs text-slate-500">
                {activeBuilding.name} — Versión actual: {activeBuilding.modelVersion}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsUploadModelModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleUpload} className="p-5 space-y-4">
          {/* Dropzone simulator */}
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:border-blue-500 transition-colors bg-slate-50/50 cursor-pointer">
            <FileCode2 className="w-10 h-10 text-blue-600 mx-auto mb-2" />
            <div className="text-xs font-bold text-slate-800 mb-1">
              {fileName}
            </div>
            <p className="text-[11px] text-slate-500">
              Arrastra un archivo IFC, GLB o haz clic para seleccionar (Máx. 250 MB)
            </p>
            <div className="inline-block mt-3 px-3 py-1 bg-white border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-700">
              Formato detectado: {format}
            </div>
          </div>

          {/* Formats and Version */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Estándar / Esquema BIM
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="IFC 4x3">IFC 4x3 (buildingSMART)</option>
                <option value="IFC 4">IFC 4 Reference View</option>
                <option value="GLB 2.0">glTF / GLB Binario 2.0</option>
                <option value="Revit RVT">Autodesk Revit RVT 2026</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Etiqueta de Versión
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v2.5"
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Changelog notes */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Notas de la Modificación Arquitectónica
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              placeholder="Ej: Añadido sensorizado IoT y actualizadas cotas de aulas..."
            />
          </div>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Los pines de incidencias existentes se recalibrarán automáticamente sobre las nuevas coordenadas de planta.
            </span>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsUploadModelModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-70"
            >
              {isProcessing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Compilando Modelo...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Compilar y Sincronizar</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
