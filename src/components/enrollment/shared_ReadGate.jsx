import React, { useEffect, useRef } from 'react';

// Invisible marker placed at the end of a step. Fires onReached once it scrolls into view.
export default function SharedReadGate({ onReached }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onReached();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [onReached]);

  return <div ref={ref} className="h-px" aria-hidden="true" />;
}