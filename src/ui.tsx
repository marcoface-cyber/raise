import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

export function BackButton({ to }: { to?: string }) {
  const nav = useNavigate();
  return (
    <button className="back" aria-label="Indietro" onClick={() => (to ? nav(to) : nav(-1))}>
      <svg viewBox="0 0 20 16" fill="none" stroke="#fff5e2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 8H1M8 1 1 8l7 7" />
      </svg>
    </button>
  );
}

export function ArrowRight() {
  return (
    <svg viewBox="0 0 19 16" fill="none" stroke="#fff5e2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 8h17M11 1l7 7-7 7" />
    </svg>
  );
}

export function Screen({ className = '', children }: { className?: string; children: ReactNode }) {
  return <main className={`screen ${className}`}>{children}</main>;
}

export function useToast(): [ReactNode, (msg: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  return [msg ? <div className="toast" role="status">{msg}</div> : null, setMsg];
}
