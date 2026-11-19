import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ThreeBimViewer } from '../components/ThreeBimViewer';

export const StudentPortal = () => {
  const {
    activeBuilding,
    incidents,
    addIncident,
    addToast
  } = useApp();

  // Modal / Drawer de Mis Incidencias
  const [isMyIncidentsOpen, setIsMyIncidentsOpen] = useState(false);

  // Popover / Sheet para registrar incidencia en el punto marcado
  const [markedPoint, setMarkedPoint] = useState(null); // { worldPos, screenPos }
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);

  // Cámara
  const fileInputRef = useRef(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef(null);
  const mediaStreamRef = useRef(null);

  const myReports = incidents.filter(
    (i) => i.reporter.includes('Javier')
  );

  // Clic en el modelo 3D para marcar un punto
  const handleCanvasClick = ({ worldPos, screenPos }) => {
    setTitle('');
    setDescription('');
    setPhotoPreview(null);
    setMarkedPoint({ worldPos, screenPos });
  };

  // Activar cámara del dispositivo
  const handleTriggerCamera = () => {
    // Si estamos en móvil o el usuario prefiere input nativo:
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Captura mediante input de archivo / cámara nativa
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        addToast('Foto capturada con la cámara.', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  // Iniciar webcam en vivo en navegador si se solicita
  const startLiveWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err) {
      console.warn('Cámara web no disponible, usando selector nativo:', err);
      if (fileInputRef.current) fileInputRef.current.click();
    }
  };

  const captureLiveWebcam = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg');
    setPhotoPreview(dataUrl);

    // Detener stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
    }
    setIsCameraActive(false);
    addToast('Foto capturada.', 'success');
  };

  const closeLiveWebcam = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
    }
    setIsCameraActive(false);
  };

  // Enviar reporte
  const handleSubmitReport = (e) => {
    e.preventDefault();
    if (!title.trim() || !markedPoint) return;

    addIncident({
      title: title.trim(),
      description: description.trim() || 'Incidencia notificada por alumno en el modelo 3D.',
      worldPos: markedPoint.worldPos,
      location: `Punto 3D (${markedPoint.worldPos.x}, ${markedPoint.worldPos.y})`,
      photo: photoPreview
    });

    setMarkedPoint(null);
    setPhotoPreview(null);
    addToast('Incidencia enviada al equipo de mantenimiento.', 'success');
  };

  return (
    <main
      className="main-content"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        position: 'relative',
        background: '#f8fafc'
      }}
    >
      {/* 1. CABECERA ALUMNO ULTRA-MINIMALISTA */}
      <section
        className="building-header"
        style={{
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--color-text-main)' }}>
            {activeBuilding.name}
          </span>
          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }} className="hidden sm:inline">
            · Toca cualquier zona del 3D para reportar una avería
          </span>
        </div>

        {/* Botón Arriba a la derecha: "Mis incidencias" */}
        <button
          onClick={() => setIsMyIncidentsOpen(true)}
          style={{
            padding: '5px 12px',
            borderRadius: '4px',
            fontSize: '11.5px',
            fontWeight: 600,
            color: 'var(--blue-primary)',
            background: 'var(--blue-primary-light)',
            border: '1px solid var(--blue-primary-border)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <span>Mis incidencias</span>
          <span
            style={{
              background: 'var(--blue-primary)',
              color: '#ffffff',
              fontSize: '10px',
              padding: '1px 5px',
              borderRadius: '10px',
              fontWeight: 700
            }}
          >
            {myReports.length}
          </span>
        </button>
      </section>

      {/* 2. MODELO 3D COMO PARTE PRINCIPAL */}
      <div style={{ flex: 1, position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
        <ThreeBimViewer
          incidents={incidents.filter((i) => i.buildingId === activeBuilding.id)}
          onCanvasClick={handleCanvasClick}
        />

        {/* Input nativo de cámara móvil oculto */}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {/* 3. VENTANA FLOTANTE / BOTTOM-SHEET PARA AÑADIR INCIDENCIA EN EL PUNTO MARCADO */}
        {markedPoint && (
          <div
            style={{
              position: 'absolute',
              left: window.innerWidth < 640 ? '12px' : `${Math.min(window.innerWidth - 320, Math.max(16, markedPoint.screenPos.x - 140))}px`,
              right: window.innerWidth < 640 ? '12px' : 'auto',
              bottom: window.innerWidth < 640 ? '12px' : 'auto',
              top: window.innerWidth < 640 ? 'auto' : `${Math.max(16, markedPoint.screenPos.y - 250)}px`,
              width: window.innerWidth < 640 ? 'auto' : '300px',
              background: '#ffffff',
              border: '1px solid var(--blue-primary)',
              borderRadius: '8px',
              boxShadow: '0 12px 30px -5px rgba(29, 78, 216, 0.3)',
              zIndex: 350,
              padding: '14px',
              fontFamily: 'var(--font-family)',
              animation: 'fadeIn 0.15s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Flecha apuntadora (en escritorio) */}
            {window.innerWidth >= 640 && (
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
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-main)' }}>
                📍 Notificar avería aquí
              </span>
              <button
                onClick={() => setMarkedPoint(null)}
                style={{ fontSize: '13px', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitReport} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                type="text"
                placeholder="¿Qué problema hay? (ej. Luz fundida)"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  fontSize: '12px',
                  padding: '6px 8px',
                  border: '1px solid var(--color-border)',
                  borderRadius: '4px',
                  outline: 'none',
                  width: '100%'
                }}
              />

              <textarea
                rows={2}
                placeholder="Descripción adicional..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{
                  fontSize: '11.5px',
                  padding: '6px 8px',
                  border: '1px solid var(--color-border)',
                  borderRadius: '4px',
                  outline: 'none',
                  width: '100%',
                  resize: 'none'
                }}
              />

              {/* Botón para abrir la cámara */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  onClick={handleTriggerCamera}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '6px 10px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: 'var(--color-text-main)',
                    background: 'var(--color-bg-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  <span>📷</span>
                  <span>Hacer foto con cámara</span>
                </button>

                <button
                  type="button"
                  onClick={startLiveWebcam}
                  title="Abrir visor de cámara"
                  style={{
                    padding: '6px 8px',
                    fontSize: '11.5px',
                    color: 'var(--blue-primary)',
                    background: 'var(--blue-primary-light)',
                    border: '1px solid var(--blue-primary-border)',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Webcam
                </button>
              </div>

              {/* Vista previa de foto */}
              {photoPreview && (
                <div style={{ position: 'relative', borderRadius: '4px', overflow: 'hidden', height: '80px', border: '1px solid var(--color-border)' }}>
                  <img src={photoPreview} alt="Captura" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button
                    type="button"
                    onClick={() => setPhotoPreview(null)}
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      background: 'rgba(0,0,0,0.6)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '50%',
                      width: '18px',
                      height: '18px',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="btn-primary-blue"
                style={{ width: '100%', padding: '7px 12px', fontSize: '12px', marginTop: '4px' }}
              >
                Enviar incidencia
              </button>
            </form>
          </div>
        )}
      </div>

      {/* 4. MODAL / VISOR EN VIVO DE CÁMARA */}
      {isCameraActive && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 500,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div style={{ maxWidth: '440px', width: '100%', background: '#ffffff', borderRadius: '8px', overflow: 'hidden' }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: '12px' }}>Cámara del dispositivo</span>
              <button onClick={closeLiveWebcam} style={{ fontSize: '13px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ background: '#000000', position: 'relative', height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ padding: '12px', display: 'flex', justifyContent: 'center', gap: '10px', background: 'var(--color-bg-surface)' }}>
              <button
                type="button"
                className="btn-primary-blue"
                onClick={captureLiveWebcam}
                style={{ padding: '8px 20px', fontSize: '12px', borderRadius: '20px' }}
              >
                Capturar foto 📸
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. DRAWER / MODAL: "MIS INCIDENCIAS" (AL PULSAR EL BOTÓN ARRIBA A LA DERECHA) */}
      {isMyIncidentsOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(3px)',
            zIndex: 400,
            display: 'flex',
            justifyContent: 'flex-end'
          }}
          onClick={() => setIsMyIncidentsOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              height: '100%',
              background: '#ffffff',
              boxShadow: '-6px 0 25px rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              fontFamily: 'var(--font-family)',
              animation: 'slideLeft 0.2s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera drawer */}
            <div
              style={{
                padding: '14px 18px',
                borderBottom: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--color-text-main)' }}>
                  Mis incidencias reportadas
                </h3>
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  {myReports.length} avisos enviados
                </span>
              </div>
              <button
                onClick={() => setIsMyIncidentsOpen(false)}
                style={{ fontSize: '14px', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Lista de incidencias reportadas */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
              {myReports.length > 0 ? (
                myReports.map((inc) => (
                  <div
                    key={inc.id}
                    style={{
                      padding: '12px',
                      borderRadius: '6px',
                      border: '1px solid var(--color-border)',
                      marginBottom: '10px',
                      background: 'var(--color-bg-surface)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span className="code-badge" style={{ fontSize: '10px' }}>
                        {inc.codeNumber}
                      </span>
                      <span
                        className={`status-badge ${inc.status === 'Resuelta' ? 'operativo' : 'mantenimiento'}`}
                        style={{ fontSize: '10px' }}
                      >
                        {inc.status}
                      </span>
                    </div>

                    <div style={{ fontWeight: 600, fontSize: '12.5px', color: 'var(--color-text-main)', marginBottom: '4px' }}>
                      {inc.title}
                    </div>

                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
                      {inc.location} · {inc.date}
                    </div>

                    {inc.technicalNotes && (
                      <div
                        style={{
                          fontSize: '11px',
                          color: 'var(--color-text-body)',
                          background: '#ffffff',
                          padding: '6px 8px',
                          borderRadius: '4px',
                          border: '1px solid var(--color-border)',
                          fontStyle: 'italic'
                        }}
                      >
                        Respuesta: "{inc.technicalNotes}"
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-text-muted)', fontSize: '12px' }}>
                  No tienes incidencias registradas. Toca cualquier punto del modelo 3D para añadir una.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
