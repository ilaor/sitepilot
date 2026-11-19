import React, { useState } from 'react';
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
      onClick={() => {
        setIsAssignModalOpen(false);
        setBuildingToAssign(null);
      }}
    >
      <div
        className="modal-dialog-content"
        style={{ maxWidth: '480px', width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">Asignar arquitecto responsable</h3>
          <button
            className="btn-close-modal"
            onClick={() => {
              setIsAssignModalOpen(false);
              setBuildingToAssign(null);
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
            Edificio: <strong>{buildingToAssign.name} ({buildingToAssign.code})</strong>
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {architects.map((arch) => {
              const isSelected = selectedArchId === arch.id;

              return (
                <div
                  key={arch.id}
                  onClick={() => setSelectedArchId(arch.id)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '4px',
                    border: isSelected ? '1px solid var(--blue-primary)' : '1px solid var(--color-border)',
                    background: isSelected ? 'var(--blue-primary-light)' : '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '12px', color: 'var(--color-text-main)' }}>
                      {arch.name}
                    </div>
                    <div style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>
                      {arch.role} · {arch.collegeNumber}
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--blue-primary)', fontWeight: 600 }}>
                    {arch.activeTickets} tickets
                  </span>
                </div>
              );
            })}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-outline-white"
              onClick={() => {
                setIsAssignModalOpen(false);
                setBuildingToAssign(null);
              }}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn-primary-blue"
              onClick={handleConfirm}
            >
              Confirmar asignación
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
