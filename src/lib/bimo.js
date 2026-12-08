// BIMO (Dialogflow Messenger) adaptado al sistema visual de SitePilot.
//
// <df-messenger> vive en index.html y dibuja todo dentro de shadow DOM, así que
// el CSS de la app no le llega. Aquí se le inyecta una hoja propia en cada
// shadow root (también en los que crea al pintar mensajes nuevos):
//  · botón cuadrado de 40 px, blanco con línea de tinta, sin sombra;
//  · posición desde variables CSS (--bimo-right / --bimo-bottom) que fija
//    sitepilot.css, para que no tape los controles del visor;
//  · sin la burbuja de bienvenida que se abría sola encima del modelo;
//  · ventana de chat rectangular, sin sombras ni esquinas redondeadas.
// Mientras hay una ventana, panel o la intro abiertos, sitepilot.css lo oculta.

const ROOT_CSS = `
  .df-messenger-wrapper {
    right: var(--bimo-right, 16px) !important;
    bottom: var(--bimo-bottom, 16px) !important;
    background: transparent !important;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif !important;
  }
  button#widgetIcon {
    width: 40px !important;
    height: 40px !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: #ffffff !important;
    border: 1px solid #0f172a !important;
    transition: background .15s;
  }
  button#widgetIcon:hover { background: #f8fafc !important; }
  button#widgetIcon .df-chat-icon {
    width: 28px !important;
    height: 28px !important;
    left: 5px !important;
    top: 5px !important;
  }
  button#widgetIcon div #closeSvg {
    fill: #0f172a !important;
    left: 7px !important;
    top: 7px !important;
  }
  button#widgetIcon:focus-visible::after {
    border-radius: 0 !important;
    width: 44px !important;
    height: 44px !important;
    left: -5px !important;
    top: -5px !important;
  }
  @media screen and (max-width: 500px) {
    .minimized #widgetIcon { display: block !important; visibility: visible !important; }
  }
`;

const CHAT_CSS = `
  .chat-wrapper {
    border-radius: 0 !important;
    box-shadow: none !important;
    border: 1px solid #0f172a;
    right: var(--bimo-right, 16px) !important;
    bottom: calc(var(--bimo-bottom, 16px) + 48px) !important;
    width: 360px !important;
  }
  .chat-wrapper.chat-open:not(.chat-min) {
    height: min(560px, calc(100dvh - var(--bimo-bottom, 16px) - 48px - 72px)) !important;
  }
  /* La vista previa de bienvenida se abría sola encima del modelo */
  .chat-wrapper.chat-min { display: none !important; }
  @media screen and (max-width: 500px) {
    .chat-wrapper { right: 0 !important; bottom: 0 !important; width: 100% !important; border: 0; }
    .chat-wrapper.chat-open:not(.chat-min) { height: 100% !important; }
  }
`;

// Resto de piezas internas (barra de título, mensajes, campo de texto)
const DEEP_CSS = `
  *, *::before, *::after { border-radius: 0 !important; box-shadow: none !important; }
  .title-wrapper h2, #dfTitlebar {
    font-family: 'JetBrains Mono', ui-monospace, monospace !important;
    font-size: 12px !important;
    letter-spacing: .14em !important;
    font-weight: 600 !important;
  }
  .message, .message-list-wrapper, input, textarea, button, .chips-wrapper, .df-chips-wrapper a {
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif !important;
  }
`;

const sheets = new Map();
function sheet(css) {
  if (!sheets.has(css)) {
    const s = new CSSStyleSheet();
    s.replaceSync(css);
    sheets.set(css, s);
  }
  return sheets.get(css);
}

const observed = new WeakSet();

function adopt(root, css) {
  const s = sheet(css);
  if (!root.adoptedStyleSheets.includes(s)) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, s];
  }
}

function styleTree(root, isTop) {
  if (isTop) adopt(root, ROOT_CSS);
  adopt(root, DEEP_CSS);
  root.querySelectorAll('*').forEach((el) => {
    if (!el.shadowRoot) return;
    if (el.localName === 'df-messenger-chat') adopt(el.shadowRoot, CHAT_CSS);
    styleTree(el.shadowRoot, false);
    watch(el.shadowRoot);
  });
}

let pending = 0;
function restyle() {
  if (pending) return;
  pending = requestAnimationFrame(() => {
    pending = 0;
    syncOpen();
    const host = document.querySelector('df-messenger');
    if (host && host.shadowRoot) styleTree(host.shadowRoot, true);
  });
}

// Marca <html class="bimo-open"> mientras el chat está desplegado (para
// apartar el selector de demo, que en móvil taparía el campo de texto)
function syncOpen() {
  const host = document.querySelector('df-messenger');
  const w = host && host.shadowRoot && host.shadowRoot.querySelector('.df-messenger-wrapper');
  document.documentElement.classList.toggle('bimo-open', !!(w && w.classList.contains('expanded')));
}

function watch(root) {
  if (observed.has(root)) return;
  observed.add(root);
  new MutationObserver(restyle).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}

export function setupBimo() {
  const host = document.querySelector('df-messenger');
  if (!host || typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in Document.prototype)) return;

  document.documentElement.classList.add('has-bimo');

  const start = () => {
    if (!host.shadowRoot) return false;
    styleTree(host.shadowRoot, true);
    watch(host.shadowRoot);
    return true;
  };

  host.addEventListener('df-messenger-loaded', () => start());
  // Por si el evento ya pasó o el script tarda en definir el elemento
  if (!start()) {
    let tries = 0;
    const t = setInterval(() => {
      if (start() || ++tries > 60) clearInterval(t);
    }, 250);
  }
}
