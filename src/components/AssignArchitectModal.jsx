import React, { useState } from 'react';
import { X, UserCheck, HardHat, Shield, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AssignArchitectModal = () => {
  const {
    isAssignModalOpen,
    setIsAssignModalOpen,
    buildingToAssign,
    setBuildingToAssign,
    architects,
    assignArchitect
  } = useApp();

  const [selectedArchId, setSelectedArchId] = useState(
    buildingToAssign?.architectId || architects[0]?.id
  );

  if (!isAssignModalOpen || !buildingToAssign) return null;

  const handleConfirm = () => {
    assignArchitect(buildingToAssign.id, selectedArchId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <HardHat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Asignar Arquitecto / Gestor Técnico
              </h2>
              <p className="text-xs text-slate-500">
                {buildingToAssign.name} ({buildingToAssign.code})
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsAssignModalOpen(false);
              setBuildingToAssign(null);
            }}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600">
            Selecciona el profesional responsable de auditar los modelos BIM, supervisar el mantenimiento y validar las órdenes de trabajo de este inmueble:
          </p>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {architects.map((arch) => {
              const isSelected = selectedArchId === arch.id;
              const isCurrent = buildingToAssign.architectId === arch.id;

              return (
                <div
                  key={arch.id}
                  onClick={() => setSelectedArchId(arch.id)}
                  className={`p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-500 ring-1 ring-blue-500'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={arch.avatar}
                      alt={arch.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-xs"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{arch.name}</span>
                        {isCurrent && (
                          <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-medium">
                            Actual
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 block">{arch.role}</span>
                      <span className="text-[10px] text-blue-600 font-semibold">{arch.specialty}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-800 block">
                      {arch.buildingsCount} edificios
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {arch.activeTickets} tickets activos
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            onClick={() => {
              setIsAssignModalOpen(false);
              setBuildingToAssign(null);
            }}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Confirmar Asignación</span>
          </button>
        </div>
      </div>
    </div>
  );
};
