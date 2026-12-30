import { useId, useState } from 'react';

const COLORS = ['#262e40', '#f4566c', '#f5b942', '#7f98ff', '#4fe08a'];
const LABELS = ['', 'Lemah', 'Cukup', 'Bagus', 'Kuat'];

function getStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  // Di bawah 8 karakter pasti ditolak saat daftar, jadi selalu lemah
  return pw.length < 8 ? 1 : score;
}

function EyeIcon({ off }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  );
}

export default function PasswordField({
  label,
  name,
  value,
  onChange,
  placeholder,
  autoComplete,
  autoFocus = false,
  showMeter = false,
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const score = getStrength(value);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="pw-wrap">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          required
        />
        <button
          type="button"
          className="pw-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
        >
          <EyeIcon off={visible} />
        </button>
      </div>

      {showMeter && value.length > 0 && (
        <div className="pw-strength">
          <div className="pw-bars" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} style={{ background: i <= score ? COLORS[score] : COLORS[0] }} />
            ))}
          </div>
          <small aria-live="polite" style={{ color: COLORS[score] }}>
            Kekuatan: {LABELS[score]}
          </small>
        </div>
      )}
    </div>
  );
}
