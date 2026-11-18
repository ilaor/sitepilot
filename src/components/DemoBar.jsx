import React from 'react';
import {
  Building2,
  HardHat,
  GraduationCap,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { USER_ROLES } from '../data/mockData';

export const DemoBar = () => {
  const { currentRole, setCurrentRole, resetDemoData } = useApp();

  const roles = [
    {
      id: 'ENTITY',
      label: 'Vista Entidad (Admin - Universidad de Alicante)',
      shortLabel: 'Admin UA (Entidad)',
      icon: Building2,
      subtitle: 'Control global del parque de edificios y técnicos',
      badge: 'Admin Institucional',
      color: 'blue'
    },
    {
      id: 'ARCHITECT',
      label: 'Vista Arquitecto / Técnico (Gestor de Edificio)',
      shortLabel: 'Técnico / Arquitecto',
      icon: HardHat,
      subtitle: 'Gestión BIM, visor 3D y resolución técnica',
      badge: 'Ana Martínez',
      color: 'amber'
    },
    {
      id: 'STUDENT',
      label: 'Vista Usuario / Alumno (Reporte de Incidencias)',
      shortLabel: 'Alumno / Usuario',
      icon: GraduationCap,
      subtitle: 'Reporte ágil y seguimiento sobre el modelo',
      badge: 'Javier Pérez',
      color: 'emerald'
    }
  ];

  return (
    <aside aria-label="Selector de rol para demostración" className="w-full bg-slate-900 border-b border-slate-800 text-white px-3 sm:px-6 py-2.5 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand Demo Identifier */}
        <div className="flex items-center gap-2.5 self-start md:self-center">
          <div className="flex items-center gap-1.5 bg-blue-600/30 border border-blue-500/40 text-blue-400 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span className="uppercase">DEMO INTERACTIVA</span>
          </div>
          <span className="text-xs text-slate-400 hidden xl:inline">
            Cambia de perspectiva en un clic para proyectar el flujo de trabajo:
          </span>
        </div>

        {/* 3-Role Pill Switcher */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 shadow-inner w-full md:w-auto overflow-x-auto no-scrollbar">
          {roles.map((role) => {
            const Icon = role.icon;
            const isActive = currentRole === role.id;

            return (
              <button
                key={role.id}
                onClick={() => setCurrentRole(role.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30 ring-1 ring-blue-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
                title={role.subtitle}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="hidden sm:inline">{role.label}</span>
                <span className="sm:hidden">{role.shortLabel}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* Action: Reset Demo Data */}
        <div className="flex items-center gap-2 self-end md:self-center">
          <button
            onClick={resetDemoData}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-lg transition-colors shadow-sm"
            title="Restaurar datos iniciales si has creado incidencias o asignado edificios"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Resetear Datos Demo</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
