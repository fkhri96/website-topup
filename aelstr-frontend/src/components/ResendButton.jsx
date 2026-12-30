import { useEffect, useState } from 'react';

const RESEND_SECONDS = 60;

/** onResend mengembalikan true kalau kode baru terkirim. */
export default function ResendButton({ onResend }) {
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleClick = async () => {
    if (await onResend()) setCooldown(RESEND_SECONDS);
  };

  return (
    <button type="button" className="link-btn" onClick={handleClick} disabled={cooldown > 0}>
      {cooldown > 0 ? `Kirim ulang kode dalam ${cooldown} detik` : 'Kirim ulang kode'}
    </button>
  );
}
