import { useEffect, useRef, useState } from 'react';

export const LANGS = ['English', 'Malayalam', 'Arabic', 'Urdu', 'Hindi', 'Tamil', 'Kannada', 'Persian', 'French'];
export const Langs = () => <datalist id="langs">{LANGS.map((l) => <option key={l} value={l} />)}</datalist>;

/* LOGO SLOT: put your file at  client/public/logo.png  (PNG/SVG, transparent background works best).
   Until it exists, a dashed placeholder is shown. */
export function Logo({ size = 44 }) {
  const [ok, setOk] = useState(true);
  return ok
    ? <img className="logo-img" src="/logo.png" alt="School logo" height={size} onError={() => setOk(false)} />
    : <div className="logo-slot" style={{ width: size * (size > 60 ? 1.6 : 1), height: size }}>{size > 60 ? 'Your logo here' : 'Logo'}</div>;
}

export const Star = ({ spin }) => (
  <svg viewBox="0 0 40 40" className={'star' + (spin ? ' spin' : '')} fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="9" y="9" width="22" height="22" /><rect x="9" y="9" width="22" height="22" transform="rotate(45 20 20)" />
  </svg>
);
export const Divider = () => <div className="divider"><i /><Star /><i /></div>;

export const Olive = () => (
  <svg className="olive" viewBox="0 0 200 260" aria-hidden="true">
    <path d="M100 255 C92 170 112 90 100 14" stroke="#cfeedd" strokeWidth="3" fill="none" strokeLinecap="round" />
    {[50, 95, 140, 185].map((y, i) => (
      <g key={y}>
        <ellipse cx="76" cy={y} rx="8" ry="25" transform={`rotate(-58 76 ${y})`} fill="#a8dfc0" />
        <ellipse cx="124" cy={y + 22} rx="8" ry="25" transform={`rotate(58 124 ${y + 22})`} fill="#8fd2ac" />
        {i % 2 === 0 && <circle cx="112" cy={y + 8} r="7" fill="#06251a" />}
      </g>
    ))}
  </svg>
);

export function Reveal({ children, delay = 0 }) {
  const ref = useRef();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), o.disconnect()), { threshold: 0.12 });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return <div ref={ref} className={'reveal' + (on ? ' in' : '')} style={{ transitionDelay: delay + 'ms' }}>{children}</div>;
}

/* dir="auto" lets Arabic/Urdu/Persian read right-to-left and Malayalam/English left-to-right, per text */
export const WritingCard = ({ w, onOpen }) => (
  <article className="card" tabIndex={0} onClick={() => onOpen(w)} onKeyDown={(e) => e.key === 'Enter' && onOpen(w)}>
    <span className="tag">{w.category?.name}</span>
    <h3 dir="auto">{w.title}</h3>
    <p className="ex" dir="auto">{w.body}</p>
    <footer><span>{w.authorName}</span><span>{w.language}</span></footer>
  </article>
);

export function Reader({ w, onClose, onDelete }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);
  if (!w) return null;
  return (
    <div className="overlay" onClick={onClose}>
      <article className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Close">×</button>
        <span className="tag">{w.category?.name}</span>
        <h2 dir="auto">{w.title}</h2>
        <p className="meta"><span>{w.authorName}</span><span>{w.language}</span><span>{new Date(w.createdAt).toLocaleDateString()}</span></p>
        <div className="text" dir="auto">{w.body}</div>
        {onDelete && <button className="btn ghost sm" onClick={() => onDelete(w._id)}>Delete writing</button>}
      </article>
    </div>
  );
}
