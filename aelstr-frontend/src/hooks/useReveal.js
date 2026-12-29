import { useEffect, useRef, useState } from 'react';

// Mengembalikan [ref, visible]. visible berubah true saat elemen masuk layar.
export function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -60px' }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, visible];
}