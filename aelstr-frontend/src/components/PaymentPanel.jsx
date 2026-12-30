import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { rupiah } from '../api.js';
import { waLink } from '../data/contact.js';
import { isExpired } from '../data/orderStatus.js';
import { PAYMENT_METHODS, QRIS } from '../data/payment.js';
import { copyNow } from '../lib/copy.js';
import { appLink } from '../lib/device.js';
import { MERCHANT, qrisForAmount } from '../lib/qris.js';
import { saveQrisImage } from '../lib/qrisImage.js';
import CopyButton from './CopyButton.jsx';

export default function PaymentPanel({ order, initialMethod = QRIS }) {
  const qrRef = useRef(null);
  const [method, setMethod] = useState(initialMethod);
  const [saveError, setSaveError] = useState('');
  const total = rupiah(order.price);
  const isQris = method.id === QRIS.id;
  const openLink = isQris ? null : appLink(method.app);
  const helpLink = waLink(
    `Halo AelSTR, saya sudah bayar pesanan ${order.invoice_code} sebesar ${total} lewat ${method.name}, tapi statusnya belum berubah.`
  );

  const handleMethod = (next) => {
    setMethod(next);
    setSaveError('');
  };

  const handleOpenApp = (e) => copyNow(method.number, e.currentTarget.parentElement);

  const handleSave = async () => {
    setSaveError('');
    try {
      await saveQrisImage(qrRef.current, order);
    } catch (e) {
      console.error(e);
      setSaveError('Gambar gagal disimpan. Ambil screenshot QR ini sebagai gantinya.');
    }
  };

  if (isExpired(order)) {
    return (
      <div className="pay-expired">
        <p>
          Batas bayar pesanan ini sudah lewat. Buat pesanan baru supaya totalnya sesuai. Kalau sudah telanjur bayar, hubungi
          CS.
        </p>
        <a className="btn ghost" href={helpLink} target="_blank" rel="noopener noreferrer">Tanya CS di WhatsApp</a>
      </div>
    );
  }

  return (
    <div className="pay-panel">
      <div className="pay-layout">
        <div className="slip">
          <fieldset className="pay-methods">
            <legend className="sr-only">Pilih cara bayar</legend>
            {PAYMENT_METHODS.map((m) => (
              <label key={m.id}>
                <input
                  type="radio"
                  className="sr-only"
                  name={`pay-method-${order.invoice_code}`}
                  checked={m.id === method.id}
                  onChange={() => handleMethod(m)}
                />
                <img src={m.logo} alt={m.name} width="76" height="28" />
              </label>
            ))}
          </fieldset>

          <div className="slip-body">
            {isQris ? (
              <>
                <p className="slip-merchant">
                  <strong>{MERCHANT.name}</strong>
                  <small>NMID: {MERCHANT.nmid}</small>
                </p>
                <div className="slip-frame">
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
                </div>
              </>
            ) : (
              <TransferTarget key={method.id} method={method} />
            )}
          </div>

          <div className="slip-total">
            <p>
              <span>Total bayar</span>
              <strong>{total}</strong>
            </p>
            {!isQris && (
              <CopyButton
                className="slip-copy-total"
                value={String(order.price)}
                label={<>Salin<span className="sr-only"> nominal</span></>}
              />
            )}
            <small className="slip-note">
              {order.unique_code > 0 && `Termasuk kode unik ${rupiah(order.unique_code)}. `}
              Bayar sebelum{' '}
              {new Date(order.expires_at).toLocaleString('id-ID', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}.
            </small>
          </div>

          <div className="slip-stub">
            <span>{order.game}, {order.product}</span>
            <strong>{order.invoice_code}</strong>
          </div>
        </div>

        <ol className="pay-steps">
          {isQris ? (
            <>
              <li>Scan dari aplikasi bank atau e-wallet. Bayar dari HP ini? Simpan QR-nya, lalu unggah dari galeri.</li>
              <li>Pastikan penerimanya {MERCHANT.name} dan nominalnya {total}.</li>
            </>
          ) : (
            <>
              <li>
                {openLink
                  ? `Ketuk "Buka ${method.name}". Nomornya otomatis tersalin.`
                  : `Buka aplikasi ${method.name} di HP. Di komputer lebih cepat pilih QRIS lalu scan, nominalnya terisi sendiri.`}
              </li>
              <li>
                Di {method.name}, {method.menu}, lalu {openLink ? 'tempel' : 'masukkan'} nomornya. {method.note}
              </li>
              <li>
                Kirim tepat {total}, jangan dibulatkan
                {method.holder && ` dan pastikan penerimanya ${method.holder}`}.
              </li>
            </>
          )}
          <li>
            <span>
              Selesai bayar, status di sini berubah sendiri. Belum berubah setelah 5 menit?{' '}
              <a href={helpLink} target="_blank" rel="noopener noreferrer">Tanya CS</a>
            </span>
          </li>
        </ol>

        {(isQris || openLink) && (
          <div className="pay-actions">
            {saveError && <p className="alert" role="alert">{saveError}</p>}
            {isQris ? (
              <button type="button" className="btn solid" onClick={handleSave}>Simpan QR</button>
            ) : (
              <a className="btn solid" href={openLink} onClick={handleOpenApp}>Buka {method.name}</a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TransferTarget({ method }) {
  // Dipisah per 4 angka supaya mudah dicocokkan. Jaraknya dari CSS, jadi nomor yang disalin tetap tanpa spasi.
  const groups = method.number.match(/.{1,4}/g);

  return (
    <>
      <p className="slip-number">
        <span>{method.numberLabel}</span>
        <strong>
          {groups.map((digits, i) => (
            <span key={i}>{digits}</span>
          ))}
        </strong>
        {method.holder && <span>a.n. {method.holder}</span>}
      </p>
      <CopyButton className="slip-copy" value={method.number} label="Salin nomor" />
    </>
  );
}
