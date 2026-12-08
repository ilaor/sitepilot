import React, { useEffect, useMemo, useState } from 'react';
import { Folder, Plus, Search, QrCode, Download, X, ExternalLink, UserCog, FileText, Box, Check, Trash2, Pencil, Building2, HardHat, FolderPlus } from 'lucide-react';
import { useApp, buildingUrl } from '../context/AppContext';
import { ThreeBimViewer } from '../components/ThreeBimViewer';
import { LogoTab, Spinner } from '../components/Logo';
import { Sheet, ProfileMenu } from '../components/ui';
import { ENTITY, PRIORITIES, ALL_FOLDER } from '../data/mockData';
import { useSite } from '../data/sites';
import { downloadBuildingQr, qrDataUrl } from '../lib/qrPdf';
import { PlaquePreview } from '../components/PlaquePreview';
import {
  buildPlaque, disposePlaque, plaqueTo3MF, plaqueToSTLZip, plaqueFileName, saveBytes,
  DEFAULT_PLAQUE, PLAQUE_SIZES, PLAQUE_COLORS
} from '../lib/plaque3d';

// Histórico simulado por edificio (abiertas, resueltas) que se suma a las incidencias vivas
const SEED = {
  b0007: [6, 14], b0008: [2, 11], b0011: [5, 23], b0018: [1, 7], b0019: [2, 9], b0020: [3, 8], b0026: [1, 4],
  b0031: [4, 21], b0034: [3, 12], b0702: [2, 10], b0016: [2, 6], b0039: [7, 24], b0038: [1, 5], b0025: [8, 31],
  b0030: [5, 18], b0041: [2, 9], b0028: [3, 15], b0036: [2, 8], b0027: [0, 2], b0040: [1, 3]
};

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// --------------------------------------------------------------------------
// Formularios
// --------------------------------------------------------------------------
// Selector múltiple de técnicos responsables
const TechPicker = ({ value, onChange }) => {
  const { architects } = useApp();
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div className="pick-list" role="group" aria-label="Técnicos responsables">
      {architects.map((a) => {
        const on = value.includes(a.id);
        return (
          <button key={a.id} type="button" role="checkbox" aria-checked={on} className={`pick ${on ? 'is-on' : ''}`} onClick={() => toggle(a.id)}>
            <span className="pick-box">{on && <Check size={12} strokeWidth={3} />}</span>
            <span className="pick-text">
              <strong>{a.name}</strong>
              <span className="label">{a.role} · {a.college}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
};

const FolderForm = ({ folder = null, buildingCount = 0, onClose }) => {
  const { addFolder, updateFolder, deleteFolder } = useApp();
  const [name, setName] = useState(folder ? folder.name : '');
  const editing = Boolean(folder);
  const changed = name.trim() && (!editing || name.trim() !== folder.name);
  const submit = (e) => {
    e.preventDefault();
    if (!changed) return;
    if (editing) updateFolder(folder.id, name);
    else addFolder(name);
    onClose();
  };
  return (
    <Sheet index={editing ? 'Carpeta' : '+'} kicker={editing ? 'Editar carpeta' : 'Nueva carpeta'} title={editing ? folder.name : 'Crear carpeta'} onClose={onClose} size="sheet-sm"
      footer={
        <>
          {editing && (
            <button
              type="button"
              className="btn btn-quiet foot-left"
              disabled={buildingCount > 0}
              title={buildingCount > 0 ? 'Solo se pueden eliminar carpetas vacías' : 'Eliminar carpeta'}
              onClick={() => { deleteFolder(folder.id); onClose(); }}
            >
              <Trash2 size={15} strokeWidth={1.75} /> Eliminar
            </button>
          )}
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" form="folder-form" className="btn btn-primary" disabled={!changed}>{editing ? 'Guardar' : 'Crear carpeta'}</button>
        </>
      }
    >
      <form id="folder-form" className="sheet-section" onSubmit={submit}>
        <div className="field">
          <label className="label" htmlFor="folder-name">Nombre</label>
          <input id="folder-name" className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Escuela Politécnica" />
        </div>
        {editing && (
          <p className="muted" style={{ fontSize: 12.5, margin: '12px 0 0' }}>
            {buildingCount > 0
              ? `Contiene ${buildingCount} edificio${buildingCount === 1 ? '' : 's'}. Para eliminarla, primero tiene que quedar vacía.`
              : 'La carpeta está vacía: puedes eliminarla.'}
          </p>
        )}
      </form>
    </Sheet>
  );
};

const BuildingForm = ({ folder, onClose }) => {
  const { addBuilding, folders } = useApp();
  const [form, setForm] = useState({ name: '', code: '', use: 'Docente', area: '', floors: 'PB + 1', year: '', folderId: folder ? folder.id : folders[0]?.id || '', modelName: '' });
  const [techs, setTechs] = useState([]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const valid = form.name.trim().length > 1 && form.folderId;
  const target = folders.find((f) => f.id === form.folderId);
  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    addBuilding({ ...form, architectIds: techs });
    onClose();
  };
  return (
    <Sheet index="+" kicker={target ? `Alta en ${target.name}` : 'Alta de edificio'} title="Dar de alta edificio" onClose={onClose}
      footer={<><button type="button" className="btn" onClick={onClose}>Cancelar</button><button type="submit" form="building-form" className="btn btn-primary" disabled={!valid}>Dar de alta</button></>}
    >
      <form id="building-form" onSubmit={submit}>
        <section className="sheet-section">
          <h3 className="section-title"><span className="label">01</span>Identificación</h3>
          <div className="field-row" style={{ gridTemplateColumns: '2fr 1fr' }}>
            <div className="field"><label className="label" htmlFor="bf-name">Nombre del edificio</label><input id="bf-name" className="input" autoFocus value={form.name} onChange={set('name')} placeholder="Ej. Facultad de Ciencias IV" /></div>
            <div className="field"><label className="label" htmlFor="bf-code">Código</label><input id="bf-code" className="input" value={form.code} onChange={set('code')} placeholder="0000" inputMode="numeric" /></div>
          </div>
          <div className="field-row" style={{ marginTop: 14 }}>
            <div className="field">
              <label className="label" htmlFor="bf-use">Uso principal</label>
              <select id="bf-use" className="select" value={form.use} onChange={set('use')}>
                {['Docente', 'Laboratorios', 'Investigación', 'Biblioteca', 'Administrativo', 'Aulario', 'Deportivo'].map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="bf-folder">Carpeta</label>
              <select id="bf-folder" className="select" value={form.folderId} onChange={set('folderId')}>
                {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          </div>
        </section>
        <section className="sheet-section">
          <h3 className="section-title"><span className="label">02</span>Responsables técnicos</h3>
          <TechPicker value={techs} onChange={setTechs} />
          <p className="muted" style={{ fontSize: 12, margin: '8px 0 0' }}>Puedes asignar más de uno. Si falta alguien, dale de alta desde el botón +.</p>
        </section>
        <section className="sheet-section">
          <h3 className="section-title"><span className="label">03</span>Datos físicos</h3>
          <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            <div className="field"><label className="label" htmlFor="bf-area">Superficie (m²)</label><input id="bf-area" className="input" inputMode="numeric" value={form.area} onChange={set('area')} placeholder="0" /></div>
            <div className="field"><label className="label" htmlFor="bf-floors">Plantas</label><input id="bf-floors" className="input" value={form.floors} onChange={set('floors')} /></div>
            <div className="field"><label className="label" htmlFor="bf-year">Año</label><input id="bf-year" className="input" inputMode="numeric" value={form.year} onChange={set('year')} placeholder="2026" /></div>
          </div>
        </section>
        <section className="sheet-section">
          <h3 className="section-title"><span className="label">04</span>Modelo 3D</h3>
          <label className="photo-drop">
            <input type="file" accept=".glb,.gltf,.ifc" onChange={(e) => setForm((f) => ({ ...f, modelName: e.target.files?.[0]?.name || '' }))} />
            <span className="photo-thumb"><span className="mono" style={{ fontSize: 10, color: 'var(--blue)' }}>GLB<br />IFC</span></span>
            <span>
              <strong style={{ display: 'block', fontSize: 13 }}>{form.modelName || 'Subir modelo (opcional)'}</strong>
              <span className="muted" style={{ fontSize: 12 }}>El técnico responsable también podrá subirlo más tarde.</span>
            </span>
          </label>
        </section>
      </form>
    </Sheet>
  );
};

const TECH_ROLES = ['Arquitecto/a', 'Arquitecto/a técnico/a', 'Ingeniero/a de edificación', 'Ingeniero/a técnico/a industrial', 'Técnico/a de mantenimiento'];

const TechForm = ({ folder, onClose }) => {
  const { addArchitect, buildings } = useApp();
  const [form, setForm] = useState({ name: '', role: TECH_ROLES[1], college: '', email: '', phone: '' });
  const [buildingIds, setBuildingIds] = useState([]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const valid = form.name.trim().length > 2;
  const list = folder ? buildings.filter((b) => b.folderId === folder.id) : buildings;
  const toggle = (id) => setBuildingIds((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    addArchitect({ ...form, buildingIds });
    onClose();
  };
  return (
    <Sheet index="+" kicker="Nuevo técnico" title="Dar de alta técnico" onClose={onClose}
      footer={<><button type="button" className="btn" onClick={onClose}>Cancelar</button><button type="submit" form="tech-form" className="btn btn-primary" disabled={!valid}>Dar de alta</button></>}
    >
      <form id="tech-form" onSubmit={submit}>
        <section className="sheet-section">
          <h3 className="section-title"><span className="label">01</span>Datos del técnico</h3>
          <div className="field-row" style={{ gridTemplateColumns: '2fr 1fr' }}>
            <div className="field"><label className="label" htmlFor="tf-name">Nombre y apellidos</label><input id="tf-name" className="input" autoFocus value={form.name} onChange={set('name')} placeholder="Ej. Laura Pastor" /></div>
            <div className="field"><label className="label" htmlFor="tf-college">Nº de colegiado</label><input id="tf-college" className="input" value={form.college} onChange={set('college')} placeholder="COAAT-A-0000" /></div>
          </div>
          <div className="field-row" style={{ marginTop: 14, gridTemplateColumns: '1fr 1fr 1fr' }}>
            <div className="field">
              <label className="label" htmlFor="tf-role">Perfil</label>
              <select id="tf-role" className="select" value={form.role} onChange={set('role')}>
                {TECH_ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="field"><label className="label" htmlFor="tf-email">Correo</label><input id="tf-email" className="input" type="email" value={form.email} onChange={set('email')} placeholder="nombre@ua.es" /></div>
            <div className="field"><label className="label" htmlFor="tf-phone">Teléfono</label><input id="tf-phone" className="input" inputMode="tel" value={form.phone} onChange={set('phone')} placeholder="600 000 000" /></div>
          </div>
        </section>
        <section className="sheet-section">
          <h3 className="section-title"><span className="label">02</span>Edificios asignados{folder ? ` · ${folder.name}` : ''}</h3>
          <div className="pick-list pick-grid" role="group" aria-label="Edificios">
            {list.map((b) => {
              const on = buildingIds.includes(b.id);
              return (
                <button key={b.id} type="button" role="checkbox" aria-checked={on} className={`pick ${on ? 'is-on' : ''}`} onClick={() => toggle(b.id)}>
                  <span className="pick-box">{on && <Check size={12} strokeWidth={3} />}</span>
                  <span className="pick-text"><strong>{b.name}</strong><span className="label">Edificio {b.code}</span></span>
                </button>
              );
            })}
          </div>
          <p className="muted" style={{ fontSize: 12, margin: '8px 0 0' }}>Opcional. Se suma a los responsables que ya tenga cada edificio.</p>
        </section>
      </form>
    </Sheet>
  );
};

const AssignSheet = ({ building, onClose }) => {
  const { assignArchitects } = useApp();
  const [value, setValue] = useState(building.architectIds || []);
  return (
    <Sheet index={building.code} kicker="Responsables técnicos" title={building.name} onClose={onClose} size="sheet-sm"
      footer={
        <>
          <span className="foot-meta label">{value.length} seleccionado{value.length === 1 ? '' : 's'}</span>
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-primary" onClick={() => { assignArchitects(building.id, value); onClose(); }}>Guardar</button>
        </>
      }
    >
      <div className="sheet-section">
        <TechPicker value={value} onChange={setValue} />
      </div>
    </Sheet>
  );
};

// --------------------------------------------------------------------------
// Cartel QR: PDF A5 para imprimir en papel o placa para impresión 3D
// --------------------------------------------------------------------------
const OptionRow = ({ label, value, options, onChange }) => (
  <div className="plaque-opt">
    <span className="label">{label}</span>
    <div className="seg seg-fill">
      {options.map((o) => (
        <button key={String(o.value)} type="button" className={value === o.value ? 'is-active' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  </div>
);

const fmt = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

const PlaquePanel = ({ building, url, opts, setOpts, plaque, error }) => {
  const set = (k) => (v) => setOpts((o) => ({ ...o, [k]: v }));
  const size = PLAQUE_SIZES[opts.size];
  return (
    <div className="plaque">
      <div className="plaque-stage ticks">
        {plaque ? <PlaquePreview plaque={plaque} /> : null}
        {!plaque && !error && <div className="plaque-loading"><Spinner size={28} /><span className="label">Generando placa</span></div>}
        {error && <div className="plaque-loading"><span className="label">No se pudo generar la placa</span></div>}
        <span className="plaque-dims mono">{size.w} × {size.h} × {fmt(opts.thickness + opts.relief)} mm</span>
      </div>
      <div className="plaque-side">
        <OptionRow label="Tamaño" value={opts.size} onChange={set('size')}
          options={[{ value: 'A5', label: 'A5 · 148×210' }, { value: 'A6', label: 'A6 · 105×148' }]} />
        <OptionRow label="Grosor de la base" value={opts.thickness} onChange={set('thickness')}
          options={[3, 4, 5].map((v) => ({ value: v, label: `${v} mm` }))} />
        <OptionRow label="Relieve de QR y textos" value={opts.relief} onChange={set('relief')}
          options={[0.6, 1, 1.5].map((v) => ({ value: v, label: `${fmt(v)} mm` }))} />
        <OptionRow label="Taladros de fijación" value={opts.holes} onChange={set('holes')}
          options={[{ value: true, label: '4 × Ø4,5' }, { value: false, label: 'Sin taladros' }]} />

        <div className="plaque-opt">
          <span className="label">Piezas y filamentos</span>
          <ul className="plaque-parts">
            {Object.values(PLAQUE_COLORS).map((c) => (
              <li key={c.id}>
                <i style={{ background: c.hex }} />
                <strong>{c.name}</strong>
                <span className="mono">{c.filament} · {c.hex}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="plaque-note">
          El 3MF trae las tres piezas ya separadas: en el laminador (Bambu Studio, PrusaSlicer, Orca) solo hay que asignar un filamento a cada una.
          {plaque && <> Módulo del QR: {fmt(plaque.moduleMm)} mm.</>}
        </p>
        <p className="mono plaque-url">{url}</p>
      </div>
    </div>
  );
};

const QrSheet = ({ building, onClose }) => {
  const { addToast } = useApp();
  const url = buildingUrl(building.id);
  const [mode, setMode] = useState('pdf');
  const [qr, setQr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [opts, setOpts] = useState(DEFAULT_PLAQUE);
  const [plaque, setPlaque] = useState(null);
  const [plaqueError, setPlaqueError] = useState(false);
  useEffect(() => { qrDataUrl(url, 600).then(setQr); }, [url]);

  // Generar la placa al entrar en el modo 3D o al cambiar sus opciones
  useEffect(() => {
    if (mode !== '3d') return undefined;
    let cancelled = false;
    setPlaqueError(false);
    buildPlaque(building, url, opts)
      .then((p) => {
        if (cancelled) { disposePlaque(p); return; }
        setPlaque((prev) => {
          if (prev) setTimeout(() => disposePlaque(prev), 0);
          return p;
        });
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setPlaqueError(true);
      });
    return () => { cancelled = true; };
  }, [mode, building, url, opts]);
  const plaqueRef = React.useRef(null);
  plaqueRef.current = plaque;
  useEffect(() => () => disposePlaque(plaqueRef.current), []);

  const downloadPdf = async () => {
    setBusy(true);
    try {
      await downloadBuildingQr(building, url);
      addToast(`Cartel QR de ${building.name} descargado.`, 'success');
    } finally {
      setBusy(false);
    }
  };

  const downloadPlaque = (format) => {
    if (!plaque) return;
    const base = `${plaqueFileName(building)}_${plaque.options.size}`;
    if (format === '3mf') {
      saveBytes(plaqueTo3MF(plaque, `Placa QR ${building.name}`), `${base}.3mf`, 'model/3mf');
    } else {
      saveBytes(plaqueToSTLZip(plaque, base), `${base}_STL.zip`, 'application/zip');
    }
    addToast(`Placa 3D de ${building.name} descargada (${format === '3mf' ? '3MF' : 'STL'}).`, 'success');
  };

  return (
    <Sheet index={building.code} kicker={mode === 'pdf' ? 'Cartel QR · A5' : 'Cartel QR · Placa 3D'} title={building.name} onClose={onClose}
      size={mode === 'pdf' ? 'sheet-sm' : ''}
      footer={mode === 'pdf' ? (
        <>
          <span className="foot-meta label">148 × 210 mm</span>
          <button type="button" className="btn" onClick={onClose}>Cerrar</button>
          <button type="button" className="btn btn-primary" onClick={downloadPdf} disabled={busy}><Download size={16} strokeWidth={1.75} /> {busy ? 'Generando…' : 'Descargar PDF'}</button>
        </>
      ) : (
        <>
          <span className="foot-meta label">{plaque ? `${plaque.triangles.toLocaleString('es-ES')} triángulos` : 'Generando…'}</span>
          <button type="button" className="btn" onClick={() => downloadPlaque('stl')} disabled={!plaque}><Download size={16} strokeWidth={1.75} /> STL por color</button>
          <button type="button" className="btn btn-primary" onClick={() => downloadPlaque('3mf')} disabled={!plaque}><Download size={16} strokeWidth={1.75} /> 3MF multicolor</button>
        </>
      )}
    >
      <div className="sheet-section qr-mode">
        <div className="seg seg-fill">
          <button type="button" className={mode === 'pdf' ? 'is-active' : ''} onClick={() => setMode('pdf')}><FileText size={14} strokeWidth={1.75} /> Cartel PDF</button>
          <button type="button" className={mode === '3d' ? 'is-active' : ''} onClick={() => setMode('3d')}><Box size={14} strokeWidth={1.75} /> Placa 3D</button>
        </div>
      </div>
      {mode === 'pdf' ? (
        <>
          <div className="sheet-section grid-bg" style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="a5">
              <img src="/logo.png" alt="SitePilot" className="a5-logo" />
              <div className="a5-qr ticks">
                {qr ? <img src={qr} alt={`QR a ${url}`} /> : <Spinner size={28} />}
              </div>
              <span className="a5-caption">Escanea y marca la incidencia en el modelo 3D</span>
              <div className="a5-name">
                <strong>{building.name}</strong>
                <span>Edificio {building.code}</span>
              </div>
            </div>
          </div>
          <div className="sheet-section">
            <span className="label">Enlace del QR</span>
            <p className="mono" style={{ margin: '6px 0 0', fontSize: 12, overflowWrap: 'anywhere' }}>{url}</p>
          </div>
        </>
      ) : (
        <div className="sheet-section">
          <PlaquePanel building={building} url={url} opts={opts} setOpts={setOpts} plaque={plaque} error={plaqueError} />
        </div>
      )}
    </Sheet>
  );
};

// --------------------------------------------------------------------------
// Panel de edificio (con visor 3D / 2D)
// --------------------------------------------------------------------------
const BuildingDrawer = ({ building, stats, onClose, onAssign, onQr }) => {
  const { incidents, architectNames, setStudentBuildingId, setCurrentRole } = useApp();
  const [mode, setMode] = useState('3D');
  const site = useSite(building);
  const list = incidents.filter((i) => i.buildingId === building.id && i.status !== 'resuelta');
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={building.name}>
        <header className="sheet-head">
          <div className="sheet-head-text">
            <span className="label">Edificio {building.code} · {building.use}</span>
            <h2>{building.name}</h2>
          </div>
          <button type="button" className="icon-btn is-plain" onClick={onClose} aria-label="Cerrar"><X size={18} strokeWidth={1.75} /></button>
        </header>
        <div className="drawer-stage">
          {site ? (
            <ThreeBimViewer
              site={site}
              incidents={list}
              pinColor={(i) => PRIORITIES[i.userPriority].color}
              rooms={site.rooms}
              viewMode={mode}
              onViewModeChange={setMode}
              allow2D
            />
          ) : (
            <div className="vw-loading"><Spinner size={36} /></div>
          )}
        </div>
        <div className="sheet-body">
          <div className="sheet-section">
            <dl className="detail-grid">
              <div><dt className="label">Responsables</dt><dd>{architectNames(building.architectIds)}</dd></div>
              <div><dt className="label">Incidencias abiertas</dt><dd className="mono">{stats.open}</dd></div>
              <div><dt className="label">Resueltas</dt><dd className="mono">{stats.resolved}</dd></div>
              <div><dt className="label">Superficie</dt><dd>{building.area ? `${building.area.toLocaleString('es-ES')} m²` : '—'}</dd></div>
              <div><dt className="label">Plantas</dt><dd>{building.floors}</dd></div>
              <div><dt className="label">Modelo</dt><dd>{building.model} · {building.modelUpdated}</dd></div>
            </dl>
          </div>
          <div className="sheet-section" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={onAssign}><UserCog size={16} strokeWidth={1.75} /> Responsables</button>
            <button type="button" className="btn" onClick={onQr}><QrCode size={16} strokeWidth={1.75} /> Cartel QR</button>
            <button type="button" className="btn btn-quiet" onClick={() => { setStudentBuildingId(building.id); setCurrentRole('STUDENT'); }}>
              <ExternalLink size={16} strokeWidth={1.75} /> Abrir vista de usuario
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

// --------------------------------------------------------------------------
// Tabla de edificios
// --------------------------------------------------------------------------
const BuildingTable = ({ rows, statsFor, showFolder, folderName, onOpen, onAssign, onQr }) => {
  const { architectNames } = useApp();
  if (!rows.length) {
    return <div className="tbl-wrap"><div className="empty"><strong>Sin edificios</strong><span className="muted">Usa el botón + para dar de alta el primero.</span></div></div>;
  }
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>Código</th>
            <th>Edificio</th>
            {showFolder && <th>Carpeta</th>}
            <th>Responsables</th>
            <th className="num">Abiertas</th>
            <th className="num">Resueltas</th>
            <th>Cartel QR</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => {
            const s = statsFor(b);
            return (
              <tr key={b.id} onClick={() => onOpen(b)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(b)}>
                <td className="code">{b.code}</td>
                <td className="name"><strong>{b.name}</strong><span>{b.use}</span></td>
                {showFolder && <td>{folderName(b.folderId)}</td>}
                <td>
                  <span className="cell-action">
                    <span className="tech-names">{architectNames(b.architectIds)}</span>
                    <button type="button" className="link" onClick={stop(() => onAssign(b))}>Editar</button>
                  </span>
                </td>
                <td className="num" style={{ color: s.open > 5 ? 'var(--red)' : undefined }}>{s.open}</td>
                <td className="num">{s.resolved}</td>
                <td>
                  <button type="button" className="btn btn-sm" onClick={stop(() => onQr(b))}>
                    <QrCode size={14} strokeWidth={1.75} /> PDF / 3D
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

// --------------------------------------------------------------------------
// Vista principal de la entidad
// --------------------------------------------------------------------------
export const EntityDashboard = () => {
  const { folders, buildings, incidents, apiMode } = useApp();
  const [folderId, setFolderId] = useState(null);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null); // { type, building? }
  const [drawerId, setDrawerId] = useState(null);
  const [compactLogo, setCompactLogo] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const addRef = React.useRef(null);

  useEffect(() => {
    if (!addOpen) return undefined;
    const close = (e) => addRef.current && !addRef.current.contains(e.target) && setAddOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [addOpen]);

  const folder = folderId === ALL_FOLDER.id ? ALL_FOLDER : folders.find((f) => f.id === folderId) || null;
  const realFolder = folder && !folder.virtual ? folder : null;
  const folderName = (id) => folders.find((f) => f.id === id)?.name || '—';

  const statsFor = useMemo(() => (b) => {
    const live = incidents.filter((i) => i.buildingId === b.id);
    // El histórico simulado solo se suma en modo demo
    const seed = (!apiMode && SEED[b.id]) || [0, 0];
    return {
      open: seed[0] + live.filter((i) => i.status !== 'resuelta').length,
      resolved: seed[1] + live.filter((i) => i.status === 'resuelta').length
    };
  }, [incidents, apiMode]);

  const q = norm(query.trim());
  const match = (b) => !q || norm(`${b.name} ${b.code} ${b.use}`).includes(q);
  const folderRows = folder ? buildings.filter((b) => (folder.virtual || b.folderId === folder.id) && match(b)) : [];
  const searchFolders = [ALL_FOLDER, ...folders].filter((f) => !q || norm(f.name).includes(q));
  const searchBuildings = q ? buildings.filter(match) : [];

  const drawerBuilding = buildings.find((b) => b.id === drawerId);
  const openModal = (type, building = null, folderItem = null) => setModal({ type, building, folder: folderItem });

  return (
    <div className="app ent">
      <header className={`topbar ${compactLogo ? 'has-compact-logo' : ''}`}>
        <label className="search">
          <Search size={15} strokeWidth={1.75} />
          <span className="sr-only">Buscar</span>
          <input
            className="input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={folder ? `Buscar en ${folder.name}` : 'Buscar carpetas o edificios'}
          />
        </label>
        <div className="topbar-spacer" />
        <ProfileMenu role="ENTITY" />
      </header>

      <LogoTab compact={compactLogo} onToggle={() => setCompactLogo((v) => !v)} />

      <main className="ent-main" onScroll={(e) => setCompactLogo(e.currentTarget.scrollTop > 24)}>
        <div className="ent-inner">
          <div className="ent-head">
            <div>
              <nav className="crumbs" aria-label="Ruta">
                {folder ? (
                  <>
                    <button type="button" onClick={() => { setFolderId(null); setQuery(''); }}>{ENTITY.name}</button>
                    <span className="sep">/</span>
                    <span className="current">{folder.name}</span>
                  </>
                ) : (
                  <span className="current">{ENTITY.name}</span>
                )}
              </nav>
              <h1>{folder ? folder.name : <>Cartera de <em>edificios</em></>}</h1>
            </div>
            <div className="add-wrap" ref={addRef}>
              <button
                type="button"
                className={`add-btn ${addOpen ? 'is-open' : ''}`}
                onClick={() => setAddOpen((v) => !v)}
                aria-expanded={addOpen}
                aria-haspopup="menu"
                aria-label="Dar de alta"
                title="Dar de alta"
              >
                <Plus size={22} strokeWidth={1.75} />
              </button>
              {addOpen && (
                <div className="add-menu" role="menu">
                  <button type="button" role="menuitem" onClick={() => { setAddOpen(false); openModal('building'); }}>
                    <Building2 size={16} strokeWidth={1.75} /> Dar de alta edificio
                  </button>
                  <button type="button" role="menuitem" onClick={() => { setAddOpen(false); openModal('tech'); }}>
                    <HardHat size={16} strokeWidth={1.75} /> Dar de alta técnico
                  </button>
                  {!folder && (
                    <button type="button" role="menuitem" onClick={() => { setAddOpen(false); openModal('folder'); }}>
                      <FolderPlus size={16} strokeWidth={1.75} /> Nueva carpeta
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {!folder && (
            <>
              {searchFolders.length > 0 && (
                <div className="folders">
                  {searchFolders.map((f) => {
                    const inFolder = f.virtual ? buildings : buildings.filter((b) => b.folderId === f.id);
                    return (
                      <div key={f.id} className={`folder-wrap ${f.virtual ? 'is-all' : ''}`}>
                        <button type="button" className="folder" onClick={() => { setFolderId(f.id); setQuery(''); }}>
                          <Folder className="folder-icon" size={44} strokeWidth={1.25} />
                          <span className="folder-name">{f.name}</span>
                          <span className="folder-meta">
                            <span>{inFolder.length} edificio{inFolder.length === 1 ? '' : 's'}</span>
                          </span>
                        </button>
                        {!f.virtual && (
                          <button type="button" className="folder-edit" onClick={() => openModal('editFolder', null, f)} aria-label={`Editar carpeta ${f.name}`} title="Editar carpeta">
                            <Pencil size={14} strokeWidth={1.75} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {q && (
                <div style={{ marginTop: 28 }}>
                  <span className="label" style={{ display: 'block', marginBottom: 10 }}>Edificios · {searchBuildings.length} resultado{searchBuildings.length === 1 ? '' : 's'}</span>
                  <BuildingTable rows={searchBuildings} statsFor={statsFor} showFolder folderName={folderName}
                    onOpen={(b) => setDrawerId(b.id)} onAssign={(b) => openModal('assign', b)} onQr={(b) => openModal('qr', b)} />
                </div>
              )}
            </>
          )}

          {folder && (
            <BuildingTable rows={folderRows} statsFor={statsFor} showFolder={folder.virtual} folderName={folderName}
              onOpen={(b) => setDrawerId(b.id)} onAssign={(b) => openModal('assign', b)} onQr={(b) => openModal('qr', b)} />
          )}
        </div>
      </main>

      {drawerBuilding && (
        <BuildingDrawer
          building={drawerBuilding}
          stats={statsFor(drawerBuilding)}
          onClose={() => setDrawerId(null)}
          onAssign={() => openModal('assign', drawerBuilding)}
          onQr={() => openModal('qr', drawerBuilding)}
        />
      )}

      {modal?.type === 'folder' && <FolderForm onClose={() => setModal(null)} />}
      {modal?.type === 'editFolder' && modal.folder && (
        <FolderForm folder={modal.folder} buildingCount={buildings.filter((b) => b.folderId === modal.folder.id).length} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'building' && <BuildingForm folder={realFolder} onClose={() => setModal(null)} />}
      {modal?.type === 'tech' && <TechForm folder={realFolder} onClose={() => setModal(null)} />}
      {modal?.type === 'assign' && <AssignSheet building={modal.building} onClose={() => setModal(null)} />}
      {modal?.type === 'qr' && <QrSheet building={modal.building} onClose={() => setModal(null)} />}
    </div>
  );
};
