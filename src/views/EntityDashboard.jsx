import React, { useState } from 'react';
import {
  Building2,
  Users2,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  Filter,
  Download,
  ExternalLink,
  ChevronRight,
  Shield,
  FileSpreadsheet,
  Clock,
  Layers,
  MapPin,
  HardHat,
  ArrowUpRight,
  MoreVertical,
  Mail,
  Phone,
  Eye,
  Trash2,
  Edit
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const EntityDashboard = ({ activeTab, setActiveTab }) => {
  const {
    buildings,
    architects,
    incidents,
    setIsNewBuildingModalOpen,
    setIsAssignModalOpen,
    setBuildingToAssign,
    deleteBuilding,
    inviteArchitect,
    toggleArchitectStatus,
    setActiveBuildingId,
    setCurrentRole,
    handleSelectIncident,
    addToast
  } = useApp();

  // Filters for buildings
  const [buildingSearch, setBuildingSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos'); // 'Todos' | 'Operativo' | 'En mantenimiento'
  const [viewFormat, setViewFormat] = useState('grid'); // 'grid' | 'table'

  // Filters for global incidents
  const [incidentSearch, setIncidentSearch] = useState('');
  const [incidentBuildingFilter, setIncidentBuildingFilter] = useState('Todos');
  const [incidentPriorityFilter, setIncidentPriorityFilter] = useState('Todos');
  const [incidentStatusFilter, setIncidentStatusFilter] = useState('Todos');

  // Invite modal state
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Arquitecto Técnico Colegiado');
  const [inviteSpecialty, setInviteSpecialty] = useState('Climatización e Instalaciones BIM');

  // Computed KPIs
  const totalBuildingsCount = buildings.length;
  const totalArchitectsCount = architects.filter(a => a.status === 'Activo').length;
  const activeIncidentsCount = incidents.filter(i => i.status !== 'Resuelta').length;
  const resolvedIncidentsCount = incidents.filter(i => i.status === 'Resuelta').length;
  const totalIncidents = incidents.length;
  const resolutionRate = totalIncidents > 0 ? Math.round((resolvedIncidentsCount / totalIncidents) * 100) : 87;

  // Filtered Buildings
  const filteredBuildings = buildings.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(buildingSearch.toLowerCase()) ||
      b.code.toLowerCase().includes(buildingSearch.toLowerCase()) ||
      b.campus.toLowerCase().includes(buildingSearch.toLowerCase());
    const matchesStatus = statusFilter === 'Todos' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Incidents
  const filteredIncidents = incidents.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(incidentSearch.toLowerCase()) ||
      i.codeNumber.toLowerCase().includes(incidentSearch.toLowerCase()) ||
      i.roomName.toLowerCase().includes(incidentSearch.toLowerCase());
    const matchesBuilding = incidentBuildingFilter === 'Todos' || i.buildingId === incidentBuildingFilter;
    const matchesPriority = incidentPriorityFilter === 'Todos' || i.priority === incidentPriorityFilter;
    const matchesStatus = incidentStatusFilter === 'Todos' || i.status === incidentStatusFilter;
    return matchesSearch && matchesBuilding && matchesPriority && matchesStatus;
  });

  // Export report
  const handleExportReport = () => {
    const headers = "ID,Edificio,Planta,Aula,Titulo,Prioridad,Estado,CosteEstimado,Fecha\n";
    const rows = filteredIncidents.map(i => 
      `"${i.codeNumber}","${i.buildingName}","${i.floor}","${i.roomName}","${i.title}","${i.priority}","${i.status}","${i.estimatedCost || 0} €","${i.date}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Informe_SitePilot_UA_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast(
      'Informe consolidado exportado en formato CSV compatible con Excel y PowerBI.',
      'success',
      'Informe Descargado'
    );
  };

  const handleOpenAssignModal = (building) => {
    setBuildingToAssign(building);
    setIsAssignModalOpen(true);
  };

  const handleOpen3DModel = (building) => {
    setActiveBuildingId(building.id);
    setCurrentRole('ARCHITECT');
    addToast(
      `Cambiando al visor 3D de "${building.name}".`,
      'info',
      'Visor 3D Activo'
    );
  };

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail) return;
    inviteArchitect({
      name: inviteName,
      email: inviteEmail,
      role: inviteRole,
      specialty: inviteSpecialty
    });
    setInviteName('');
    setInviteEmail('');
    setIsInviteOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* 4 TOP KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Edificios */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Total Edificios
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">{totalBuildingsCount}</span>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                100% BIM
              </span>
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Campus San Vicente</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        {/* Arquitectos Asignados */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Arquitectos Asignados
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">{totalArchitectsCount}</span>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                Activos
              </span>
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Técnicos colegiados UA</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
            <Users2 className="w-6 h-6" />
          </div>
        </div>

        {/* Incidencias Activas */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Incidencias Activas
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-red-600">{activeIncidentsCount}</span>
              <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                Abiertas / Proceso
              </span>
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">En tiempo de respuesta</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* Tasa de Resolución */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Tasa de Resolución
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-emerald-600">{resolutionRate}%</span>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                +4% este mes
              </span>
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Media de cierre: 48h</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* TABS / SECTIONS ROUTING */}
      {/* 1. SECCIÓN PRINCIPAL: PANEL GLOBAL & EDIFICIOS */}
      {(activeTab === 'global-panel' || activeTab === 'buildings') && (
        <div className="space-y-5">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={buildingSearch}
                onChange={(e) => setBuildingSearch(e.target.value)}
                placeholder="Buscar edificio por nombre, código o campus..."
                className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>

            {/* Filter buttons & CTA */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Status filter */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs">
                {['Todos', 'Operativo', 'En mantenimiento'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-slate-900 shadow-xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* + Dar de alta Edificio Primary Button */}
              <button
                onClick={() => setIsNewBuildingModalOpen(true)}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>+ Dar de alta Edificio</span>
              </button>
            </div>
          </div>

          {/* Grid of Buildings */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBuildings.map((building) => {
              const arch = architects.find((a) => a.id === building.architectId);

              return (
                <div
                  key={building.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden hover:shadow-md transition-all flex flex-col group"
                >
                  {/* Card Image Banner */}
                  <div className="relative h-40 overflow-hidden bg-slate-100">
                    <img
                      src={building.image}
                      alt={building.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="bg-slate-900/80 backdrop-blur-md text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded-md border border-slate-700">
                        {building.code}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md ${
                          building.status === 'Operativo'
                            ? 'bg-emerald-500/90 text-white'
                            : 'bg-amber-500/90 text-white'
                        }`}
                      >
                        {building.status}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="font-extrabold text-base leading-snug drop-shadow-md">
                        {building.name}
                      </h3>
                      <div className="flex items-center gap-1 text-[11px] text-slate-300 mt-0.5">
                        <MapPin className="w-3 h-3 text-blue-400 shrink-0" />
                        <span className="truncate">{building.campus}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    {/* Architect Info */}
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        {arch ? (
                          <img
                            src={arch.avatar}
                            alt={arch.name}
                            className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-500">
                            <HardHat className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase block">
                            Arquitecto Responsable:
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {building.architectName || 'Sin asignar'}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleOpenAssignModal(building)}
                        className="text-[11px] text-blue-600 hover:text-blue-700 font-bold hover:underline cursor-pointer"
                        title="Cambiar asignación técnica"
                      >
                        Cambiar
                      </button>
                    </div>

                    {/* Stats metrics */}
                    <div className="grid grid-cols-3 gap-2 py-1 text-center border-y border-slate-100 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Plantas</span>
                        <span className="font-bold text-slate-800">{building.floors}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Abiertas</span>
                        <span className="font-bold text-red-600">{building.openIncidents}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Resueltas</span>
                        <span className="font-bold text-emerald-600">{building.resolvedIncidents}</span>
                      </div>
                    </div>

                    {/* Model Tag */}
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>BIM {building.modelVersion} ({building.modelSize})</span>
                      <span className="text-slate-400">{building.lastUpdated}</span>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        onClick={() => handleOpen3DModel(building)}
                        className="flex-1 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-bold text-xs py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 border border-blue-200 hover:border-transparent cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver Modelo 3D</span>
                      </button>

                      <button
                        onClick={() => handleOpenAssignModal(building)}
                        className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors cursor-pointer"
                        title="Asignar técnico"
                      >
                        <Users2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          if (window.confirm(`¿Dar de baja ${building.name} del inventario?`)) {
                            deleteBuilding(building.id);
                          }
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl border border-red-200 transition-colors cursor-pointer"
                        title="Dar de baja edificio"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. SECCIÓN: ARQUITECTOS Y TÉCNICOS */}
      {activeTab === 'architects' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Equipo de Arquitectos y Técnicos Colegiados
              </h2>
              <p className="text-xs text-slate-500">
                Profesionales con credenciales de gestión de mantenimiento y auditoría BIM
              </p>
            </div>

            <button
              onClick={() => setIsInviteOpen(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>+ Invitar Arquitecto</span>
            </button>
          </div>

          {/* List of Architects */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {architects.map((arch) => {
              const assignedBuildings = buildings.filter((b) => b.architectId === arch.id);

              return (
                <div
                  key={arch.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={arch.avatar}
                        alt={arch.name}
                        className="w-12 h-12 rounded-xl object-cover border-2 border-slate-100 shadow-xs"
                      />
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                          {arch.name}
                        </h3>
                        <span className="text-[11px] text-slate-500 block">{arch.role}</span>
                        <span className="text-[10px] text-blue-600 font-semibold font-mono">
                          {arch.collegeNumber}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        arch.status === 'Activo'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {arch.status}
                    </span>
                  </div>

                  {/* Specialty and contact */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1">
                    <div className="text-slate-500">
                      Especialidad: <strong className="text-slate-800">{arch.specialty}</strong>
                    </div>
                    <div className="text-slate-500 flex items-center gap-1 truncate">
                      <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{arch.email}</span>
                    </div>
                  </div>

                  {/* Assigned buildings badge */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">
                      Edificios Asignados ({assignedBuildings.length}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {assignedBuildings.length > 0 ? (
                        assignedBuildings.map((b) => (
                          <span
                            key={b.id}
                            className="bg-blue-50 text-blue-800 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border border-blue-200"
                          >
                            {b.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400 text-xs italic">
                          Sin inmuebles asignados actualmente
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stats & Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Carga de tickets</span>
                      <span className="font-extrabold text-slate-800">{arch.activeTickets} activos</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleArchitectStatus(arch.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          arch.status === 'Activo'
                            ? 'text-red-600 border-red-200 hover:bg-red-50'
                            : 'text-emerald-600 border-emerald-200 hover:bg-emerald-50'
                        }`}
                      >
                        {arch.status === 'Activo' ? 'Suspender Acceso' : 'Activar Acceso'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Modal Invitar Arquitecto */}
          {isInviteOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
              <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden p-5 space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Invitar Nuevo Arquitecto / Gestor
                </h3>
                <form onSubmit={handleInviteSubmit} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Nombre Completo *</label>
                    <input
                      type="text"
                      required
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder="Ej: Marcos Sanchís"
                      className="w-full text-xs p-2.5 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Correo Institucional *</label>
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="usuario@ua.es"
                      className="w-full text-xs p-2.5 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Especialidad</label>
                    <input
                      type="text"
                      value={inviteSpecialty}
                      onChange={(e) => setInviteSpecialty(e.target.value)}
                      placeholder="Ej: Estructuras y Envolventes"
                      className="w-full text-xs p-2.5 border rounded-lg"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsInviteOpen(false)}
                      className="px-3 py-1.5 text-xs text-slate-600"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                    >
                      Enviar Invitación
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. SECCIÓN: INCIDENCIAS GLOBALES */}
      {activeTab === 'global-incidents' && (
        <div className="space-y-5">
          {/* Header & Export button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Consolidado Global de Incidencias
              </h2>
              <p className="text-xs text-slate-500">
                Supervisión transversal de averías y mantenimiento en toda la Universidad
              </p>
            </div>

            <button
              onClick={handleExportReport}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Informe (CSV/PDF)</span>
            </button>
          </div>

          {/* Filters Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-xs">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={incidentSearch}
                onChange={(e) => setIncidentSearch(e.target.value)}
                placeholder="Filtrar por código o aula..."
                className="w-full pl-8 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
            </div>

            {/* Building filter */}
            <select
              value={incidentBuildingFilter}
              onChange={(e) => setIncidentBuildingFilter(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
            >
              <option value="Todos">Todos los edificios</option>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            {/* Severity filter */}
            <select
              value={incidentPriorityFilter}
              onChange={(e) => setIncidentPriorityFilter(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
            >
              <option value="Todos">Todas las prioridades</option>
              <option value="Alta">Alta / Urgente</option>
              <option value="Media">Media / Moderada</option>
              <option value="Baja">Baja / Leve</option>
            </select>

            {/* Status filter */}
            <select
              value={incidentStatusFilter}
              onChange={(e) => setIncidentStatusFilter(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Abierta">Abierta</option>
              <option value="En proceso">En proceso</option>
              <option value="Resuelta">Resuelta</option>
            </select>
          </div>

          {/* Consolidated Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Código / ID</th>
                    <th className="py-3 px-4">Edificio y Ubicación</th>
                    <th className="py-3 px-4">Incidencia / Título</th>
                    <th className="py-3 px-4">Prioridad</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4">Responsable</th>
                    <th className="py-3 px-4 text-right">Coste Estimado</th>
                    <th className="py-3 px-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredIncidents.map((inc) => (
                    <tr
                      key={inc.id}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      onClick={() => handleSelectIncident(inc)}
                    >
                      <td className="py-3 px-4 font-mono font-bold text-blue-600">
                        {inc.codeNumber}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 block">{inc.buildingName}</span>
                        <span className="text-[11px] text-slate-400">
                          P{inc.floor} · {inc.roomName}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-800 block">{inc.title}</span>
                        <span className="text-[10px] text-slate-400">{inc.category}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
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
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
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
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {inc.assignedTo}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-800">
                        {inc.estimatedCost ? `${inc.estimatedCost} €` : '—'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectIncident(inc);
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
                        >
                          Examinar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. SECCIÓN: CONFIGURACIÓN */}
      {activeTab === 'settings' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Configuración Institucional — Universidad de Alicante
            </h2>
            <p className="text-xs text-slate-500">
              Parámetros de integración BIM, servidores de visualización y notificaciones
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Repositorio BIM Institucional</h3>
              <div className="space-y-2">
                <label className="font-semibold text-slate-600 block">Servidor CDE (Common Data Environment)</label>
                <input
                  type="text"
                  readOnly
                  value="https://bim.ua.es/api/v2/cde-storage"
                  className="w-full p-2.5 bg-slate-50 border rounded-lg font-mono text-slate-600"
                />
              </div>
              <div className="space-y-2">
                <label className="font-semibold text-slate-600 block">Motor de renderizado 3D</label>
                <input
                  type="text"
                  readOnly
                  value="SitePilot WebGL Isometric Lightweight Engine v2.6.4"
                  className="w-full p-2.5 bg-slate-50 border rounded-lg font-medium text-slate-600"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Notificaciones de Emergencia</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-blue-600" />
                  <span>Avisar de incidencias de prioridad ALTA de forma instantánea a arquitectos de guardia</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-blue-600" />
                  <span>Sincronizar órdenes de trabajo con el ERP central de mantenimiento de la UA</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
