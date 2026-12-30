import { rupiah } from '../api.js';
import { timeAgo } from '../lib/timeAgo.js';

const REASON = {
  unmatched: () => 'Totalnya tidak cocok dengan pesanan mana pun.',
  duplicate: ({ invoice_code: invoice }) =>
    `Pesanan ${invoice ?? 'ini'} sudah lunas sebelumnya. Cek apakah pembeli membayar dua kali.`,
  unreadable: () => 'Nominalnya meragukan. Cek langsung di aplikasinya.',
};

/** Notifikasi uang yang tidak membuat pesanan lunas, supaya uang pembeli tidak terlewat. */
export default function PaymentNotices({ notices }) {
  return (
    <details className="card admin-notices">
      <summary>Notifikasi uang yang perlu dicek ({notices.length})</summary>
      <ul>
        {notices.map((notice) => (
          <li key={notice.id}>
            <strong>{notice.amount ? rupiah(notice.amount) : 'Tanpa nominal'} di {notice.source}</strong>
            <span className="muted">{timeAgo(notice.created_at)}</span>
            <p>{REASON[notice.result]?.(notice)}</p>
            <p className="muted">{notice.message}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
