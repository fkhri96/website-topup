import PasswordField from './PasswordField.jsx';

export default function NewPasswordFields({ label, password, confirmation, onPassword, onConfirmation, autoFocus }) {
  const matches = password === confirmation;

  return (
    <>
      <PasswordField
        label={label}
        name="password"
        value={password}
        onChange={(e) => onPassword(e.target.value)}
        placeholder="Minimal 8 karakter"
        autoComplete="new-password"
        autoFocus={autoFocus}
        showMeter
      />

      <div>
        <PasswordField
          label={`Ulangi ${label.toLowerCase()}`}
          name="password_confirmation"
          value={confirmation}
          onChange={(e) => onConfirmation(e.target.value)}
          placeholder="Ketik ulang password"
          autoComplete="new-password"
        />
        <small className={`match-text ${matches ? 'ok' : 'bad'}`} aria-live="polite">
          {confirmation && (matches ? 'Password sudah sama' : 'Password belum sama')}
        </small>
      </div>
    </>
  );
}
