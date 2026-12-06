import React, { useEffect, useState } from 'react';
import { subscribeModel } from '../lib/modelCache';

// Isotipo SitePilot (galón geométrico) vectorizado desde favicon.png
export const ChevronMark = ({ size = 20, color = '#0F172A', className = '', style }) => (
  <svg
    className={className}
    style={style}
    width={size}
    height={size * (1180 / 1320)}
    viewBox="40 110 1320 1180"
    aria-hidden="true"
  >
    <polygon points="451,115 1353,115 944,700 1346,1283 445,1283 46,700" fill={color} />
  </svg>
);

// Preloader: el favicon girando. Se usa en cualquier carga de la app.
export const Spinner = ({ size = 28, label }) => (
  <span className="spinner" role="status" aria-live="polite">
    <ChevronMark size={size} className="spinner-mark" />
    {label && <span className="spinner-label mono">{label}</span>}
  </span>
);

/**
 * Intro de marca: el galón entra girando, se desplaza a la izquierda y
 * descubre el wordmark (misma secuencia que el logo animado de referencia).
 * Permanece hasta que el modelo 3D está cargado (si la vista lo necesita)
 * y después se desvanece.
 */
export const LogoIntro = ({ waitForModel = true, minDuration = 2300, onDone }) => {
  const [progress, setProgress] = useState(0);
  const [modelReady, setModelReady] = useState(!waitForModel);
  const [timeReady, setTimeReady] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimeReady(true), minDuration);
    return () => clearTimeout(t);
  }, [minDuration]);

  useEffect(() => {
    if (!waitForModel) return undefined;
    return subscribeModel(({ progress: p, loaded }) => {
      setProgress(p);
      if (loaded) setModelReady(true);
    });
  }, [waitForModel]);

  useEffect(() => {
    if (modelReady && timeReady) setLeaving(true);
  }, [modelReady, timeReady]);

  const doneRef = React.useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (!leaving) return undefined;
    const t = setTimeout(() => doneRef.current && doneRef.current(), 520);
    return () => clearTimeout(t);
  }, [leaving]);

  return (
    <div className={`intro ${leaving ? 'is-leaving' : ''}`} aria-label="Cargando SitePilot">
      <div className="intro-stage">
        <img src="/logo.png" alt="SitePilot" className="intro-logo" draggable="false" />
      </div>
      <div className="intro-meta mono">
        {waitForModel ? (
          <>
            <span>CARGANDO MODELO 3D</span>
            <span className="intro-bar"><span style={{ width: `${progress}%` }} /></span>
            <span>{String(progress).padStart(3, '0')}%</span>
          </>
        ) : (
          <span>INICIANDO</span>
        )}
      </div>
    </div>
  );
};

/**
 * Pestaña de marca que cuelga de la esquina superior izquierda.
 * Completa (wordmark) hasta que el usuario interactúa; después queda solo el isotipo.
 * Pulsarla alterna entre ambos estados.
 */
export const LogoTab = ({ compact = false, onToggle }) => (
  <button
    type="button"
    className={`logo-tab ${compact ? 'is-compact' : ''}`}
    onClick={onToggle}
    aria-label="SitePilot"
  >
    <span className="logo-tab-full">
      <img src="/logo.png" alt="SitePilot" draggable="false" />
    </span>
    <span className="logo-tab-mark">
      <ChevronMark size={20} />
    </span>
  </button>
);
