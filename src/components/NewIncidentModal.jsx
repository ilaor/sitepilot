import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Camera,
  Send,
  AlertTriangle,
  Upload,
  CheckCircle,
  ThermometerSnowflake,
  Zap,
  DoorClosed,
  Monitor,
  Droplets,
  HelpCircle,
  Building,
  Layers
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, BUILDING_ROOMS } from '../data/mockData';

export const NewIncidentModal = () => {
  const {
    isNewIncidentModalOpen,
    setIsNewIncidentModalOpen,
    activeBuilding,
    activeFloor,
    preselectedRoom,
    setPreselectedRoom,
    addIncident
  } = useApp();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Climatización / A/C');
  const [urgency, setUrgency] = useState('Moderada'); // Leve, Moderada, Urgente
  const [description, setDescription] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);

  // Preset sample photos for rapid realistic demo
  const SAMPLE_PHOTOS = [
    { label: 'Avería Clima', url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80' },
    { label: 'Humedad / Gotera', url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80' },
    { label: 'Iluminación', url: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80' },
    { label: 'Mobiliario', url: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80' }
  ];

  const currentRooms = BUILDING_ROOMS[activeFloor] || BUILDING_ROOMS[2];

  useEffect(() => {
    if (preselectedRoom) {
      setSelectedRoomId(preselectedRoom.id);
    } else if (currentRooms.length > 0) {
      setSelectedRoomId(currentRooms[0].id);
    }
  }, [preselectedRoom, activeFloor]);

  if (!isNewIncidentModalOpen) return null;

  const currentRoomObj = currentRooms.find((r) => r.id === selectedRoomId) || preselectedRoom || currentRooms[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Por favor indica un título breve para la incidencia.');
      return;
    }

    // Map urgency to priority
    const priorityMap = {
      'Leve': 'Baja',
      'Moderada': 'Media',
      'Urgente': 'Alta'
    };

    addIncident({
      title: title.trim(),
      category: category,
      priority: priorityMap[urgency] || 'Media',
      description: description.trim() || 'Incidencia comunicada desde la interfaz interactiva SitePilot.',
      photo: photoPreview || SAMPLE_PHOTOS[0].url
    });

    // Reset fields
    setTitle('');
    setDescription('');
    setPhotoPreview(null);
  };

  const handleCustomFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Reportar Nueva Incidencia
              </h2>
              <p className="text-xs text-slate-500">
                Se posicionará automáticamente como un pin en el modelo 3D
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsNewIncidentModalOpen(false);
              setPreselectedRoom(null);
            }}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Location banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs">
              <span className="text-blue-800 font-bold block mb-0.5">
                Ubicación Detectada en el Modelo 3D:
              </span>
              <div className="flex flex-wrap items-center gap-2 text-slate-700 mt-1">
                <span className="font-semibold text-slate-900 bg-white px-2 py-0.5 rounded border border-blue-200">
                  {activeBuilding.name}
                </span>
                <span>·</span>
                <span className="font-semibold text-slate-900 bg-white px-2 py-0.5 rounded border border-blue-200">
                  Planta {activeFloor}
                </span>
                <span>·</span>
                <select
                  value={selectedRoomId}
                  onChange={(e) => {
                    setSelectedRoomId(e.target.value);
                    const room = currentRooms.find(r => r.id === e.target.value);
                    if (room) setPreselectedRoom(room);
                  }}
                  className="font-bold text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {currentRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Título del problema *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Fuga de agua en el radiador o luz averiada..."
              className="w-full text-sm p-3 bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
            />
          </div>

          {/* Category Chips */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-2">
              Categoría del problema:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Urgency Selector */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-2">
              Nivel de Urgencia percibida:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Leve', desc: 'No interrumpe la actividad', color: 'border-blue-300 text-blue-700', active: 'bg-blue-600 text-white' },
                { id: 'Moderada', desc: 'Genera molestia o pérdida', color: 'border-amber-300 text-amber-700', active: 'bg-amber-500 text-white' },
                { id: 'Urgente', desc: 'Riesgo o corte total', color: 'border-red-300 text-red-700', active: 'bg-red-600 text-white' }
              ].map((lvl) => (
                <button
                  type="button"
                  key={lvl.id}
                  onClick={() => setUrgency(lvl.id)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    urgency === lvl.id
                      ? `${lvl.active} shadow-md`
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold">{lvl.id}</div>
                  <div className="text-[10px] opacity-80">{lvl.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Descripción detallada
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej: El aire acondicionado no enfría y hace ruido al encenderlo. Lleva desde primera hora de la mañana..."
              className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 leading-relaxed"
            />
          </div>

          {/* Attach simulated photo */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Adjuntar Fotografía de la Avería
            </label>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PHOTOS.map((sp, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setPhotoPreview(sp.url)}
                    className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
                      photoPreview === sp.url
                        ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Foto demo: {sp.label}
                  </button>
                ))}
              </div>

              {photoPreview && (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 h-28 bg-slate-100">
                  <img src={photoPreview} alt="Vista previa" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoPreview(null)}
                    className="absolute top-2 right-2 p-1 bg-slate-900/80 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer / Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setIsNewIncidentModalOpen(false);
                setPreselectedRoom(null);
              }}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Enviar Incidencia</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
