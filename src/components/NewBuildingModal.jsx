import React, { useState } from 'react';
import { X, Building2, Plus, Layers, MapPin, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NewBuildingModal = () => {
  const {
    isNewBuildingModalOpen,
    setIsNewBuildingModalOpen,
    architects,
    addBuilding
  } = useApp();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [campus, setCampus] = useState('Campus de San Vicente del Raspeig');
  const [floors, setFloors] = useState('3');
  const [totalArea, setTotalArea] = useState('10.200');
  const [architectId, setArchitectId] = useState(architects[0]?.id || '');

  if (!isNewBuildingModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Por favor introduce el nombre del edificio.');
      return;
    }

    addBuilding({
      name: name.trim(),
      code: code.trim() || `ED-${Math.floor(100 + Math.random() * 900)}`,
      campus,
      floors,
      totalArea,
      architectId
    });

    setName('');
    setCode('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Dar de Alta Nuevo Edificio
              </h2>
              <p className="text-xs text-slate-500">
                Incorporación al inventario institucional de la Universidad de Alicante
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsNewBuildingModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Nombre Oficial del Edificio *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Aulario III o Facultad de Filosofía..."
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Código Identificativo
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ej: AUL-III"
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Nº de Plantas
              </label>
              <select
                value={floors}
                onChange={(e) => setFloors(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="1">1 Planta (Baja)</option>
                <option value="2">2 Plantas (P0 - P1)</option>
                <option value="3">3 Plantas (P0 - P2)</option>
                <option value="4">4 Plantas (P0 - P3)</option>
                <option value="5">5 Plantas (P0 - P4)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Campus Universitario
              </label>
              <input
                type="text"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Superficie Construida (m²)
              </label>
              <input
                type="text"
                value={totalArea}
                onChange={(e) => setTotalArea(e.target.value)}
                placeholder="10.200"
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Arquitecto / Técnico Responsable
            </label>
            <select
              value={architectId}
              onChange={(e) => setArchitectId(e.target.value)}
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              {architects.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {a.role} ({a.activeTickets} tickets)
                </option>
              ))}
            </select>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsNewBuildingModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Guardar y Dar de Alta</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
