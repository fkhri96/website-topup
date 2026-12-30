import { useId } from 'react';

export default function TextField({ label, ...inputProps }) {
  const id = useId();

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} required {...inputProps} />
    </div>
  );
}
