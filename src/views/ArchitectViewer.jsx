import React, { useMemo, useRef, useState } from 'react';
import {
  Check, Users, BrickWall, Plug, Fan, Droplets, StickyNote, Crosshair, Trash2, ArrowLeft, MousePointerClick, X
} from 'lucide-react';
import { useApp, emptyRoomNotes } from '../context/AppContext';
import { ThreeBimViewer } from '../components/ThreeBimViewer';
import { LogoTab, Spinner } from '../components/Logo';
import { ProfileMenu, StatusTag, Semaforo } from '../components/ui';
import { POINT_TYPES, pointTypeById } from '../data/rooms';
import { useSite, BUA_SITE } from '../data/sites';
import { PRIORITIES, categoryLabel } from '../data/mockData';

const NOTE_FIELDS = ['walls', 'floor', 'ceiling', 'sockets', 'circuit', 'hvac', 'waterPoints', 'drains', 'shutoff', 'pipes', 'hotWater', 'plumbing'];
const PRIO_ORDER = { alta: 3, media: 2, baja: 1 };

const docLevel = (notes) => {
  if (!notes) return 0;
  const filled = NOTE_FIELDS.filter((f) => String(notes[f] || '').trim()).length;
  return Math.min(5, Math.round((filled / NOTE_FIELDS.length) * 4) + (notes.points && notes.points.length ? 1 : 0));
};

// --------------------------------------------------------------------------
// Fila de incidencia en la lista
// --------------------------------------------------------------------------
const TicketRow = ({ incident, site, onSelect }) => {
  const room = site.roomById(incident.roomId);
  const solved = incident.status === 'resuelta';
  const p = PRIORITIES[incident.userPriority];
  return (
    <li className={`ticket ${solved ? 'is-solved' : ''}`}>
      <button type="button" className="ticket-row" onClick={() => onSelect(incident)}>
        <span className="ticket-bar" style={{ '--c': solved ? 'transparent' : p.color }} />
        <span className="ticket-code">{incident.code}</span>
        <span style={{ minWidth: 0 }}>
          <span className="ticket-title">{incident.title}</span>
          <span className="ticket-sub">{site.levelOfY(incident.worldPos.y).short} · {room ? room.name : 'Zona común'} · {categoryLabel(incident.category)}</span>
        </span>
        <span className="ticket-side">
          {solved ? (
            <span className="tag tag-solid" style={{ '--c': 'var(--green)' }}><Check size={11} strokeWidth={3} /> Solucionada</span>
          ) : (
            <Semaforo value={incident.userPriority} />
          )}
          <span className="label" title="Usuarios afectados"><Users size={11} strokeWidth={2} style={{ verticalAlign: -1 }} /> {incident.affectedCount}</span>
        </span>
      </button>
    </li>
  );
};

// --------------------------------------------------------------------------
// Detalle de una incidencia (ocupa todo el panel)
// --------------------------------------------------------------------------
const IncidentDetail = ({ incident, site, onOpenRoom }) => {
  const { setSolved, updateIncident, addToast } = useApp();
  const room = site.roomById(incident.roomId);
  const solved = incident.status === 'resuelta';
  const original = incident.reportedPriority || incident.userPriority;

  const setPriority = (value) => {
    if (value === incident.userPriority) return;
    updateIncident(incident.id, { userPriority: value, reportedPriority: original });
    addToast(`Prioridad de ${incident.code}: ${PRIORITIES[value].label.toLowerCase()}.`, 'success');
  };

  return (
    <div className="inc-detail">
      <section className="inc-detail-sec">
        <span className="label">{incident.code} · {categoryLabel(incident.category)}</span>
        <h3 className="inc-detail-title">{incident.title}</h3>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <StatusTag value={incident.status} />
          <span className="tag"><Users size={12} strokeWidth={2} /> {incident.affectedCount} afectados</span>
        </div>
        {incident.description && <p>{incident.description}</p>}
        {incident.photo && <img src={incident.photo} alt="Foto adjunta" className="inc-detail-photo" />}
      </section>

      <section className="inc-detail-sec">
        <span className="label">Prioridad</span>
        <div className="prio-picker prio-picker-sm" role="radiogroup" aria-label="Prioridad">
          {['baja', 'media', 'alta'].map((v) => (
            <button key={v} type="button" role="radio" aria-checked={incident.userPriority === v} className={incident.userPriority === v ? 'is-active' : ''} onClick={() => setPriority(v)}>
              <span className="dot" style={{ '--c': PRIORITIES[v].color }} /> {PRIORITIES[v].label}
            </button>
          ))}
        </div>
        <span className="label" style={{ color: 'var(--ink-70)' }}>
          {original !== incident.userPriority ? `El usuario indicó: ${PRIORITIES[original].label}` : 'Indicada por el usuario al reportar'}
        </span>
      </section>

      <section className="inc-detail-sec">
        <dl className="kv">
          <dt>Planta</dt><dd>{site.levelOfY(incident.worldPos.y).name}</dd>
          <dt>Estancia</dt>
          <dd>
            {room ? (
              <button type="button" className="cell-action" onClick={() => onOpenRoom(room)}>
                {room.name} <span className="link">Capa técnica</span>
              </button>
            ) : 'Zona común'}
          </dd>
          <dt>Reporta</dt><dd>{incident.reporter} · {incident.date}</dd>
          <dt>Punto</dt><dd className="mono" style={{ fontWeight: 500 }}>X {incident.worldPos.x.toFixed(1)} · Z {incident.worldPos.z.toFixed(1)}</dd>
        </dl>
      </section>

      <section className="inc-detail-sec">
        <div className="field">
          <label className="label" htmlFor={`tn-${incident.id}`}>Notas de reparación</label>
          <textarea
            id={`tn-${incident.id}`}
            className="textarea"
            style={{ minHeight: 84, fontSize: 13 }}
            value={incident.technicalNotes}
            onChange={(e) => updateIncident(incident.id, { technicalNotes: e.target.value })}
            placeholder="Diagnóstico, material necesario, empresa…"
          />
        </div>
        <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="field">
            <label className="label" htmlFor={`cost-${incident.id}`}>Coste estimado (€)</label>
            <input
              id={`cost-${incident.id}`}
              className="input"
              style={{ height: 36, fontSize: 13 }}
              inputMode="numeric"
              value={incident.estimatedCost || ''}
              onChange={(e) => updateIncident(incident.id, { estimatedCost: Number(e.target.value.replace(/\D/g, '')) || 0 })}
              placeholder="0"
            />
          </div>
          <div className="field">
            <span className="label">Estado de trabajo</span>
            <div className="seg seg-fill">
              <button type="button" className={incident.status === 'abierta' ? 'is-active' : ''} onClick={() => updateIncident(incident.id, { status: 'abierta' })}>Nueva</button>
              <button type="button" className={incident.status === 'en_proceso' ? 'is-active' : ''} onClick={() => updateIncident(incident.id, { status: 'en_proceso' })}>En curso</button>
            </div>
          </div>
        </div>
        <button type="button" className={`solve-toggle ${solved ? 'is-on' : ''}`} onClick={() => setSolved(incident.id, !solved)} aria-pressed={solved}>
          <span className="box">{solved && <Check size={13} strokeWidth={3} />}</span>
          {solved ? 'Solucionada' : 'Marcar como solucionada'}
        </button>
      </section>
    </div>
  );
};

// --------------------------------------------------------------------------
// Editor de notas técnicas de una estancia
// --------------------------------------------------------------------------
const RoomEditor = ({ buildingId, room, placingType, setPlacingType, onFocusPoint }) => {
  const { notesFor, updateRoomNotes } = useApp();
  const notes = { ...emptyRoomNotes(), ...(notesFor(buildingId, room.id) || {}) };
  const set = (field) => (e) => updateRoomNotes(buildingId, room.id, { [field]: e.target.value });
  const [pointType, setPointType] = useState('enchufe');

  const updatePoint = (id, patch) =>
    updateRoomNotes(buildingId, room.id, { points: notes.points.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const removePoint = (id) =>
    updateRoomNotes(buildingId, room.id, { points: notes.points.filter((p) => p.id !== id) });

  return (
    <div>
      <div className="side-head" style={{ borderBottom: '1px solid var(--line)' }}>
        <div className="room-head">
          <div className="grow">
            <span className="label">{room.code} · {room.use} · {room.area} m²</span>
            <h3>{room.name}</h3>
          </div>
        </div>
        {notes.updatedAt && (
          <span className="save-state"><Check size={12} strokeWidth={3} /> Guardado · {notes.updatedAt}</span>
        )}
      </div>

      <section className="spec-block">
        <h4 className="spec-block-title"><BrickWall size={15} strokeWidth={1.75} /> Acabados y materiales</h4>
        <div className="spec-fields">
          <div className="field full"><label className="label">Paredes</label><input className="input" value={notes.walls} onChange={set('walls')} placeholder="Ej. Ladrillo + enlucido de yeso" /></div>
          <div className="field"><label className="label">Suelo</label><input className="input" value={notes.floor} onChange={set('floor')} placeholder="Ej. Terrazo" /></div>
          <div className="field"><label className="label">Techo</label><input className="input" value={notes.ceiling} onChange={set('ceiling')} placeholder="Ej. Falso techo 60×60" /></div>
        </div>
      </section>

      <section className="spec-block">
        <h4 className="spec-block-title"><Plug size={15} strokeWidth={1.75} /> Electricidad</h4>
        <div className="spec-fields">
          <div className="field"><label className="label">Nº de enchufes</label><input className="input" inputMode="numeric" value={notes.sockets} onChange={set('sockets')} placeholder="0" /></div>
          <div className="field"><label className="label">Circuitos / cuadro</label><input className="input" value={notes.circuit} onChange={set('circuit')} placeholder="Ej. C2 · CE-A14" /></div>
        </div>
      </section>

      <section className="spec-block">
        <h4 className="spec-block-title"><Fan size={15} strokeWidth={1.75} /> Climatización</h4>
        <div className="spec-fields">
          <div className="field full"><label className="label">Equipos</label><input className="input" value={notes.hvac || ''} onChange={set('hvac')} placeholder="Equipo, potencia, mantenimiento" /></div>
        </div>
      </section>

      <section className="spec-block">
        <h4 className="spec-block-title"><Droplets size={15} strokeWidth={1.75} /> Fontanería</h4>
        <div className="spec-fields">
          <div className="field"><label className="label">Nº de tomas de agua</label><input className="input" inputMode="numeric" value={notes.waterPoints || ''} onChange={set('waterPoints')} placeholder="0" /></div>
          <div className="field">
            <label className="label">Agua caliente (ACS)</label>
            <select className="select" value={notes.hotWater || ''} onChange={set('hotWater')}>
              <option value="">Sin indicar</option>
              <option>Sí</option>
              <option>No</option>
              <option>Termo eléctrico</option>
              <option>Central</option>
            </select>
          </div>
          <div className="field full"><label className="label">Llave de corte</label><input className="input" value={notes.shutoff || ''} onChange={set('shutoff')} placeholder="Ej. Llave general junto a la puerta norte" /></div>
          <div className="field full"><label className="label">Desagües y sumideros</label><input className="input" value={notes.drains || ''} onChange={set('drains')} placeholder="Ej. 2 sifones + sumidero central" /></div>
          <div className="field full"><label className="label">Material de tuberías</label><input className="input" value={notes.pipes || ''} onChange={set('pipes')} placeholder="Ej. Multicapa Ø20 / desagüe PVC" /></div>
          <div className="field full"><label className="label">Aparatos y observaciones</label><input className="input" value={notes.plumbing || ''} onChange={set('plumbing')} placeholder="Lavabos, fregaderos, fuentes, incidencias previas" /></div>
        </div>
      </section>

      <section className="spec-block">
        <h4 className="spec-block-title"><Crosshair size={15} strokeWidth={1.75} /> Puntos técnicos en el modelo</h4>
        <div className="point-types" role="radiogroup" aria-label="Tipo de punto">
          {POINT_TYPES.map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={pointType === t.id} className={`point-type ${pointType === t.id ? 'is-active' : ''}`} onClick={() => setPointType(t.id)}>
              <span className="glyph">{t.glyph}</span>{t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`btn btn-sm btn-block ${placingType ? 'btn-ink' : 'btn-primary'}`}
          style={{ marginTop: 10 }}
          onClick={() => setPlacingType(placingType ? null : pointType)}
        >
          <MousePointerClick size={14} strokeWidth={1.75} />
          {placingType ? 'Cancelar colocación' : `Colocar ${pointTypeById(pointType).label.toLowerCase()} en el modelo`}
        </button>
        <div style={{ marginTop: 10 }}>
          {notes.points.length === 0 && <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>Sin puntos todavía. Coloca enchufes, cuadros o llaves para localizarlos después.</p>}
          {notes.points.map((p) => {
            const t = pointTypeById(p.type);
            return (
              <div key={p.id} className="point-row">
                <button type="button" className="glyph" onClick={() => onFocusPoint(p)} title="Ver en el modelo">{t.glyph}</button>
                <input value={p.label} onChange={(e) => updatePoint(p.id, { label: e.target.value })} aria-label={`Etiqueta de ${t.label}`} />
                <button type="button" className="icon-btn is-plain" style={{ width: 28, height: 28 }} onClick={() => removePoint(p.id)} aria-label="Eliminar punto">
                  <Trash2 size={14} strokeWidth={1.75} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="spec-block" style={{ borderBottom: 0 }}>
        <h4 className="spec-block-title"><StickyNote size={15} strokeWidth={1.75} /> Observaciones</h4>
        <div className="spec-fields">
          <div className="field full">
            <textarea className="textarea" value={notes.notes} onChange={set('notes')} placeholder="Cualquier dato útil para futuras reparaciones o reformas." />
          </div>
        </div>
      </section>
    </div>
  );
};

// --------------------------------------------------------------------------
// Vista principal del arquitecto / técnico
// El modelo ocupa toda la pantalla; Incidencias y Capa técnica son paneles
// flotantes que se abren desde la barra superior y se pueden cerrar.
// --------------------------------------------------------------------------
export const ArchitectViewer = () => {
  const {
    incidents, buildings, architectId, architectBuildingId, setArchitectBuildingId,
    roomNotes, updateRoomNotes, notesFor, addToast
  } = useApp();
  const viewer = useRef(null);
  const myBuildings = buildings.filter((b) => b.architectIds.includes(architectId));
  const building = myBuildings.find((b) => b.id === architectBuildingId) || myBuildings[0];
  const loadedSite = useSite(building);
  const site = loadedSite || BUA_SITE;
  const rooms = loadedSite ? loadedSite.rooms : [];

  const [layer, setLayer] = useState('incidents'); // capa visible en el modelo
  const [panelOpen, setPanelOpen] = useState(false);
  const [viewMode, setViewMode] = useState('3D');
  const [compactLogo, setCompactLogo] = useState(false);
  const [prioFilter, setPrioFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('pending');
  const [selectedId, setSelectedId] = useState(null);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [placingType, setPlacingType] = useState(null);

  const buildingIncidents = useMemo(
    () => incidents.filter((i) => building && i.buildingId === building.id),
    [incidents, building]
  );
  const pending = buildingIncidents.filter((i) => i.status !== 'resuelta');
  const byState = buildingIncidents.filter((i) => (stateFilter === 'pending' ? i.status !== 'resuelta' : stateFilter === 'solved' ? i.status === 'resuelta' : true));
  const counts = {
    all: byState.length,
    alta: byState.filter((i) => i.userPriority === 'alta').length,
    media: byState.filter((i) => i.userPriority === 'media').length,
    baja: byState.filter((i) => i.userPriority === 'baja').length
  };

  const visibleIncidents = byState
    .filter((i) => prioFilter === 'all' || i.userPriority === prioFilter)
    .sort((a, b) => (a.status === 'resuelta') - (b.status === 'resuelta') || PRIO_ORDER[b.userPriority] - PRIO_ORDER[a.userPriority] || b.affectedCount - a.affectedCount);

  const selected = buildingIncidents.find((i) => i.id === selectedId) || null;
  // Si la seleccionada queda fuera del filtro, sigue visible en el modelo
  const pins = selected && !visibleIncidents.includes(selected) ? [...visibleIncidents, selected] : visibleIncidents;

  const documentedRoomIds = rooms.filter((r) => docLevel(roomNotes[`${building?.id}:${r.id}`]) > 0).map((r) => r.id);
  const annotations = useMemo(() => {
    if (!building) return [];
    const list = [];
    rooms.forEach((r) => {
      const n = roomNotes[`${building.id}:${r.id}`];
      if (!n) return;
      n.points.forEach((p) => list.push({ ...p, roomId: r.id, glyph: pointTypeById(p.type).glyph }));
    });
    return list;
  }, [roomNotes, building, rooms]);

  const selectedRoom = site.roomById(selectedRoomId);
  // Con el panel abierto a la derecha (escritorio) el punto se encuadra en la zona libre
  const panelOffset = () => (window.matchMedia('(max-width: 860px)').matches ? 0 : 212);

  const openLayer = (next) => {
    if (layer === next && panelOpen) {
      setPanelOpen(false);
      return;
    }
    setLayer(next);
    setPanelOpen(true);
    setPlacingType(null);
    if (next === 'tech') setSelectedId(null);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setSelectedId(null);
    setPlacingType(null);
  };

  const selectIncident = (inc) => {
    setLayer('incidents');
    setPanelOpen(true);
    setSelectedId(inc.id);
    viewer.current && viewer.current.flyTo(inc.worldPos, { distance: 26, offsetPx: panelOffset() });
  };

  const openRoom = (room) => {
    setLayer('tech');
    setPanelOpen(true);
    setSelectedId(null);
    setSelectedRoomId(room.id);
    setPlacingType(null);
    // Distancia según el tamaño de la estancia: que se vea entera y con contexto
    const [x0, z0, x1, z1] = room.rect;
    const span = Math.hypot(x1 - x0, z1 - z0);
    const distance = Math.min(110, Math.max(30, span * 1.8));
    const zoom = Math.min(4, Math.max(1.3, 90 / span));
    viewer.current && viewer.current.flyTo(room.center, { distance, zoom, offsetPx: panelOffset() });
  };

  const handlePick = (pick) => {
    if (layer !== 'tech') return;
    if (placingType && selectedRoom) {
      if (!pick.room || pick.room.id !== selectedRoom.id) {
        addToast(`Coloca el punto dentro de ${selectedRoom.name}.`, 'warning');
        return;
      }
      const notes = notesFor(building.id, selectedRoom.id) || emptyRoomNotes();
      const t = pointTypeById(placingType);
      const sameType = notes.points.filter((p) => p.type === t.id).length + 1;
      updateRoomNotes(building.id, selectedRoom.id, {
        points: [...notes.points, { id: `p${Date.now()}`, type: t.id, label: `${t.label} ${sameType}`, pos: { ...pick.worldPos, y: pick.worldPos.y + 0.25 } }]
      });
      setPlacingType(null);
      addToast(`${t.label} colocado en ${selectedRoom.name}.`, 'success');
      return;
    }
    if (pick.room) openRoom(pick.room);
  };

  if (!building) return <div className="app" />;

  const showDetail = layer === 'incidents' && selected;

  return (
    <div className={`app arch ${panelOpen ? 'has-panel' : ''}`}>
      <header className={`topbar ${compactLogo ? 'has-compact-logo' : ''}`}>
        <div className="topbar-title">
          <span className="label">Edificio {building.code}</span>
          {myBuildings.length > 1 ? (
            <select
              className="select"
              style={{ height: 28, border: 0, padding: '0 28px 0 0', fontWeight: 700, fontSize: 14, backgroundPosition: 'calc(100% - 12px) 12px, calc(100% - 7px) 12px' }}
              value={building.id}
              onChange={(e) => { setArchitectBuildingId(e.target.value); setSelectedId(null); setSelectedRoomId(null); }}
              aria-label="Edificio"
            >
              {myBuildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          ) : (
            <strong>{building.name}</strong>
          )}
        </div>
        <div className="topbar-spacer" />
        <div className="seg layer-switch" role="group" aria-label="Paneles">
          <button type="button" className={layer === 'incidents' ? 'is-active' : ''} aria-pressed={layer === 'incidents' && panelOpen} aria-label="Incidencias" onClick={() => openLayer('incidents')}>
            <span className="layer-text">Incidencias</span>
            <span className="layer-count">{pending.length}</span>
          </button>
          <button type="button" className={layer === 'tech' ? 'is-active' : ''} aria-pressed={layer === 'tech' && panelOpen} aria-label="Capa técnica" onClick={() => openLayer('tech')}>
            <span className="layer-text">Capa técnica</span>
          </button>
        </div>
        <ProfileMenu role="ARCHITECT" />
      </header>

      <LogoTab compact={compactLogo} onToggle={() => setCompactLogo((v) => !v)} />

      <div className="arch-body">
        {loadedSite && <ThreeBimViewer
          ref={viewer}
          site={loadedSite}
          incidents={layer === 'incidents' ? pins : []}
          selectedIncidentId={selectedId}
          onSelectIncident={selectIncident}
          pinColor={(inc) => (inc.status === 'resuelta' ? '#10B981' : PRIORITIES[inc.userPriority].color)}
          pinMuted={(inc) => inc.status === 'resuelta'}
          rooms={rooms}
          roomsInteractive={layer === 'tech'}
          selectedRoomId={layer === 'tech' ? selectedRoomId : null}
          documentedRoomIds={documentedRoomIds}
          annotations={layer === 'tech' ? annotations : []}
          onSelectAnnotation={(a) => openRoom(site.roomById(a.roomId))}
          onPick={layer === 'tech' ? handlePick : null}
          pickCursor={placingType ? 'crosshair' : 'pointer'}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          allow2D
          onInteract={() => setCompactLogo(true)}
        />}
        {!loadedSite && <div className="vw-loading"><Spinner size={36} /></div>}
        {placingType && selectedRoom && (
          <div className="vw-badge">
            Pulsa dentro de {selectedRoom.name} para colocar: {pointTypeById(placingType).label}
            <button type="button" onClick={() => setPlacingType(null)}>Cancelar</button>
          </div>
        )}

        {panelOpen && (
          <aside className="panel" aria-label={layer === 'incidents' ? 'Incidencias' : 'Capa técnica'}>
            <header className="panel-head">
              {showDetail ? (
                <button type="button" className="panel-back" onClick={() => setSelectedId(null)}>
                  <ArrowLeft size={16} strokeWidth={1.75} /> Incidencias
                </button>
              ) : layer === 'tech' && selectedRoom ? (
                <button type="button" className="panel-back" onClick={() => { setSelectedRoomId(null); setPlacingType(null); }}>
                  <ArrowLeft size={16} strokeWidth={1.75} /> Estancias
                </button>
              ) : (
                <h2 className="panel-title">{layer === 'incidents' ? 'Incidencias' : 'Capa técnica'}</h2>
              )}
              <button type="button" className="icon-btn is-plain" onClick={closePanel} aria-label="Cerrar panel">
                <X size={18} strokeWidth={1.75} />
              </button>
            </header>

            {layer === 'incidents' && !showDetail && (
              <div className="panel-filters">
                <div className="prio-filter" role="group" aria-label="Filtrar por prioridad">
                  <button type="button" className={prioFilter === 'all' ? 'is-active' : ''} onClick={() => setPrioFilter('all')}>
                    <strong>{counts.all}</strong><span>Todas</span>
                  </button>
                  {['alta', 'media', 'baja'].map((p) => (
                    <button key={p} type="button" className={prioFilter === p ? 'is-active' : ''} style={{ '--c': PRIORITIES[p].color }} onClick={() => setPrioFilter(prioFilter === p ? 'all' : p)}>
                      <strong>{counts[p]}</strong><span><i className="dot" style={{ '--c': PRIORITIES[p].color }} /> {PRIORITIES[p].label}</span>
                    </button>
                  ))}
                </div>
                <div className="seg seg-fill" role="group" aria-label="Filtrar por estado">
                  <button type="button" className={stateFilter === 'pending' ? 'is-active' : ''} onClick={() => setStateFilter('pending')}>Pendientes</button>
                  <button type="button" className={stateFilter === 'solved' ? 'is-active' : ''} onClick={() => setStateFilter('solved')}>Solucionadas</button>
                  <button type="button" className={stateFilter === 'all' ? 'is-active' : ''} onClick={() => setStateFilter('all')}>Todas</button>
                </div>
              </div>
            )}

            <div className="panel-body">
              {showDetail && <IncidentDetail key={selected.id} incident={selected} site={site} onOpenRoom={openRoom} />}

              {layer === 'incidents' && !showDetail && (
                visibleIncidents.length === 0 ? (
                  <div className="empty"><Check size={22} color="#10B981" /><strong>Nada con este filtro</strong></div>
                ) : (
                  <ul className="inc-list">
                    {visibleIncidents.map((inc) => <TicketRow key={inc.id} incident={inc} site={site} onSelect={selectIncident} />)}
                  </ul>
                )
              )}

              {layer === 'tech' && !selectedRoom && (
                <>
                  <div className="sheet-section" style={{ borderBottom: '1px solid var(--line)' }}>
                    <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                      Pasa el ratón por el modelo: cada estancia se ilumina. Púlsala para documentar materiales, instalaciones y puntos técnicos.
                    </p>
                  </div>
                  {[...site.levels].reverse().map((lv) => (
                  <div key={lv.id} className="room-group">
                  <h3 className="room-group-title label">{lv.name}</h3>
                  <ul className="room-list">
                    {rooms.filter((r) => r.level === lv.id).sort((a, b) => (a.tipo === 'Accesos') - (b.tipo === 'Accesos') || b.area - a.area).map((r) => {
                      const lvl = docLevel(roomNotes[`${building.id}:${r.id}`]);
                      const open = pending.filter((i) => i.roomId === r.id).length;
                      return (
                        <li key={r.id}>
                          <button type="button" className="room-item" onClick={() => openRoom(r)}>
                            <span className="mono">{r.code}</span>
                            <span style={{ minWidth: 0 }}>
                              <strong style={{ display: 'block' }}>{r.name}</strong>
                              <span className="label" style={{ color: 'var(--ink-70)' }}>{r.area} m²{open ? ` · ${open} incidencia${open > 1 ? 's' : ''}` : ''}</span>
                            </span>
                            <span className="room-progress" aria-label={`Documentación ${lvl} de 5`}>
                              {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= lvl ? 'on' : ''} />)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  </div>
                  ))}
                </>
              )}

              {layer === 'tech' && selectedRoom && (
                <RoomEditor
                  buildingId={building.id}
                  room={selectedRoom}
                  placingType={placingType}
                  setPlacingType={setPlacingType}
                  onFocusPoint={(p) => viewer.current && viewer.current.flyTo(p.pos, { distance: 16, zoom: 3.5, offsetPx: panelOffset() })}
                />
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
