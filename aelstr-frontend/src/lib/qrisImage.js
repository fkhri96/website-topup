import { rupiah } from '../api.js';
import { MERCHANT } from './qris.js';

const WIDTH = 900;
const HEIGHT = 1290;
const MARGIN = 70;
const INK = '#12151d';
const MUTED = '#565f70';
const DISPLAY = "'Unbounded', system-ui, sans-serif";
const BODY = "'Figtree', system-ui, sans-serif";

/** Menyimpan struk QRIS sebagai PNG, untuk diunggah dari galeri di aplikasi pembayaran. */
export async function saveQrisImage(qrCanvas, order) {
  await document.fonts.ready;

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');

  const write = (text, x, y, { font, color = INK, align = 'left' }) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y, WIDTH - MARGIN * 2);
  };

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  write('QRIS', MARGIN, 120, { font: `800 56px ${DISPLAY}` });
  write(MERCHANT.name, WIDTH - MARGIN, 98, { font: `700 34px ${BODY}`, align: 'right' });
  write(MERCHANT.nmid, WIDTH - MARGIN, 138, { font: `500 26px ${BODY}`, color: MUTED, align: 'right' });

  // Tanpa penghalusan supaya tepi kotak QR tetap tajam
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrCanvas, MARGIN, 180, WIDTH - MARGIN * 2, WIDTH - MARGIN * 2);

  write(rupiah(order.price), WIDTH / 2, 1040, { font: `800 64px ${DISPLAY}`, align: 'center' });

  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = '#b9c0cc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(MARGIN, 1095);
  ctx.lineTo(WIDTH - MARGIN, 1095);
  ctx.stroke();

  write(`${order.game}, ${order.product}`, WIDTH / 2, 1160, { font: `600 32px ${BODY}`, align: 'center' });
  write(order.invoice_code, WIDTH / 2, 1218, { font: `700 34px ${DISPLAY}`, align: 'center' });

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Gambar QR gagal dibuat.');

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `QRIS-${order.invoice_code}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
