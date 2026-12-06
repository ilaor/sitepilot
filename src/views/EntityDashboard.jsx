import React, { useEffect, useMemo, useState } from 'react';
import { Folder, Plus, Search, QrCode, Download, X, ExternalLink, UserCog } from 'lucide-react';
import { useApp, buildingUrl } from '../context/AppContext';
import { ThreeBimViewer } from '../components/ThreeBimViewer';
import { LogoTab, Spinner } from '../components/Logo';
import { Sheet, ProfileMenu } from '../components/ui';
import { ENTITY, PRIORITIES } from '../data/mockData';
import { ROOMS } from '../data/rooms';
import { downloadBuildingQr, qrDataUrl } from '../lib/qrPdf';

// Histórico simulado por edificio (abiertas, resueltas) que se suma a las incidencias vivas
const SEED = { b4: [6, 14], b7: [2, 11], b8: [3, 9], b3: [5, 18], b6: [8, 19], b9: [4, 21], b5: [4, 15], b1: [7, 24], b10: [1, 6] };

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// --------------------------------------------------------------------------
// Formularios
// --------------------------------------------------------------------------
const FolderForm = ({ onClose }) => {
  const { addFolder } = useApp();
  const [name, setName] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addFolder(name);
    onClose();
  };
  return (
    <Sheet index="+" kicker="Nueva carpeta" title="Crear carpeta" onClose={onClose} size="sheet-sm"
      footer={<><button type="button" className="btn" onClick={onClose}>Cancelar</button><button type="submit" form="folder-form" className="btn btn-primary" disabled={!name.trim()}>Crear carpeta</button></>}
    >
      <form id="folder-form" className="sheet-section" onSubmit={submit}>
        <div className="field">
          <label className="label" htmlFor="folder-name">Nombre</label>
          <input id="folder-name" className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Escuela Politécnica" />
        </div>
      </form>
    </Sheet>
  );
};

const BuildingForm = ({ folder, onClose }) => {
  const { addBuilding, architects } = useApp();
  const [form, setForm] = useState({ name: '', code: '', use: 'Docente', area: '', floors: 'PB + 1', year: '', architectId: '', modelName: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const valid = form.name.trim().length > 1;
  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    addBuilding({ ...form, folderId: folder.id, architectId: form.architectId || null });
    onClose();
  };
  return (
    <Sheet index="+" kicker={`Alta en ${folder.name}`} title="Dar de alta edificio" onClose={onClose}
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
              <label className="label" htmlFor="bf-arch">Responsable técnico</label>
              <select id="bf-arch" className="select" value={form.architectId} onChange={set('architectId')}>
                <option value="">Sin asignar</option>
                {architects.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.role}</option>)}
              </select>
            </div>
          </div>
        </section>
        <section className="sheet-section">
          <h3 className="section-title"><span className="label">02</span>Datos físicos</h3>
          <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            <div className="field"><label className="label" htmlFor="bf-area">Superficie (m²)</label><input id="bf-area" className="input" inputMode="numeric" value={form.area} onChange={set('area')} placeholder="0" /></div>
            <div className="field"><label className="label" htmlFor="bf-floors">Plantas</label><input id="bf-floors" className="input" value={form.floors} onChange={set('floors')} /></div>
            <div className="field"><label className="label" htmlFor="bf-year">Año</label><input id="bf-year" className="input" inputMode="numeric" value={form.year} onChange={set('year')} placeholder="2026" /></div>
          </div>
        </section>
        <section className="sheet-section">
          <h3 className="section-title"><span className="label">03</span>Modelo 3D</h3>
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

const AssignSheet = ({ building, onClose }) => {
  const { architects, assignArchitect } = useApp();
  const [value, setValue] = useState(building.architectId || '');
  return (
    <Sheet index={building.code} kicker="Responsable técnico" title={building.name} onClose={onClose} size="sheet-sm"
      footer={<><button type="button" className="btn" onClick={onClose}>Cancelar</button><button type="button" className="btn btn-primary" disabled={!value} onClick={() => { assignArchitect(building.id, value); onClose(); }}>Asignar</button></>}
    >
      <div className="sheet-section" role="radiogroup" aria-label="Arquitectos">
        {architects.map((a) => (
          <button key={a.id} type="button" role="radio" aria-checked={value === a.id}
            className={`choice ${value === a.id ? 'is-active' : ''}`}
            style={{ width: '100%', minHeight: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}
            onClick={() => setValue(a.id)}
          >
            <span>{a.name}<span className="label" style={{ display: 'block', color: 'inherit', opacity: 0.75, marginTop: 2 }}>{a.role} · {a.college}</span></span>
          </button>
        ))}
      </div>
    </Sheet>
  );
};

// --------------------------------------------------------------------------
// Vista previa del cartel QR (A5)
// --------------------------------------------------------------------------
const QrSheet = ({ building, onClose }) => {
  const { addToast } = useApp();
  const url = buildingUrl(building.id);
  const [qr, setQr] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { qrDataUrl(url, 600).then(setQr); }, [url]);

  const download = async () => {
    setBusy(true);
    try {
      await downloadBuildingQr(building, url);
      addToast(`Cartel QR de ${building.name} descargado.`, 'success');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet index={building.code} kicker="Cartel QR · A5" title={building.name} onClose={onClose} size="sheet-sm"
      footer={
        <>
          <span className="foot-meta label">148 × 210 mm</span>
          <button type="button" className="btn" onClick={onClose}>Cerrar</button>
          <button type="button" className="btn btn-primary" onClick={download} disabled={busy}><Download size={16} strokeWidth={1.75} /> {busy ? 'Generando…' : 'Descargar PDF'}</button>
        </>
      }
    >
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
    </Sheet>
  );
};

// --------------------------------------------------------------------------
// Panel de edificio (con visor 3D / 2D)
// --------------------------------------------------------------------------
const BuildingDrawer = ({ building, stats, onClose, onAssign, onQr }) => {
  const { incidents, architectName, setStudentBuildingId, setCurrentRole } = useApp();
  const [mode, setMode] = useState('3D');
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
          <ThreeBimViewer
            incidents={list}
            pinColor={(i) => PRIORITIES[i.userPriority].color}
            rooms={ROOMS}
            viewMode={mode}
            onViewModeChange={setMode}
            allow2D
          />
        </div>
        <div className="sheet-body">
          <div className="sheet-section">
            <dl className="detail-grid">
              <div><dt className="label">Responsable</dt><dd>{architectName(building.architectId)}</dd></div>
              <div><dt className="label">Incidencias abiertas</dt><dd className="mono">{stats.open}</dd></div>
              <div><dt className="label">Resueltas</dt><dd className="mono">{stats.resolved}</dd></div>
              <div><dt className="label">Superficie</dt><dd>{building.area ? `${building.area.toLocaleString('es-ES')} m²` : '—'}</dd></div>
              <div><dt className="label">Plantas</dt><dd>{building.floors}</dd></div>
              <div><dt className="label">Modelo</dt><dd>{building.model} · {building.modelUpdated}</dd></div>
            </dl>
          </div>
          <div className="sheet-section" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={onAssign}><UserCog size={16} strokeWidth={1.75} /> Cambiar responsable</button>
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
  const { architectName } = useApp();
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
            <th>Responsable</th>
            <th className="num">Abiertas</th>
            <th className="num">Resueltas</th>
            <th>Estado</th>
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
                    {architectName(b.architectId)}
                    <button type="button" className="link" onClick={stop(() => onAssign(b))}>Cambiar</button>
                  </span>
                </td>
                <td className="num" style={{ color: s.open > 5 ? 'var(--red)' : undefined }}>{s.open}</td>
                <td className="num">{s.resolved}</td>
                <td>
                  <span className="tag" style={{ '--c': b.status === 'Operativo' ? 'var(--green)' : 'var(--amber)' }}>
                    <span className="dot" style={{ '--c': b.status === 'Operativo' ? 'var(--green)' : 'var(--amber)' }} />{b.status}
                  </span>
                </td>
                <td>
                  <button type="button" className="btn btn-sm" onClick={stop(() => onQr(b))}>
                    <QrCode size={14} strokeWidth={1.75} /> PDF A5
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
  const { folders, buildings, incidents } = useApp();
  const [folderId, setFolderId] = useState(null);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null); // { type, building? }
  const [drawerId, setDrawerId] = useState(null);
  const [compactLogo, setCompactLogo] = useState(false);

  const folder = folders.find((f) => f.id === folderId) || null;
  const folderName = (id) => folders.find((f) => f.id === id)?.name || '—';

  const statsFor = useMemo(() => (b) => {
    const live = incidents.filter((i) => i.buildingId === b.id);
    const seed = SEED[b.id] || [0, 0];
    return {
      open: seed[0] + live.filter((i) => i.status !== 'resuelta').length,
      resolved: seed[1] + live.filter((i) => i.status === 'resuelta').length
    };
  }, [incidents]);

  const q = norm(query.trim());
  const match = (b) => !q || norm(`${b.name} ${b.code} ${b.use}`).includes(q);
  const folderRows = folder ? buildings.filter((b) => b.folderId === folder.id && match(b)) : [];
  const searchFolders = folders.filter((f) => !q || norm(f.name).includes(q));
  const searchBuildings = q ? buildings.filter(match) : [];

  const drawerBuilding = buildings.find((b) => b.id === drawerId);
  const openModal = (type, building) => setModal({ type, building });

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
            <button
              type="button"
              className="add-btn"
              onClick={() => openModal(folder ? 'building' : 'folder')}
              aria-label={folder ? 'Dar de alta edificio' : 'Crear carpeta'}
              title={folder ? 'Dar de alta edificio' : 'Crear carpeta'}
            >
              <Plus size={22} strokeWidth={1.75} />
            </button>
          </div>

          {!folder && (
            <>
              {searchFolders.length > 0 && (
                <div className="folders">
                  {searchFolders.map((f, idx) => {
                    const inFolder = buildings.filter((b) => b.folderId === f.id);
                    const open = inFolder.reduce((sum, b) => sum + statsFor(b).open, 0);
                    return (
                      <button key={f.id} type="button" className="folder" onClick={() => { setFolderId(f.id); setQuery(''); }}>
                        <span className="folder-index">{String(idx + 1).padStart(2, '0')}</span>
                        <Folder className="folder-icon" size={44} strokeWidth={1.25} />
                        <span className="folder-name">{f.name}</span>
                        <span className="folder-meta">
                          <span>{inFolder.length} edificio{inFolder.length === 1 ? '' : 's'}</span>
                          <span style={{ color: open ? 'var(--red)' : undefined }}>{open} abiertas</span>
                        </span>
                      </button>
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
            <BuildingTable rows={folderRows} statsFor={statsFor} folderName={folderName}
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
      {modal?.type === 'building' && folder && <BuildingForm folder={folder} onClose={() => setModal(null)} />}
      {modal?.type === 'assign' && <AssignSheet building={modal.building} onClose={() => setModal(null)} />}
      {modal?.type === 'qr' && <QrSheet building={modal.building} onClose={() => setModal(null)} />}
    </div>
  );
};
