import { useEffect, useRef, useState } from 'react';
import { copyText } from '../lib/copy.js';

const RESULT = { ok: 'Tersalin', failed: 'Gagal' };

export default function CopyButton({ value, label, className }) {
  const ref = useRef(null);
  const [result, setResult] = useState('');

  useEffect(() => {
    if (!result) return undefined;
    const timer = setTimeout(() => setResult(''), 2500);
    return () => clearTimeout(timer);
  }, [result]);

  const handleCopy = async () => {
    const button = ref.current;
    const copied = await copyText(value, button.parentElement);
    button.focus();
    setResult(copied ? 'ok' : 'failed');
  };

  return (
    <button ref={ref} type="button" className={className} onClick={handleCopy}>
      <span aria-live="polite">{RESULT[result] ?? label}</span>
    </button>
  );
}
