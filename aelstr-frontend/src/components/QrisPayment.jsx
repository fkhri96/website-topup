import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { rupiah } from '../api.js';
import { waLink } from '../data/contact.js';
import { MERCHANT, qrisForAmount } from '../lib/qris.js';
import { saveQrisImage } from '../lib/qrisImage.js';

export default function QrisPayment({ order }) {
  const qrRef = useRef(null);
  const [saveError, setSaveError] = useState('');
  const total = rupiah(order.price);

  const proofLink = waLink(
    `Halo AelSTR, saya sudah bayar pesanan ${order.invoice_code}.\n` +
      `Item: ${order.game}, ${order.product}\nTotal: ${total}\nIni bukti bayarnya:`
  );

  const handleSave = async () => {
    setSaveError('');
    try {
      await saveQrisImage(qrRef.current, order);
    } catch (e) {
      console.error(e);
      setSaveError('Gambar gagal disimpan. Ambil screenshot QR ini sebagai gantinya.');
    }
  };

  return (
    <div className="qris-pay">
      <div className="slip">
        <div className="slip-head">
          <strong className="slip-mark">QRIS</strong>
          <span className="slip-merchant">
            <strong>{MERCHANT.name}</strong>
            <small>{MERCHANT.nmid}</small>
          </span>
        </div>

        <QRCodeCanvas
          ref={qrRef}
          className="slip-qr"
          value={qrisForAmount(order.price)}
          size={760}
          level="M"
          marginSize={2}
          role="img"
          aria-label={`Kode QRIS ${total} untuk ${MERCHANT.name}`}
        />

        <p className="slip-total">{total}</p>

        <div className="slip-stub">
          <span>{order.game}, {order.product}</span>
          <strong>{order.invoice_code}</strong>
        </div>
      </div>

      <ol className="qris-steps">
        <li>Scan dari aplikasi bank atau e-wallet. Bayar dari HP ini? Simpan gambarnya, lalu unggah dari galeri.</li>
        <li>Pastikan penerimanya {MERCHANT.name} dan nominalnya {total}.</li>
        <li>Kirim bukti bayar lewat WhatsApp supaya pesananmu kami proses.</li>
      </ol>

      {saveError && <p className="alert" role="alert">{saveError}</p>}

      <div className="qris-actions">
        <a className="btn solid" href={proofLink} target="_blank" rel="noopener noreferrer">
          Kirim bukti bayar
        </a>
        <button type="button" className="btn ghost" onClick={handleSave}>
          Simpan QR
        </button>
      </div>
    </div>
  );
}
