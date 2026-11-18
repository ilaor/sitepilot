import React from 'react';
import {
  Box,
  Bell,
  Search,
  Building,
  ChevronDown,
  ShieldAlert,
  User,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { USER_ROLES } from '../data/mockData';

export const Navbar = ({ onOpenMobileSidebar }) => {
  const {
    currentRole,
    activeBuilding,
    buildings,
    setActiveBuildingId,
    incidents
  } = useApp();

  const activeUser = USER_ROLES[currentRole];
  const pendingIncidentsCount = incidents.filter((i) => i.status !== 'Resuelta').length;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-[49px] z-40 shadow-sm">
      {/* Brand & Active Building Context */}
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          aria-label="Abrir menú"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Brand Logo & Slogan */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-blue-500 flex items-center justify-center text-white shadow-md shadow-blue-500/25">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 text-lg tracking-tight">SitePilot</span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200 hidden sm:inline">
                UA Campus
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden md:block">
              Visualiza, analiza y gestiona incidencias sin salir del modelo 3D
            </p>
          </div>
        </div>

        {/* Building Selector (Visible for Architect and Student roles) */}
        {currentRole !== 'ENTITY' && (
          <div className="hidden md:flex items-center gap-2 pl-4 border-l border-slate-200">
            <span className="text-xs text-slate-400 font-medium">Edificio:</span>
            <div className="relative">
              <select
                value={activeBuilding.id}
                onChange={(e) => setActiveBuildingId(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 py-1.5 pl-3 pr-8 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors cursor-pointer"
              >
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        )}
      </div>

      {/* Right User & Institutional Context */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Notifications Icon with Badge */}
        <div className="relative">
          <button
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors relative"
            title={`${pendingIncidentsCount} incidencias activas en el campus`}
          >
            <Bell className="w-5 h-5" />
            {pendingIncidentsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                {pendingIncidentsCount}
              </span>
            )}
          </button>
        </div>

        {/* User Profile Card according to Role */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-slate-800 leading-tight">
              {activeUser.userName}
            </div>
            <div className="text-[11px] text-blue-600 font-medium">
              {activeUser.badge}
            </div>
          </div>

          <div className="relative group">
            <img
              src={activeUser.avatar}
              alt={activeUser.userName}
              className="w-9 h-9 rounded-xl object-cover border-2 border-slate-200 shadow-sm ring-2 ring-blue-500/20"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
          </div>
        </div>
      </div>
    </header>
  );
};
