import { useState } from 'react';

const COLORS = ['#2a3142', '#e5384f', '#f5b942', '#4f72ff', '#25d366'];
const LABELS = ['', 'Lemah', 'Cukup', 'Bagus', 'Kuat'];

function getStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.9 10.9 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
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
  showMeter = false,
}) {
  const [visible, setVisible] = useState(false);
  const score = getStrength(value);

  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <span className="input-icon"><LockIcon /></span>
        <input
          className="has-toggle"
          type={visible ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
        />
        <button
          type="button"
          className="pw-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
          aria-pressed={visible}
          tabIndex={-1}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>

      {showMeter && value.length > 0 && (
        <div className="pw-strength">
          <div className="pw-bars">
            {[1, 2, 3, 4].map((i) => (
              <span
                key={i}
                style={{ background: i <= score ? COLORS[score] : COLORS[0] }}
              />
            ))}
          </div>
          <small style={{ color: COLORS[score] }}>
            Kekuatan: {LABELS[score]}
          </small>
        </div>
      )}
    </label>
  );
}