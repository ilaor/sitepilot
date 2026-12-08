import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Settings, Check, Info, AlertTriangle, LogIn, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRIORITIES, STATUS, USER_PROFILES } from '../data/mockData';

// --------------------------------------------------------------------------
// Ventana modal grande (en móvil ocupa toda la pantalla)
// --------------------------------------------------------------------------
export const Sheet = ({ index, kicker, title, onClose, size = '', children, footer, labelledBy = 'sheet-title' }) => {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.activeElement;
    ref.current && ref.current.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      prev && prev.focus && prev.focus();
    };
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div ref={ref} className={`sheet ${size}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}>
        <header className="sheet-head">
          <div className="sheet-head-text">
            {(index || kicker) && (
              <span className="label">
                {index && <>{index} / </>}
                {kicker}
              </span>
            )}
            <h2 id={labelledBy}>{title}</h2>
          </div>
          {onClose && (
            <button type="button" className="icon-btn is-plain" onClick={onClose} aria-label="Cerrar">
              <X size={18} strokeWidth={1.75} />
            </button>
          )}
        </header>
        <div className="sheet-body">{children}</div>
        {footer && <footer className="sheet-foot">{footer}</footer>}
      </div>
    </div>
  );
};

// --------------------------------------------------------------------------
// Perfil: avatar que despliega hacia abajo los iconos (ajustes)
// --------------------------------------------------------------------------
// --------------------------------------------------------------------------
// Inicio de sesión (entidad y técnicos). Sin sesión, la app sigue en modo demo.
// --------------------------------------------------------------------------
export const LoginSheet = ({ onClose }) => {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      onClose();
    } catch (err) {
      setError(err.message || 'No se ha podido iniciar sesión.');
      setBusy(false);
    }
  };
  // En portal: el selector de demo se oculta cuando hay una ventana abierta
  return createPortal(
    <Sheet index="00" kicker="Acceso" title="Iniciar sesión" size="sheet-sm" onClose={onClose}
      footer={<><button type="button" className="btn" onClick={onClose}>Seguir en modo demo</button><button type="submit" form="login-form" className="btn btn-primary" disabled={busy || !email || !password}>{busy ? 'Entrando…' : 'Entrar'}</button></>}
    >
      <form id="login-form" onSubmit={submit} className="sheet-section">
        <p className="muted" style={{ margin: '0 0 14px', fontSize: 13 }}>Acceso para la entidad y los técnicos responsables. Los usuarios que llegan por el QR no necesitan cuenta.</p>
        <div className="field"><label className="label" htmlFor="lg-email">Correo</label><input id="lg-email" className="input" type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="field" style={{ marginTop: 14 }}><label className="label" htmlFor="lg-pass">Contraseña</label><input id="lg-pass" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <p role="alert" className="form-error">{error}</p>}
      </form>
    </Sheet>,
    document.body
  );
};

export const ProfileMenu = ({ role }) => {
  const { addToast, apiMode, user, logout } = useApp();
  const base = USER_PROFILES[role];
  const profile = apiMode && user ? { ...base, name: user.nombre, detail: role === 'ENTITY' ? 'Entidad · sesión iniciada' : 'Técnico · sesión iniciada' } : base;
  const [open, setOpen] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const canLogin = role !== 'STUDENT';
  const wrap = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => wrap.current && !wrap.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  return (
    <div className="profile" ref={wrap} onPointerEnter={() => setShowCard(true)} onPointerLeave={() => setShowCard(false)}>
      <button
        type="button"
        className={`avatar-btn ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Perfil de ${profile.name}`}
      >
        <img src={profile.avatar} alt="" />
      </button>
      {showCard && !open && (
        <div className="profile-card" role="tooltip">
          <strong>{profile.name}</strong>
          <span className="label">{profile.detail}</span>
        </div>
      )}
      {open && (
        <div className="profile-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            className="tool-btn"
            onClick={() => {
              setOpen(false);
              addToast('Los ajustes estarán disponibles próximamente.', 'info');
            }}
          >
            <Settings size={18} strokeWidth={1.75} />
            <span className="menu-label">Ajustes</span>
          </button>
          {canLogin && (
            <button
              type="button"
              role="menuitem"
              className="tool-btn"
              onClick={() => {
                setOpen(false);
                if (apiMode) logout();
                else setLoginOpen(true);
              }}
            >
              {apiMode ? <LogOut size={18} strokeWidth={1.75} /> : <LogIn size={18} strokeWidth={1.75} />}
              <span className="menu-label">{apiMode ? 'Cerrar sesión' : 'Iniciar sesión'}</span>
            </button>
          )}
        </div>
      )}
      {loginOpen && <LoginSheet onClose={() => setLoginOpen(false)} />}
    </div>
  );
};

// --------------------------------------------------------------------------
// Etiquetas
// --------------------------------------------------------------------------
export const PriorityTag = ({ value, solid = false }) => {
  const p = PRIORITIES[value] || PRIORITIES.media;
  return (
    <span className={`tag ${solid ? 'tag-solid' : ''}`} style={{ '--c': p.color }}>
      {!solid && <span className="dot" style={{ '--c': p.color }} />}
      {p.label}
    </span>
  );
};

export const StatusTag = ({ value }) => {
  const s = STATUS[value] || STATUS.abierta;
  return (
    <span className="tag" style={{ '--c': s.color }}>
      <span className="dot" style={{ '--c': s.color }} />
      {s.label}
    </span>
  );
};

export const Semaforo = ({ value }) => {
  const level = (PRIORITIES[value] || PRIORITIES.media).level;
  return (
    <span className="semaforo" aria-label={`Prioridad ${value}`}>
      <i className={level === 1 ? 'on' : ''} style={{ '--c': PRIORITIES.baja.color }} />
      <i className={level === 2 ? 'on' : ''} style={{ '--c': PRIORITIES.media.color }} />
      <i className={level === 3 ? 'on' : ''} style={{ '--c': PRIORITIES.alta.color }} />
    </span>
  );
};

// --------------------------------------------------------------------------
// Avisos
// --------------------------------------------------------------------------
const TONES = {
  success: { c: '#10B981', Icon: Check },
  info: { c: '#2563EB', Icon: Info },
  warning: { c: '#F59E0B', Icon: AlertTriangle }
};

export const ToastStack = () => {
  const { toasts } = useApp();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => {
        const tone = TONES[t.tone] || TONES.info;
        return (
          <div key={t.id} className="toast" style={{ '--c': tone.c }}>
            <tone.Icon size={16} strokeWidth={2} color={tone.c} />
            <p>{t.message}</p>
          </div>
        );
      })}
    </div>
  );
};

// --------------------------------------------------------------------------
// Selector de rol (solo para la demo)
// --------------------------------------------------------------------------
const ROLES = [
  { id: 'ENTITY', label: 'Entidad' },
  { id: 'ARCHITECT', label: 'Arquitecto' },
  { id: 'STUDENT', label: 'Usuario' }
];

export const DemoSwitch = () => {
  const { currentRole, setCurrentRole, resetDemo, apiMode } = useApp();
  const [open, setOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  if (apiMode) return null;
  return (
    <div className="demo-switch" aria-label="Cambiar vista de demo">
      <button type="button" className="demo-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        Demo {open ? '−' : '+'}
      </button>
      {open &&
        ROLES.map((r) => (
          <button
            key={r.id}
            type="button"
            className={currentRole === r.id ? 'is-active' : ''}
            onClick={() => setCurrentRole(r.id)}
          >
            {r.label}
          </button>
        ))}
      {open && (
        <button type="button" onClick={resetDemo} title="Restablecer datos">
          Reset
        </button>
      )}
      {open && (
        <button type="button" onClick={() => setLoginOpen(true)} title="Entrar con una cuenta real">
          Acceder
        </button>
      )}
      {loginOpen && <LoginSheet onClose={() => setLoginOpen(false)} />}
    </div>
  );
};
