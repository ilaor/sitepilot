import React, { useState } from 'react';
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
  const [totalArea, setTotalArea] = useState('9.500');
  const [architectId, setArchitectId] = useState(architects[0]?.id || '');

  if (!isNewBuildingModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    addBuilding({
      name: name.trim(),
      code: code.trim() || `00${Math.floor(10 + Math.random() * 90)}·UA`,
      campus,
      floors,
      totalArea,
      architectId
    });

    setName('');
    setCode('');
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
      onClick={() => setIsNewBuildingModalOpen(false)}
    >
      <div
        className="modal-dialog-content"
        style={{ maxWidth: '520px', width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">Dar de alta nuevo edificio en la cartera</h3>
          <button
            className="btn-close-modal"
            onClick={() => setIsNewBuildingModalOpen(false)}
          >
            ✕
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="form-label">Nombre oficial del edificio</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Aulario III"
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-row">
              <label className="form-label">Código UA</label>
              <input
                type="text"
                className="form-input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="0018·AUL3"
              />
            </div>
            <div className="form-row">
              <label className="form-label">Nº de plantas</label>
              <select
                className="form-select"
                value={floors}
                onChange={(e) => setFloors(e.target.value)}
              >
                <option value="1">1 planta</option>
                <option value="2">2 plantas</option>
                <option value="3">3 plantas</option>
                <option value="4">4 plantas</option>
                <option value="5">5 plantas</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-row">
              <label className="form-label">Campus</label>
              <input
                type="text"
                className="form-input"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
              />
            </div>
            <div className="form-row">
              <label className="form-label">Superficie construida (m²)</label>
              <input
                type="text"
                className="form-input"
                value={totalArea}
                onChange={(e) => setTotalArea(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <label className="form-label">Arquitecto técnico asignado</label>
            <select
              className="form-select"
              value={architectId}
              onChange={(e) => setArchitectId(e.target.value)}
            >
              {architects.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {a.role}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-outline-white"
              onClick={() => setIsNewBuildingModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary-blue">
              Incorporar a la cartera
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
