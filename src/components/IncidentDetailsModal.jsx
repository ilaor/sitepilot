import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export const IncidentDetailsModal = () => {
  const {
    isDetailsModalOpen,
    setIsDetailsModalOpen,
    selectedIncident,
    updateIncident,
    deleteIncident
  } = useApp();

  const [notes, setNotes] = useState('');
  const [cost, setCost] = useState('0');
  const [status, setStatus] = useState('Abierta');

  useEffect(() => {
    if (selectedIncident) {
      setNotes(selectedIncident.technicalNotes || '');
      setCost(selectedIncident.estimatedCost !== undefined ? String(selectedIncident.estimatedCost) : '0');
      setStatus(selectedIncident.status || 'Abierta');
    }
  }, [selectedIncident]);

  if (!isDetailsModalOpen || !selectedIncident) return null;

  const handleSave = (e) => {
    e.preventDefault();
    updateIncident(selectedIncident.id, {
      technicalNotes: notes,
      estimatedCost: parseFloat(cost) || 0,
      status: status
    });
    setIsDetailsModalOpen(false);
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
      onClick={() => setIsDetailsModalOpen(false)}
    >
      <div
        className="modal-dialog-content"
        style={{ maxWidth: '580px', width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="code-badge" style={{ marginRight: '8px' }}>
              {selectedIncident.codeNumber}
            </span>
            <h3 className="modal-title" style={{ display: 'inline' }}>
              Informe de Incidencia IFC
            </h3>
          </div>
          <button
            className="btn-close-modal"
            onClick={() => setIsDetailsModalOpen(false)}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSave} style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '4px' }}>
              {selectedIncident.title}
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
              Ubicación: <strong>{selectedIncident.location}</strong> · Nivel: <strong>{selectedIncident.level}</strong>
            </div>
          </div>

          <dl className="ifc-properties-table" style={{ margin: 0 }}>
            <div className="ifc-prop-row">
              <dt className="ifc-prop-term">Clase IFC</dt>
              <dd className="ifc-prop-desc">{selectedIncident.ifcClass}</dd>
            </div>
            <div className="ifc-prop-row">
              <dt className="ifc-prop-term">Elemento</dt>
              <dd className="ifc-prop-desc">{selectedIncident.element}</dd>
            </div>
            <div className="ifc-prop-row">
              <dt className="ifc-prop-term">GlobalId</dt>
              <dd className="ifc-prop-desc code-globalid">{selectedIncident.globalId}</dd>
            </div>
            <div className="ifc-prop-row">
              <dt className="ifc-prop-term">Material</dt>
              <dd className="ifc-prop-desc">{selectedIncident.modelMaterial}</dd>
            </div>
            <div className="ifc-prop-row">
              <dt className="ifc-prop-term">Notificado por</dt>
              <dd className="ifc-prop-desc">{selectedIncident.reporter}</dd>
            </div>
          </dl>

          <div className="form-grid-2">
            <div className="form-row">
              <label className="form-label">Estado de la incidencia</label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Abierta">Abierta</option>
                <option value="En proceso">En proceso</option>
                <option value="Resuelta">Resuelta</option>
              </select>
            </div>

            <div className="form-row">
              <label className="form-label">Coste estimado (€)</label>
              <input
                type="number"
                className="form-input"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <label className="form-label">Diagnóstico / Nota técnica</label>
            <textarea
              className="form-input"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Instrucciones para la cuadrilla de mantenimiento..."
            />
          </div>

          <div className="form-actions" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn-outline-white"
              style={{ color: '#ef4444', borderColor: '#fca5a5' }}
              onClick={() => {
                if (window.confirm('¿Descartar esta incidencia?')) {
                  deleteIncident(selectedIncident.id);
                  setIsDetailsModalOpen(false);
                }
              }}
            >
              Descartar
            </button>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn-outline-white"
                onClick={() => setIsDetailsModalOpen(false)}
              >
                Cerrar
              </button>
              <button type="submit" className="btn-primary-blue">
                Guardar cambios
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

