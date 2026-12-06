import React, { useMemo, useRef, useState } from 'react';
import {
  Zap, Lightbulb, Thermometer, Droplets, DoorOpen, Armchair, SprayCan, CircleHelp,
  ListChecks, ChevronRight, ArrowLeft, ImagePlus, Check, Crosshair, Users, MapPin
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThreeBimViewer } from '../components/ThreeBimViewer';
import { LogoTab } from '../components/Logo';
import { Sheet, ProfileMenu, PriorityTag, StatusTag } from '../components/ui';
import { ROOMS, roomById } from '../data/rooms';
import { CATEGORIES, PRIORITIES, STATUS, categoryLabel } from '../data/mockData';

const CATEGORY_ICONS = {
  electricidad: Zap,
  iluminacion: Lightbulb,
  climatizacion: Thermometer,
  fontaneria: Droplets,
  carpinteria: DoorOpen,
  mobiliario: Armchair,
  limpieza: SprayCan,
  otros: CircleHelp
};

const fmtCoord = (p) => `X ${p.x.toFixed(1)} · Z ${p.z.toFixed(1)}`;

// Mini plano de situación (SVG) con las estancias y el punto marcado
export const MiniMap = ({ point, roomId }) => (
  <div className="minimap">
    <svg viewBox="-77 -29 154 58" preserveAspectRatio="xMidYMid meet" aria-label="Situación en planta">
      <rect x="-75.5" y="-28" width="151" height="56" fill="none" stroke="#0F172A" strokeWidth="0.5" />
      {ROOMS.map((r) => {
        const [x0, z0, x1, z1] = r.rect;
        const active = r.id === roomId;
        return (
          <rect
            key={r.id}
            x={Math.min(x0, x1)}
            y={Math.min(z0, z1)}
            width={Math.abs(x1 - x0)}
            height={Math.abs(z1 - z0)}
            fill={active ? 'rgba(37,99,235,0.22)' : 'none'}
            stroke={active ? '#2563EB' : 'rgba(37,99,235,0.45)'}
            strokeWidth={active ? 0.6 : 0.3}
          />
        );
      })}
      {point && (
        <g transform={`translate(${point.x} ${point.z})`}>
          <line x1="-5" y1="0" x2="5" y2="0" stroke="#2563EB" strokeWidth="0.4" />
          <line x1="0" y1="-5" x2="0" y2="5" stroke="#2563EB" strokeWidth="0.4" />
          <rect x="-1.4" y="-1.4" width="2.8" height="2.8" fill="#2563EB" />
        </g>
      )}
    </svg>
  </div>
);

// --------------------------------------------------------------------------
// Alta de incidencia
// --------------------------------------------------------------------------
const ReportSheet = ({ point, building, nearby, onClose, onSubmitted, onShowMine }) => {
  const { addIncident, toggleAffected, addToast } = useApp();
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('media');
  const [photo, setPhoto] = useState(null);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null);
  const room = point.room;

  const valid = category && title.trim().length >= 3;

  const handlePhoto = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto({ name: file.name, url: reader.result });
    reader.readAsDataURL(file);
  };

  const submit = (e) => {
    e && e.preventDefault();
    setTouched(true);
    if (!valid || submitting) return;
    setSubmitting(true);
    // Simulación de envío al backend
    setTimeout(() => {
      const inc = addIncident({
        buildingId: building.id,
        roomId: room ? room.id : null,
        title: title.trim(),
        description: description.trim(),
        category,
        userPriority: priority,
        worldPos: point.worldPos,
        photo: photo ? photo.url : null
      });
      setCreated(inc);
      setSubmitting(false);
      onSubmitted(inc);
    }, 700);
  };

  if (created) {
    return (
      <Sheet index="03" kicker="Confirmación" title="Incidencia enviada" onClose={onClose} size="sheet-sm">
        <div className="success">
          <div className="success-mark" aria-hidden="true">
            <Check size={36} strokeWidth={2.25} />
          </div>
          <h3>Registrada correctamente</h3>
          <div className="success-code">
            <span>{created.code}</span>
            <span>{room ? room.name : 'Planta baja'}</span>
          </div>
          <p className="muted">
            El equipo técnico de {building.name} ya la ve sobre el modelo 3D. Te avisaremos cuando cambie de estado.
          </p>
          <div className="success-actions">
            <button type="button" className="btn" onClick={onShowMine}>
              <ListChecks size={16} strokeWidth={1.75} /> Ver mis incidencias
            </button>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Volver al modelo
            </button>
          </div>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet
      index="02"
      kicker="Nueva incidencia"
      title={room ? `Incidencia en ${room.name}` : 'Nueva incidencia'}
      onClose={onClose}
      size="sheet-tall"
      footer={
        <>
          <span className="foot-meta label">{fmtCoord(point.worldPos)}</span>
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" form="report-form" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Enviando…' : 'Enviar incidencia'}
          </button>
        </>
      }
    >
      <div className="report-grid">
        <form id="report-form" className="report-main" onSubmit={submit} noValidate>
          <section className="sheet-section">
            <h3 className="section-title"><span className="label">01</span>¿Qué ocurre?</h3>
            <div className="choice-grid" role="radiogroup" aria-label="Categoría">
              {CATEGORIES.map((c) => {
                const Icon = CATEGORY_ICONS[c.id];
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={category === c.id}
                    className={`choice ${category === c.id ? 'is-active' : ''}`}
                    onClick={() => setCategory(c.id)}
                  >
                    <Icon size={20} strokeWidth={1.5} />
                    {c.label}
                  </button>
                );
              })}
            </div>
            {touched && !category && <p className="label" style={{ color: 'var(--red)', marginTop: 8 }}>Elige una categoría</p>}
          </section>

          <section className="sheet-section">
            <h3 className="section-title"><span className="label">02</span>Descripción</h3>
            <div className="field">
              <label className="label" htmlFor="rep-title">Título</label>
              <input
                id="rep-title"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Enchufe de la mesa 4 sin corriente"
                maxLength={90}
              />
              {touched && title.trim().length < 3 && <span className="label" style={{ color: 'var(--red)' }}>Escribe un título breve</span>}
            </div>
            <div className="field" style={{ marginTop: 14 }}>
              <label className="label" htmlFor="rep-desc">Detalles (opcional)</label>
              <textarea
                id="rep-desc"
                className="textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Desde cuándo pasa, a qué afecta, cualquier dato útil para el técnico."
                maxLength={600}
              />
            </div>
          </section>

          <section className="sheet-section">
            <h3 className="section-title"><span className="label">03</span>¿Cuánto te afecta?</h3>
            <div className="prio-picker" role="radiogroup" aria-label="Prioridad">
              {['baja', 'media', 'alta'].map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={priority === p}
                  className={priority === p ? 'is-active' : ''}
                  onClick={() => setPriority(p)}
                >
                  <span className="dot" style={{ '--c': PRIORITIES[p].color }} />
                  {PRIORITIES[p].label}
                </button>
              ))}
            </div>
          </section>

          <section className="sheet-section">
            <h3 className="section-title"><span className="label">04</span>Fotografía</h3>
            <label className="photo-drop">
              <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} />
              <span className="photo-thumb">
                {photo ? <img src={photo.url} alt="" /> : <ImagePlus size={22} strokeWidth={1.5} color="#2563EB" />}
              </span>
              <span>
                <strong style={{ display: 'block', fontSize: 13 }}>{photo ? photo.name : 'Añadir foto'}</strong>
                <span className="muted" style={{ fontSize: 12 }}>{photo ? 'Pulsa para cambiarla' : 'Desde la cámara o la galería'}</span>
              </span>
            </label>
          </section>
        </form>

        <aside className="report-aside">
          <div className="loc-card">
            <span className="label">01 / Ubicación detectada</span>
            <dl>
              <dt>Edificio</dt>
              <dd>{building.name}</dd>
              <dt>Planta</dt>
              <dd>Planta baja</dd>
              <dt>Estancia</dt>
              <dd>{room ? `${room.name} · ${room.code}` : 'Zona común'}</dd>
              <dt>Punto</dt>
              <dd className="mono" style={{ fontWeight: 500 }}>{fmtCoord(point.worldPos)}</dd>
            </dl>
            <MiniMap point={point.worldPos} roomId={room && room.id} />
          </div>

          <div className="nearby">
            <span className="label">Ya reportadas aquí</span>
            {nearby.length === 0 ? (
              <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>No hay incidencias abiertas en esta estancia.</p>
            ) : (
              <div style={{ marginTop: 10 }}>
                {nearby.map((n) => (
                  <div key={n.id} className="nearby-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span className="mono label">{n.code}</span>
                      <PriorityTag value={n.userPriority} />
                    </div>
                    <strong>{n.title}</strong>
                    <button
                      type="button"
                      className={`btn btn-sm ${n.hasAffectedMe ? 'btn-ink' : ''}`}
                      onClick={() => {
                        const on = toggleAffected(n.id);
                        addToast(on ? `Sumado a ${n.code}. No hace falta duplicarla.` : `Retirado tu +1 de ${n.code}.`, on ? 'success' : 'info');
                      }}
                    >
                      <Users size={14} strokeWidth={1.75} />
                      {n.hasAffectedMe ? 'Te afecta' : '+1 Me afecta también'} · {n.affectedCount}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </Sheet>
  );
};

// --------------------------------------------------------------------------
// Ficha rápida al pulsar un pin existente
// --------------------------------------------------------------------------
const IncidentQuickView = ({ incident, onClose }) => {
  const { toggleAffected, addToast } = useApp();
  const room = roomById(incident.roomId);
  return (
    <Sheet index={incident.code} kicker={categoryLabel(incident.category)} title={incident.title} onClose={onClose} size="sheet-sm"
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>Cerrar</button>
          <button
            type="button"
            className={`btn ${incident.hasAffectedMe ? 'btn-ink' : 'btn-primary'}`}
            onClick={() => {
              const on = toggleAffected(incident.id);
              addToast(on ? `Sumado a ${incident.code}.` : `Retirado tu +1 de ${incident.code}.`, on ? 'success' : 'info');
            }}
          >
            <Users size={16} strokeWidth={1.75} />
            {incident.hasAffectedMe ? 'Te afecta' : '+1 Me afecta también'}
          </button>
        </>
      }
    >
      <div className="sheet-section">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <StatusTag value={incident.status} />
          <PriorityTag value={incident.userPriority} />
          <span className="tag"><Users size={12} strokeWidth={2} /> {incident.affectedCount} afectados</span>
        </div>
        {incident.description && <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>{incident.description}</p>}
        <dl className="kv" style={{ marginTop: 16 }}>
          <dt>Estancia</dt><dd>{room ? room.name : 'Zona común'}</dd>
          <dt>Reportada</dt><dd>{incident.date}</dd>
        </dl>
      </div>
    </Sheet>
  );
};

// --------------------------------------------------------------------------
// Mis incidencias (lista grande + detalle)
// --------------------------------------------------------------------------
const STEPS = ['abierta', 'en_proceso', 'resuelta'];

const MyIncidents = ({ onClose, onLocate, initialId = null }) => {
  const { incidents, currentUserId, buildingById } = useApp();
  const [tab, setTab] = useState('mine');
  const [openId, setOpenId] = useState(initialId);
  const mine = incidents.filter((i) => i.reporterId === currentUserId);
  const affected = incidents.filter((i) => i.reporterId !== currentUserId && i.hasAffectedMe);
  const list = tab === 'mine' ? mine : affected;
  const current = incidents.find((i) => i.id === openId);

  if (current) {
    const room = roomById(current.roomId);
    const building = buildingById(current.buildingId);
    const stepIndex = STEPS.indexOf(current.status);
    return (
      <Sheet
        index={current.code}
        kicker="Mis incidencias"
        title={current.title}
        onClose={onClose}
        size="sheet-tall"
        footer={
          <>
            <button type="button" className="btn" onClick={() => setOpenId(null)}>
              <ArrowLeft size={16} strokeWidth={1.75} /> Volver a la lista
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onLocate(current)}>
              <Crosshair size={16} strokeWidth={1.75} /> Ver en el modelo
            </button>
          </>
        }
      >
        <div className="sheet-section">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <StatusTag value={current.status} />
            <PriorityTag value={current.userPriority} />
            <span className="tag"><Users size={12} strokeWidth={2} /> {current.affectedCount} afectados</span>
          </div>
          {current.description && <p style={{ margin: '16px 0 0', fontSize: 14, lineHeight: 1.6, maxWidth: 720 }}>{current.description}</p>}
        </div>
        <div className="sheet-section" style={{ paddingTop: 0 }}>
          <dl className="detail-grid">
            <div><dt className="label">Categoría</dt><dd>{categoryLabel(current.category)}</dd></div>
            <div><dt className="label">Edificio</dt><dd>{building ? building.name : '—'}</dd></div>
            <div><dt className="label">Estancia</dt><dd>{room ? room.name : 'Zona común'}</dd></div>
            <div><dt className="label">Fecha</dt><dd>{current.date}</dd></div>
            <div><dt className="label">Punto</dt><dd className="mono" style={{ fontWeight: 500 }}>{current.worldPos ? fmtCoord(current.worldPos) : '—'}</dd></div>
            <div><dt className="label">Código</dt><dd className="mono">{current.code}</dd></div>
          </dl>
        </div>
        {current.photo && (
          <div className="sheet-section">
            <span className="label">Fotografía</span>
            <img src={current.photo} alt="Foto adjunta" style={{ display: 'block', marginTop: 10, maxWidth: '100%', maxHeight: 280, border: '1px solid var(--ink)' }} />
          </div>
        )}
        <div className="sheet-section">
          <h3 className="section-title"><span className="label">—</span>Seguimiento</h3>
          <ol className="timeline">
            {STEPS.map((st, i) => (
              <li key={st} className={i <= stepIndex ? 'is-done' : ''}>
                <span className="tl-dot" />
                <div>
                  <strong>{STATUS[st].label}</strong>
                  <span className="label">{i === 0 ? current.date : i <= stepIndex ? 'Actualizado' : 'Pendiente'}</span>
                  {i === 1 && current.replies.length > 0 && i <= stepIndex + 1 && current.replies.map((r, k) => (
                    <div key={k} className="reply">
                      <strong style={{ fontSize: 12 }}>{r.author} · {r.date}</strong>
                      <div>{r.text}</div>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet index="—" kicker="Seguimiento" title="Mis incidencias" onClose={onClose} size="sheet-tall">
      <div className="sheet-section" style={{ paddingBottom: 14, borderBottom: '1px solid var(--ink)' }}>
        <div className="seg seg-fill" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'mine'} className={tab === 'mine' ? 'is-active' : ''} onClick={() => setTab('mine')}>
            Reportadas · {mine.length}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'affected'} className={tab === 'affected' ? 'is-active' : ''} onClick={() => setTab('affected')}>
            Me afectan · {affected.length}
          </button>
        </div>
      </div>
      {list.length === 0 ? (
        <div className="empty">
          <MapPin size={24} strokeWidth={1.5} color="#2563EB" />
          <strong>Nada por aquí todavía</strong>
          <span className="muted">Pulsa sobre el modelo 3D para reportar una incidencia.</span>
        </div>
      ) : (
        <ul className="inc-list">
          {list.map((i) => (
            <li key={i.id}>
              <button type="button" className="inc-row" onClick={() => setOpenId(i.id)}>
                <span className="inc-row-code">
                  {i.code}
                  <span className="hide-lg" />
                </span>
                <span style={{ minWidth: 0 }}>
                  <span className="inc-row-title">{i.title}</span>
                  <span className="inc-row-desc">{i.description || 'Sin descripción.'}</span>
                </span>
                <span className="inc-row-meta">
                  <StatusTag value={i.status} />
                  <span className="label">{i.date}</span>
                </span>
                <ChevronRight size={18} strokeWidth={1.5} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
};

// --------------------------------------------------------------------------
// Vista principal del usuario: solo el modelo 3D
// --------------------------------------------------------------------------
export const StudentPortal = () => {
  const { incidents, studentBuildingId, buildingById, currentUserId } = useApp();
  const building = buildingById(studentBuildingId) || buildingById('b2');
  const viewer = useRef(null);
  const [compactLogo, setCompactLogo] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [draft, setDraft] = useState(null); // { worldPos, room }
  const [sheetOpen, setSheetOpen] = useState(false);
  const [quickId, setQuickId] = useState(null);
  const [mineOpen, setMineOpen] = useState(false);
  const [mineInitial, setMineInitial] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const buildingIncidents = useMemo(
    () => incidents.filter((i) => i.buildingId === building.id && i.status !== 'resuelta'),
    [incidents, building.id]
  );
  const mineCount = incidents.filter((i) => i.reporterId === currentUserId && i.status !== 'resuelta').length;

  const handleInteract = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      setCompactLogo(true);
    }
  };

  const handlePick = (pick) => {
    if (sheetOpen) return;
    setSelectedId(null);
    setDraft(pick);
    viewer.current && viewer.current.flyTo(pick.worldPos, { distance: 20, duration: 850 });
    // Primero se ve el zoom sobre el punto y después se abre la ventana
    setTimeout(() => setSheetOpen(true), 820);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setDraft(null);
  };

  const nearby = draft
    ? buildingIncidents.filter((i) => draft.room && i.roomId === draft.room.id)
    : [];

  const quick = incidents.find((i) => i.id === quickId);

  return (
    <div className="app">
      <ThreeBimViewer
        ref={viewer}
        incidents={buildingIncidents}
        selectedIncidentId={selectedId}
        onSelectIncident={(inc) => {
          setSelectedId(inc.id);
          viewer.current && viewer.current.flyTo(inc.worldPos, { distance: 24 });
          setQuickId(inc.id);
        }}
        pinColor={(inc) => PRIORITIES[inc.userPriority].color}
        pinLabel={(inc) => inc.num}
        onPick={handlePick}
        rooms={ROOMS}
        tempMarker={draft ? draft.worldPos : null}
        onInteract={handleInteract}
      />

      <LogoTab compact={compactLogo} onToggle={() => setCompactLogo((v) => !v)} />

      <div className="hud-tr">
        <button type="button" className="hud-btn" onClick={() => { setMineInitial(null); setMineOpen(true); }}>
          <ListChecks size={18} strokeWidth={1.75} />
          <span className="hud-btn-text">Mis incidencias</span>
          <span className="count">{mineCount}</span>
        </button>
        <ProfileMenu role="STUDENT" />
      </div>

      <div className="hud-building">
        <span className="label">Edificio {building.code}</span>
        <strong>{building.name}</strong>
      </div>

      {!hasInteracted && !draft && (
        <div className="hud-hint">
          <span className="dot" />
          Toca el punto exacto del modelo donde está el problema
        </div>
      )}

      {sheetOpen && draft && (
        <ReportSheet
          point={draft}
          building={building}
          nearby={nearby}
          onClose={closeSheet}
          onSubmitted={(inc) => setSelectedId(inc.id)}
          onShowMine={() => {
            closeSheet();
            setMineInitial(null);
            setMineOpen(true);
          }}
        />
      )}

      {quick && <IncidentQuickView incident={quick} onClose={() => setQuickId(null)} />}

      {mineOpen && (
        <MyIncidents
          initialId={mineInitial}
          onClose={() => setMineOpen(false)}
          onLocate={(inc) => {
            setMineOpen(false);
            if (inc.buildingId === building.id && inc.worldPos) {
              setSelectedId(inc.id);
              setTimeout(() => viewer.current && viewer.current.flyTo(inc.worldPos, { distance: 22 }), 60);
            }
          }}
        />
      )}
    </div>
  );
};
