import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const NewIncidentModal = () => {
  const {
    isNewIncidentModalOpen,
    setIsNewIncidentModalOpen,
    activeLevel,
    addIncident
  } = useApp();

  const [title, setTitle] = useState('');
  const [level, setLevel] = useState(activeLevel || 'P2');
  const [severity, setSeverity] = useState('alta');
  const [location, setLocation] = useState('P2 · Sala de lectura 2A');
  const [element, setElement] = useState('Puerta EI2 60-C5');
  const [description, setDescription] = useState('');

  if (!isNewIncidentModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    addIncident({
      title: title.trim(),
      severity,
      location,
      element,
      description
    });

    setTitle('');
    setDescription('');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(3px)',
        zIndex: 999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={() => setIsNewIncidentModalOpen(false)}
    >
      <div
        className="modal-dialog-content"
        style={{ maxWidth: '520px', width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">Registrar nueva incidencia en el modelo</h3>
          <button
            className="btn-close-modal"
            onClick={() => setIsNewIncidentModalOpen(false)}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="form-label">Título de la incidencia</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Puerta de evacuación bloqueada"
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-row">
              <label className="form-label">Planta / Nivel</label>
              <select
                className="form-select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="CUB">Cubierta (+15,00 m)</option>
                <option value="P3">Planta 3 (+11,40 m)</option>
                <option value="P2">Planta 2 (+7,80 m)</option>
                <option value="P1">Planta 1 (+4,20 m)</option>
                <option value="PB">Planta baja (±0,00 m)</option>
                <option value="S-1">Sótano -1 (-3,60 m)</option>
              </select>
            </div>

            <div className="form-row">
              <label className="form-label">Severidad / Prioridad</label>
              <select
                className="form-select"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="critica">Crítica</option>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <label className="form-label">Ubicación / Espacio</label>
            <input
              type="text"
              className="form-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ej. P2 · Sala de lectura 2A"
              required
            />
          </div>

          <div className="form-row">
            <label className="form-label">Elemento IFC asociado</label>
            <input
              type="text"
              className="form-input"
              value={element}
              onChange={(e) => setElement(e.target.value)}
              placeholder="Ej. Puerta EI2 60-C5"
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-outline-white"
              onClick={() => setIsNewIncidentModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary-blue">
              Guardar e insertar en 3D
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
