import React from 'react';
import {
  LayoutDashboard,
  Building2,
  Users2,
  AlertCircle,
  Settings,
  Box,
  ListTodo,
  FileCode2,
  History,
  Send,
  BookmarkCheck,
  HelpCircle,
  Layers,
  ChevronRight,
  HardHat,
  GraduationCap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { USER_ROLES } from '../data/mockData';

export const Sidebar = ({ activeTab, setActiveTab, mobileOpen, onCloseMobile }) => {
  const { currentRole, activeBuilding, incidents } = useApp();
  const activeUser = USER_ROLES[currentRole];

  // Navigation schema per role
  const NAV_ITEMS = {
    ENTITY: [
      { id: 'global-panel', label: 'Panel Global', icon: LayoutDashboard },
      { id: 'buildings', label: 'Edificios', icon: Building2 },
      { id: 'architects', label: 'Arquitectos y Técnicos', icon: Users2 },
      { id: 'global-incidents', label: 'Incidencias Globales', icon: AlertCircle, badgeCount: incidents.filter(i => i.status !== 'Resuelta').length },
      { id: 'settings', label: 'Configuración', icon: Settings },
    ],
    ARCHITECT: [
      { id: 'viewer-3d', label: 'Visor 3D del Edificio', icon: Box, highlight: true },
      { id: 'incidents-list', label: 'Lista de Incidencias', icon: ListTodo, badgeCount: incidents.filter(i => i.buildingId === activeBuilding.id && i.status !== 'Resuelta').length },
      { id: 'model-bim', label: 'Gestión del Modelo 3D', icon: FileCode2 },
      { id: 'maintenance-history', label: 'Historial de Mantenimiento', icon: History },
    ],
    STUDENT: [
      { id: 'student-report', label: 'Explorar y Reportar', icon: Send, highlight: true },
      { id: 'student-history', label: 'Mis Incidencias Reportadas', icon: BookmarkCheck, badgeCount: incidents.filter(i => i.reporter.includes('Javier')).length },
    ]
  };

  const currentNav = NAV_ITEMS[currentRole] || NAV_ITEMS.ENTITY;

  const content = (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-300 w-64 select-none">
      {/* Institutional Context Card */}
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            {currentRole === 'ENTITY' && <Building2 className="w-5 h-5 text-blue-400" />}
            {currentRole === 'ARCHITECT' && <HardHat className="w-5 h-5 text-amber-400" />}
            {currentRole === 'STUDENT' && <GraduationCap className="w-5 h-5 text-emerald-400" />}
          </div>
          <div className="overflow-hidden">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block truncate">
              {currentRole === 'ENTITY' && 'Institución Propietaria'}
              {currentRole === 'ARCHITECT' && 'Gestor Técnico BIM'}
              {currentRole === 'STUDENT' && 'Portal del Alumnado'}
            </span>
            <span className="text-xs font-bold text-white block truncate">
              {currentRole === 'ENTITY' && 'Universidad de Alicante'}
              {currentRole === 'ARCHITECT' && activeBuilding.name}
              {currentRole === 'STUDENT' && 'Campus San Vicente'}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 pt-2 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Navegación
        </div>

        {currentNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (onCloseMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30 ring-1 ring-blue-400/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-white text-blue-700'
                      : 'bg-red-500/80 text-white'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Building Status Summary Badge for Technical roles */}
      {currentRole === 'ARCHITECT' && (
        <div className="p-3 mx-3 mb-3 bg-slate-900/90 rounded-xl border border-slate-800 text-[11px]">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span>Modelo BIM:</span>
            <span className="text-emerald-400 font-bold">{activeBuilding.modelVersion}</span>
          </div>
          <div className="text-[10px] text-slate-400 truncate">
            {activeBuilding.modelStatus} ({activeBuilding.modelSize})
          </div>
        </div>
      )}

      {/* Bottom Info Section */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40 text-[11px] text-slate-400 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Servidor 3D Online</span>
        </div>
        <span className="font-mono text-[10px]">v2.6.4</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block border-r border-slate-800/60 shrink-0">
        {content}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
