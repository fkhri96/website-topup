import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { rupiah } from '../api.js';
import { waLink } from '../data/contact.js';
import { PAYMENT_METHODS, QRIS } from '../data/payment.js';
import { copyNow } from '../lib/copy.js';
import { appLink } from '../lib/device.js';
import { MERCHANT, qrisForAmount } from '../lib/qris.js';
import { saveQrisImage } from '../lib/qrisImage.js';
import CopyButton from './CopyButton.jsx';

export default function PaymentPanel({ order, initialMethod = QRIS }) {
  const qrRef = useRef(null);
  const [method, setMethod] = useState(initialMethod);
  const [appOpened, setAppOpened] = useState(false);
  const [saveError, setSaveError] = useState('');
  const total = rupiah(order.price);
  const isQris = method.id === QRIS.id;
  const openLink = isQris ? null : appLink(method.app);

  const proofLink = waLink(
    `Halo AelSTR, saya sudah bayar pesanan ${order.invoice_code}.\n` +
      `Item: ${order.game}, ${order.product}\nTotal: ${total}\nBayar lewat: ${method.name}\nIni bukti bayarnya:`
  );

  const handleMethod = (next) => {
    setMethod(next);
    setAppOpened(false);
    setSaveError('');
  };

  const handleOpenApp = (e) => {
    copyNow(method.number, e.currentTarget.parentElement);
    setAppOpened(true);
  };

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
                Kirim tepat {total}
                {method.holder && ` dan pastikan penerimanya ${method.holder}`}.
              </li>
            </>
          )}
          <li>Kirim bukti bayar lewat WhatsApp supaya pesananmu kami proses.</li>
        </ol>

        <div className="pay-actions">
          {saveError && <p className="alert" role="alert">{saveError}</p>}
          {openLink && (
            <a className={`btn ${appOpened ? 'ghost' : 'solid'}`} href={openLink} onClick={handleOpenApp}>
              Buka {method.name}
            </a>
          )}
          <a
            className={`btn ${openLink && !appOpened ? 'ghost' : 'solid'}`}
            href={proofLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Kirim bukti bayar
          </a>
          {isQris && (
            <button type="button" className="btn ghost" onClick={handleSave}>
              Simpan QR
            </button>
          )}
        </div>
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
