// Cartel A5 con QR para colocar en el edificio.
// Composición: logo pequeño arriba a la izquierda, QR protagonista en el centro,
// nombre del edificio pequeño abajo a la derecha.
import QRCode from 'qrcode';

const A5 = { w: 148, h: 210 }; // mm

export const qrDataUrl = (url, width = 1024) =>
  QRCode.toDataURL(url, {
    errorCorrectionLevel: 'M',
    margin: 0,
    width,
    color: { dark: '#0F172A', light: '#FFFFFF' }
  });

const loadImage = (src, maxWidth = 640) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.naturalWidth);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve({ data: canvas.toDataURL('image/jpeg', 0.92), w: canvas.width, h: canvas.height });
    };
    img.onerror = reject;
    img.src = src;
  });

const slug = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');

export const downloadBuildingQr = async (building, url) => {
  const { jsPDF } = await import('jspdf'); // carga diferida: solo al descargar
  const doc = new jsPDF({ unit: 'mm', format: 'a5', orientation: 'portrait' });
  const margin = 12;

  // Logo
  const logo = await loadImage('/logo.png');
  const logoW = 32;
  doc.addImage(logo.data, 'JPEG', margin, margin, logoW, (logoW * logo.h) / logo.w);

  // QR centrado
  const qr = await qrDataUrl(url, 600);
  const size = 98;
  const x = (A5.w - size) / 2;
  const y = (A5.h - size) / 2 - 4;
  doc.addImage(qr, 'PNG', x, y, size, size, undefined, 'FAST');

  // Cotas de esquina alrededor del QR (lenguaje de plano)
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.3);
  const g = 6;
  const t = 7;
  const corners = [
    [x - g, y - g, 1, 1],
    [x + size + g, y - g, -1, 1],
    [x - g, y + size + g, 1, -1],
    [x + size + g, y + size + g, -1, -1]
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    doc.line(cx, cy, cx + t * dx, cy);
    doc.line(cx, cy, cx, cy + t * dy);
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(37, 99, 235);
  doc.text('ESCANEA Y MARCA LA INCIDENCIA EN EL MODELO 3D', A5.w / 2, y + size + g + 8, { align: 'center', charSpace: 0.4 });

  // Nombre del edificio
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(building.name, A5.w - margin, A5.h - margin - 5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(37, 99, 235);
  doc.text(`EDIFICIO ${building.code}`, A5.w - margin, A5.h - margin, { align: 'right', charSpace: 0.4 });

  doc.save(`SitePilot_QR_${building.code}_${slug(building.name)}.pdf`);
};
