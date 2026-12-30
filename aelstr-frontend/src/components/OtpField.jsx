import { useId } from 'react';

export const OTP_LENGTH = 6;

/** Satu input asli di atas enam kotak, supaya tempel dan isi otomatis tetap jalan. */
export default function OtpField({ label, value, onChange }) {
  const id = useId();

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="otp">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))}
          autoFocus
        />
        <div className="otp-slots" aria-hidden="true">
          {Array.from({ length: OTP_LENGTH }, (_, i) => (
            <span key={i} className={i === Math.min(value.length, OTP_LENGTH - 1) ? 'active' : ''}>
              <b>{value[i]}</b>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
