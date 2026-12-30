import { rupiah } from '../api.js';
import { QRIS } from '../data/payment.js';
import { MERCHANT } from './qris.js';

const WIDTH = 900;
const HEIGHT = 1350;
const MARGIN = 70;
const QR_TOP = 262;
const QR_SIZE = WIDTH - MARGIN * 2;
const INK = '#12151d';
const MUTED = '#565f70';
const DISPLAY = "'Unbounded', system-ui, sans-serif";
const BODY = "'Figtree', system-ui, sans-serif";

/** Menyimpan struk QRIS sebagai PNG, untuk diunggah dari galeri di aplikasi pembayaran. */
export async function saveQrisImage(qrCanvas, order) {
  const logo = new Image();
  logo.src = QRIS.logo;
  await Promise.all([document.fonts.ready, logo.decode()]);

  const blob = await drawSlip(qrCanvas, logo, order);
  const file = new File([blob], `QRIS-${order.invoice_code}.png`, { type: 'image/png' });

  // Di iPhone hasil unduhan masuk ke Files, bukan galeri. Lewat menu bagikan ada pilihan "Simpan Gambar".
  if (isAppleTouch() && navigator.canShare?.({ files: [file] })) {
    await shareFile(file);
  } else {
    downloadFile(file);
  }
}

function drawSlip(qrCanvas, logo, order) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');

  const write = (text, y, font, color = INK) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(text, WIDTH / 2, y, QR_SIZE);
  };

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const logoHeight = 84;
  const logoWidth = logoHeight * (logo.naturalWidth / logo.naturalHeight);
  ctx.drawImage(logo, (WIDTH - logoWidth) / 2, 48, logoWidth, logoHeight);
  write(MERCHANT.name, 190, `800 38px ${DISPLAY}`);
  write(`NMID: ${MERCHANT.nmid}`, 232, `500 28px ${BODY}`, MUTED);

  // Tanpa penghalusan supaya tepi kotak QR tetap tajam
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrCanvas, MARGIN, QR_TOP, QR_SIZE, QR_SIZE);
  drawCorners(ctx);

  write('Total bayar', 1096, `500 30px ${BODY}`, MUTED);
  write(rupiah(order.price), 1160, `800 64px ${DISPLAY}`);

  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = '#b9c0cc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(MARGIN, 1206);
  ctx.lineTo(WIDTH - MARGIN, 1206);
  ctx.stroke();

  write(`${order.game}, ${order.product}`, 1260, `500 32px ${BODY}`, MUTED);
  write(order.invoice_code, 1308, `800 34px ${DISPLAY}`);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Gambar QR gagal dibuat.'))), 'image/png');
  });
}

// Sudut bingkai kiri atas dan kanan bawah, sama seperti di layar
function drawCorners(ctx) {
  const gap = 30;
  const length = 80;
  const near = MARGIN - gap;
  const top = QR_TOP - gap;
  const far = MARGIN + QR_SIZE + gap;
  const bottom = QR_TOP + QR_SIZE + gap;

  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(near, top + length);
  ctx.arcTo(near, top, near + length, top, 20);
  ctx.lineTo(near + length, top);
  ctx.moveTo(far, bottom - length);
  ctx.arcTo(far, bottom, far - length, bottom, 20);
  ctx.lineTo(far - length, bottom);
  ctx.stroke();
}

// iPad terbaca sebagai Mac, bedanya iPad punya layar sentuh
const isAppleTouch = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

async function shareFile(file) {
  try {
    await navigator.share({ files: [file] });
  } catch (e) {
    // AbortError berarti pembeli menutup menu bagikan
    if (e.name !== 'AbortError') downloadFile(file);
  }
}

function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
