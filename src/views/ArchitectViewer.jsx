import React, { useMemo, useRef, useState } from 'react';
import {
  Check, ChevronDown, ChevronUp, Users, BrickWall, Plug, Fan, Droplets, StickyNote, Crosshair, Trash2, ArrowLeft, Layers, MousePointerClick
} from 'lucide-react';
import { useApp, emptyRoomNotes } from '../context/AppContext';
import { ThreeBimViewer } from '../components/ThreeBimViewer';
import { LogoTab } from '../components/Logo';
import { ProfileMenu, PriorityTag, StatusTag, Semaforo } from '../components/ui';
import { ROOMS, roomById, POINT_TYPES, pointTypeById } from '../data/rooms';
import { PRIORITIES, categoryLabel } from '../data/mockData';

const NOTE_FIELDS = ['walls', 'floor', 'ceiling', 'sockets', 'circuit', 'hvac', 'plumbing'];
const PRIO_ORDER = { alta: 3, media: 2, baja: 1 };

const docLevel = (notes) => {
  if (!notes) return 0;
  const filled = NOTE_FIELDS.filter((f) => String(notes[f] || '').trim()).length;
  return Math.min(5, Math.round((filled / NOTE_FIELDS.length) * 4) + (notes.points && notes.points.length ? 1 : 0));
};

// --------------------------------------------------------------------------
// Ficha de incidencia en la lista
// --------------------------------------------------------------------------
const Ticket = ({ incident, selected, onSelect, onOpenRoom }) => {
  const { setSolved, updateIncident } = useApp();
  const room = roomById(incident.roomId);
  const solved = incident.status === 'resuelta';
  const p = PRIORITIES[incident.userPriority];

  return (
    <li className={`ticket ${selected ? 'is-selected' : ''} ${solved ? 'is-solved' : ''}`}>
      <button type="button" className="ticket-row" onClick={() => onSelect(incident)} aria-expanded={selected}>
        <span className="ticket-bar" style={{ '--c': solved ? 'transparent' : p.color }} />
        <span className="ticket-code">{incident.code}</span>
        <span style={{ minWidth: 0 }}>
          <span className="ticket-title">{incident.title}</span>
          <span className="ticket-sub">{room ? room.name : 'Zona común'} · {categoryLabel(incident.category)}</span>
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

      {selected && (
        <div className="ticket-detail">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <PriorityTag value={incident.userPriority} />
            <StatusTag value={incident.status} />
          </div>
          {incident.description && <p>{incident.description}</p>}
          {incident.photo && <img src={incident.photo} alt="Foto adjunta" style={{ maxWidth: '100%', maxHeight: 180, border: '1px solid var(--ink)' }} />}
          <dl className="kv">
            <dt>Estancia</dt>
            <dd>
              {room ? (
                <button type="button" className="cell-action" onClick={() => onOpenRoom(room)}>
                  {room.name} <span className="link">Capa técnica</span>
                </button>
              ) : 'Zona común'}
            </dd>
            <dt>Reporta</dt><dd>{incident.reporter} · {incident.date}</dd>
            <dt>Afectados</dt><dd>{incident.affectedCount} usuarios</dd>
            <dt>Punto</dt><dd className="mono" style={{ fontWeight: 500 }}>X {incident.worldPos.x.toFixed(1)} · Z {incident.worldPos.z.toFixed(1)}</dd>
          </dl>
          <div className="field">
            <label className="label" htmlFor={`tn-${incident.id}`}>Notas de reparación</label>
            <textarea
              id={`tn-${incident.id}`}
              className="textarea"
              style={{ minHeight: 72, fontSize: 13 }}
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
        </div>
      )}
    </li>
  );
};

// --------------------------------------------------------------------------
// Editor de notas técnicas de una estancia
// --------------------------------------------------------------------------
const RoomEditor = ({ buildingId, room, placingType, setPlacingType, onBack, onFocusPoint }) => {
  const { notesFor, updateRoomNotes } = useApp();
  const notes = notesFor(buildingId, room.id) || emptyRoomNotes();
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
          <button type="button" className="icon-btn" onClick={onBack} aria-label="Volver a la lista de estancias">
            <ArrowLeft size={16} strokeWidth={1.75} />
          </button>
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
        <h4 className="spec-block-title"><Fan size={15} strokeWidth={1.75} /> Climatización y fontanería</h4>
        <div className="spec-fields">
          <div className="field full"><label className="label">Climatización</label><input className="input" value={notes.hvac} onChange={set('hvac')} placeholder="Equipo, potencia, mantenimiento" /></div>
          <div className="field full"><label className="label">Fontanería</label><input className="input" value={notes.plumbing} onChange={set('plumbing')} placeholder="Tomas, desagües, llaves de corte" /></div>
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
// --------------------------------------------------------------------------
export const ArchitectViewer = () => {
  const {
    incidents, buildings, architectId, architectBuildingId, setArchitectBuildingId,
    roomNotes, updateRoomNotes, notesFor, addToast
  } = useApp();
  const viewer = useRef(null);
  const myBuildings = buildings.filter((b) => b.architectId === architectId);
  const building = myBuildings.find((b) => b.id === architectBuildingId) || myBuildings[0];

  const [tab, setTab] = useState('incidents');
  const [viewMode, setViewMode] = useState('3D');
  const [compactLogo, setCompactLogo] = useState(false);
  const [prioFilter, setPrioFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('pending');
  const [selectedId, setSelectedId] = useState(null);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [placingType, setPlacingType] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  const buildingIncidents = useMemo(
    () => incidents.filter((i) => building && i.buildingId === building.id),
    [incidents, building]
  );
  const pending = buildingIncidents.filter((i) => i.status !== 'resuelta');
  const counts = {
    alta: pending.filter((i) => i.userPriority === 'alta').length,
    media: pending.filter((i) => i.userPriority === 'media').length,
    baja: pending.filter((i) => i.userPriority === 'baja').length
  };

  const visibleIncidents = buildingIncidents
    .filter((i) => (stateFilter === 'pending' ? i.status !== 'resuelta' : stateFilter === 'solved' ? i.status === 'resuelta' : true))
    .filter((i) => prioFilter === 'all' || i.userPriority === prioFilter)
    .sort((a, b) => (a.status === 'resuelta') - (b.status === 'resuelta') || PRIO_ORDER[b.userPriority] - PRIO_ORDER[a.userPriority] || b.affectedCount - a.affectedCount);

  const documentedRoomIds = ROOMS.filter((r) => docLevel(roomNotes[`${building?.id}:${r.id}`]) > 0).map((r) => r.id);
  const annotations = useMemo(() => {
    if (!building) return [];
    const list = [];
    ROOMS.forEach((r) => {
      const n = roomNotes[`${building.id}:${r.id}`];
      if (!n) return;
      n.points.forEach((p) => list.push({ ...p, roomId: r.id, glyph: pointTypeById(p.type).glyph }));
    });
    return list;
  }, [roomNotes, building]);

  const selectedRoom = roomById(selectedRoomId);

  const selectIncident = (inc) => {
    const next = selectedId === inc.id ? null : inc.id;
    setSelectedId(next);
    if (next) {
      setCollapsed(false);
      viewer.current && viewer.current.flyTo(inc.worldPos, { distance: 26 });
    }
  };

  const openRoom = (room) => {
    setTab('tech');
    setSelectedRoomId(room.id);
    setPlacingType(null);
    setCollapsed(false);
    viewer.current && viewer.current.flyTo(room.center, { distance: 42, zoom: 2.6 });
  };

  const handlePick = (pick) => {
    if (tab !== 'tech') return;
    if (placingType && selectedRoom) {
      if (!pick.room || pick.room.id !== selectedRoom.id) {
        addToast(`Coloca el punto dentro de ${selectedRoom.name}.`, 'warning');
        return;
      }
      const notes = notesFor(building.id, selectedRoom.id) || emptyRoomNotes();
      const t = pointTypeById(placingType);
      const sameType = notes.points.filter((p) => p.type === t.id).length + 1;
      updateRoomNotes(building.id, selectedRoom.id, {
        points: [...notes.points, { id: `p${Date.now()}`, type: t.id, label: `${t.label} ${sameType}`, pos: { ...pick.worldPos, y: Math.max(pick.worldPos.y, 0.3) } }]
      });
      setPlacingType(null);
      addToast(`${t.label} colocado en ${selectedRoom.name}.`, 'success');
      return;
    }
    if (pick.room) openRoom(pick.room);
  };

  if (!building) return <div className="app" />;

  return (
    <div className="app arch">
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
        <div className="topbar-group hide-sm" aria-label="Pendientes por prioridad">
          {['alta', 'media', 'baja'].map((p) => (
            <span key={p} className="tag" style={{ '--c': PRIORITIES[p].color }}>
              <span className="dot" style={{ '--c': PRIORITIES[p].color }} />
              {counts[p]} {PRIORITIES[p].label}
            </span>
          ))}
        </div>
        <ProfileMenu role="ARCHITECT" />
      </header>

      <LogoTab compact={compactLogo} onToggle={() => setCompactLogo((v) => !v)} />

      <div className="arch-body">
        <div className="arch-stage">
          <ThreeBimViewer
            ref={viewer}
            incidents={tab === 'incidents' ? visibleIncidents : []}
            selectedIncidentId={selectedId}
            onSelectIncident={(inc) => { setTab('incidents'); selectIncident(inc); }}
            pinColor={(inc) => (inc.status === 'resuelta' ? '#10B981' : PRIORITIES[inc.userPriority].color)}
            pinMuted={(inc) => inc.status === 'resuelta'}
            rooms={ROOMS}
            roomsInteractive={tab === 'tech'}
            selectedRoomId={tab === 'tech' ? selectedRoomId : null}
            documentedRoomIds={documentedRoomIds}
            annotations={tab === 'tech' ? annotations : []}
            onSelectAnnotation={(a) => openRoom(roomById(a.roomId))}
            onPick={tab === 'tech' ? handlePick : null}
            pickCursor={placingType ? 'crosshair' : 'pointer'}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            allow2D
            onInteract={() => setCompactLogo(true)}
          />
          {placingType && selectedRoom && (
            <div className="vw-badge">
              Pulsa dentro de {selectedRoom.name} para colocar: {pointTypeById(placingType).label}
              <button type="button" onClick={() => setPlacingType(null)}>Cancelar</button>
            </div>
          )}
        </div>

        <aside className={`side ${collapsed ? 'is-collapsed' : ''}`}>
          <div className="side-head">
            <div style={{ display: 'flex', gap: 8 }}>
              <div className="seg seg-fill" role="tablist" style={{ flex: 1 }}>
                <button type="button" role="tab" aria-selected={tab === 'incidents'} className={tab === 'incidents' ? 'is-active' : ''} onClick={() => { setTab('incidents'); setPlacingType(null); setCollapsed(false); }}>
                  Incidencias · {pending.length}
                </button>
                <button type="button" role="tab" aria-selected={tab === 'tech'} className={tab === 'tech' ? 'is-active' : ''} onClick={() => { setTab('tech'); setCollapsed(false); }}>
                  <Layers size={13} strokeWidth={2} /> Capa técnica
                </button>
              </div>
              <button type="button" className="icon-btn show-sm" style={{ width: 34, height: 34 }} onClick={() => setCollapsed((v) => !v)} aria-label={collapsed ? 'Mostrar panel' : 'Ocultar panel'}>
                {collapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>

            {tab === 'incidents' && !collapsed && (
              <>
                <div className="side-filters" role="group" aria-label="Filtrar por prioridad de usuarios">
                  <button type="button" className={`filter-chip ${prioFilter === 'all' ? 'is-active' : ''}`} onClick={() => setPrioFilter('all')}>Todas</button>
                  {['alta', 'media', 'baja'].map((p) => (
                    <button key={p} type="button" className={`filter-chip ${prioFilter === p ? 'is-active' : ''}`} onClick={() => setPrioFilter(p)}>
                      <span className="dot" style={{ '--c': PRIORITIES[p].color }} /> {PRIORITIES[p].label}
                    </button>
                  ))}
                </div>
                <div className="seg seg-fill" role="group" aria-label="Filtrar por estado">
                  <button type="button" className={stateFilter === 'pending' ? 'is-active' : ''} onClick={() => setStateFilter('pending')}>Pendientes</button>
                  <button type="button" className={stateFilter === 'solved' ? 'is-active' : ''} onClick={() => setStateFilter('solved')}>Solucionadas</button>
                  <button type="button" className={stateFilter === 'all' ? 'is-active' : ''} onClick={() => setStateFilter('all')}>Todas</button>
                </div>
              </>
            )}
          </div>

          <div className="side-body">
            {tab === 'incidents' && (
              visibleIncidents.length === 0 ? (
                <div className="empty"><Check size={22} color="#10B981" /><strong>Nada pendiente con este filtro</strong></div>
              ) : (
                <ul className="inc-list">
                  {visibleIncidents.map((inc) => (
                    <Ticket key={inc.id} incident={inc} selected={selectedId === inc.id} onSelect={selectIncident} onOpenRoom={openRoom} />
                  ))}
                </ul>
              )
            )}

            {tab === 'tech' && !selectedRoom && (
              <>
                <div className="sheet-section" style={{ borderBottom: '1px solid var(--line)' }}>
                  <span className="label">Capa técnica de espacios</span>
                  <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.55 }}>
                    Pasa el ratón por el modelo: cada estancia se ilumina. Púlsala para documentar materiales, instalaciones y puntos técnicos que te servirán al resolver incidencias.
                  </p>
                </div>
                <ul className="room-list">
                  {ROOMS.map((r) => {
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
              </>
            )}

            {tab === 'tech' && selectedRoom && (
              <RoomEditor
                buildingId={building.id}
                room={selectedRoom}
                placingType={placingType}
                setPlacingType={setPlacingType}
                onBack={() => { setSelectedRoomId(null); setPlacingType(null); }}
                onFocusPoint={(p) => viewer.current && viewer.current.flyTo(p.pos, { distance: 14, zoom: 5 })}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
