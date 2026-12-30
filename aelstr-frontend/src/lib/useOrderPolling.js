import { useEffect } from 'react';
import { api } from '../api.js';
import { isExpired } from '../data/orderStatus.js';

const INTERVAL_MS = 5000;

/** Memantau pesanan yang belum dibayar, jadi statusnya berubah tanpa memuat ulang halaman. */
export function useOrderPolling(order, onChange) {
  const invoice = order?.status === 'pending' && !isExpired(order) ? order.invoice_code : null;

  useEffect(() => {
    if (!invoice) return undefined;
    let active = true;
    let timer;

    const check = async () => {
      clearTimeout(timer);
      // Berhenti saat pembeli pindah ke aplikasi pembayaran, lalu langsung mengecek begitu kembali
      if (document.hidden) return;

      const next = await api.getOrder(invoice).catch(() => null);
      if (!active) return;
      if (next && (next.status !== 'pending' || isExpired(next))) {
        onChange(next);
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(check, INTERVAL_MS);
    };

    timer = setTimeout(check, INTERVAL_MS);
    document.addEventListener('visibilitychange', check);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [invoice, onChange]);
}
