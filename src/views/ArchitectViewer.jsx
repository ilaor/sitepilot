import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ThreeBimViewer } from '../components/ThreeBimViewer';

export const ArchitectViewer = () => {
  const {
    activeBuilding,
    incidents,
    selectedIncidentId,
    handleSelectIncident,
    addIncident,
    updateIncident,
    addToast
  } = useApp();

  // Estado del popover de incidencia existente
  const [activePinPopover, setActivePinPopover] = useState(null); // { incident, pos: { x, y } }

  // Estado del popover para añadir nueva información al hacer clic en el modelo
  const [newPointPopover, setNewPointPopover] = useState(null); // { worldPos, screenPos: { x, y } }
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCost, setNewCost] = useState('0');

  const buildingIncidents = incidents.filter(
    (i) => i.buildingId === activeBuilding.id
  );

  // Al pulsar en un pin existente
  const handlePinClick = (incident, screenPos) => {
    setNewPointPopover(null);
    setActivePinPopover({ incident, pos: screenPos });
    handleSelectIncident(incident);
  };

  // Al hacer clic sobre cualquier parte del modelo 3D
  const handleCanvasClick = ({ worldPos, screenPos }) => {
    setActivePinPopover(null);
    setNewTitle('');
    setNewDesc('');
    setNewCost('0');
    setNewPointPopover({ worldPos, screenPos });
  };

  const handleCreateAtPoint = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addIncident({
      title: newTitle.trim(),
      description: newDesc.trim() || 'Anotación técnica añadida sobre el modelo 3D.',
      estimatedCost: parseFloat(newCost) || 0,
      worldPos: newPointPopover.worldPos,
      location: `Punto 3D (${newPointPopover.worldPos.x}, ${newPointPopover.worldPos.y})`
    });

    setNewPointPopover(null);
    addToast('Información registrada y anclada al punto 3D.', 'success');
  };

  return (
    <main className="main-content" style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', position: 'relative' }}>
      {/* 1. CABECERA TÉCNICA MINIMALISTA */}
      <section className="building-header" style={{ padding: '8px 20px', flexShrink: 0 }}>
        <div className="building-header-left">
          <div className="building-title-row">
            <h1 className="building-title" style={{ fontSize: '15px' }}>{activeBuilding.name}</h1>
            <span className="building-tag tag-type">{activeBuilding.code}</span>
            <span className="building-tag tag-cee">{buildingIncidents.length} incidencias</span>
          </div>
        </div>

        <div className="building-header-actions">
          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginRight: '6px' }}>
            Pulsa en cualquier parte del modelo para añadir información
          </span>
          <button
            className="btn-outline-white"
            onClick={() => addToast('Expediente de documentación técnica abierto.', 'info')}
          >
            <span>Documentación</span>
          </button>
        </div>
      </section>

      {/* 2. LIENZO 3D OCUPANDO EL MÁXIMO ESPACIO POSIBLE */}
      <div style={{ flex: 1, position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
        <ThreeBimViewer
          incidents={buildingIncidents}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={handlePinClick}
          onCanvasClick={handleCanvasClick}
        />

        {/* POPOVER 1: DETALLE DE INCIDENCIA EXISTENTE (ANCLADO AL PIN CON FLECHA APUNTADORA) */}
        {activePinPopover && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.min(window.innerWidth - 320, Math.max(20, activePinPopover.pos.x - 140))}px`,
              top: `${Math.max(10, activePinPopover.pos.y - 190)}px`,
              width: '280px',
              background: '#ffffff',
              border: '1px solid var(--color-border)',
              borderRadius: '6px',
              boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.25)',
              zIndex: 300,
              padding: '12px 14px',
              fontFamily: 'var(--font-family)',
              animation: 'fadeIn 0.15s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Flecha apuntadora */}
            <div
              style={{
                position: 'absolute',
                bottom: '-6px',
                left: '50%',
                transform: 'translateX(-50%) rotate(45deg)',
                width: '12px',
                height: '12px',
                background: '#ffffff',
                borderRight: '1px solid var(--color-border)',
                borderBottom: '1px solid var(--color-border)'
              }}
            />

            {/* Cabecera del popover */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="code-badge" style={{ fontSize: '10px', padding: '1px 5px' }}>
                  {activePinPopover.incident.codeNumber}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                  {activePinPopover.incident.location}
                </span>
              </div>
              <button
                onClick={() => setActivePinPopover(null)}
                style={{ fontSize: '12px', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Título y descripción */}
            <div style={{ fontWeight: 700, fontSize: '12px', color: 'var(--color-text-main)', marginBottom: '4px', lineHeight: 1.3 }}>
              {activePinPopover.incident.title}
            </div>
            <p style={{ fontSize: '11px', color: 'var(--color-text-body)', marginBottom: '8px', lineHeight: 1.35 }}>
              {activePinPopover.incident.description}
            </p>

            {/* Icono de foto para saber que ahí iría la foto */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 8px',
                background: 'var(--color-bg-surface)',
                borderRadius: '4px',
                border: '1px dashed var(--color-border-dark)',
                marginBottom: '8px'
              }}
            >
              <span style={{ fontSize: '16px' }}>📷</span>
              <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>
                Fotografía técnica adjunta
              </span>
            </div>

            {/* Coste estimado y estado */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', borderTop: '1px solid var(--color-border)', paddingTop: '6px' }}>
              <div>
                <span style={{ color: 'var(--color-text-muted)' }}>Coste: </span>
                <strong style={{ color: 'var(--color-text-main)', fontFamily: 'var(--font-mono)' }}>
                  {activePinPopover.incident.estimatedCost !== undefined ? `${activePinPopover.incident.estimatedCost} €` : '—'}
                </strong>
              </div>

              <div style={{ display: 'flex', gap: '4px' }}>
                {activePinPopover.incident.status !== 'Resuelta' ? (
                  <button
                    onClick={() => {
                      updateIncident(activePinPopover.incident.id, { status: 'Resuelta' });
                      setActivePinPopover(null);
                    }}
                    style={{
                      fontSize: '10.5px',
                      color: '#15803d',
                      background: '#dcfce7',
                      border: '1px solid #bbf7d0',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Marcar resuelta
                  </button>
                ) : (
                  <span style={{ fontSize: '10px', color: '#15803d', fontWeight: 700 }}>Resuelta ✓</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* POPOVER 2: AÑADIR INFORMACIÓN AL PULSAR EN CUALQUIER PARTE DEL MODELO (ANCLADO AL CLIC) */}
        {newPointPopover && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.min(window.innerWidth - 320, Math.max(20, newPointPopover.screenPos.x - 140))}px`,
              top: `${Math.max(10, newPointPopover.screenPos.y - 210)}px`,
              width: '280px',
              background: '#ffffff',
              border: '1px solid var(--blue-primary)',
              borderRadius: '6px',
              boxShadow: '0 10px 25px -5px rgba(29, 78, 216, 0.25)',
              zIndex: 300,
              padding: '12px 14px',
              fontFamily: 'var(--font-family)',
              animation: 'fadeIn 0.15s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Flecha apuntadora */}
            <div
              style={{
                position: 'absolute',
                bottom: '-6px',
                left: '50%',
                transform: 'translateX(-50%) rotate(45deg)',
                width: '12px',
                height: '12px',
                background: '#ffffff',
                borderRight: '1px solid var(--blue-primary)',
                borderBottom: '1px solid var(--blue-primary)'
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--blue-primary)' }}>
                📍 Añadir nota en este punto
              </span>
              <button
                onClick={() => setNewPointPopover(null)}
                style={{ fontSize: '12px', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAtPoint} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <input
                type="text"
                placeholder="Título de la incidencia / nota"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                style={{
                  fontSize: '11.5px',
                  padding: '5px 8px',
                  border: '1px solid var(--color-border)',
                  borderRadius: '4px',
                  outline: 'none',
                  width: '100%'
                }}
              />

              <textarea
                rows={2}
                placeholder="Descripción del problema..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                style={{
                  fontSize: '11px',
                  padding: '5px 8px',
                  border: '1px solid var(--color-border)',
                  borderRadius: '4px',
                  outline: 'none',
                  width: '100%',
                  resize: 'none'
                }}
              />

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>Coste €:</span>
                  <input
                    type="number"
                    value={newCost}
                    onChange={(e) => setNewCost(e.target.value)}
                    style={{
                      width: '60px',
                      fontSize: '11px',
                      padding: '3px 6px',
                      border: '1px solid var(--color-border)',
                      borderRadius: '4px'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary-blue"
                  style={{ padding: '4px 10px', fontSize: '11px' }}
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
};
