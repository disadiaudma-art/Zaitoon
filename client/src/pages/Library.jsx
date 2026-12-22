import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Langs, Reader, WritingCard } from '../components';

export default function Library() {
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const cat = sp.get('category') || '';
  const [q, setQ] = useState('');
  const [lang, setLang] = useState('');
  const [cats, setCats] = useState([]);
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(null);

  useEffect(() => { api('/categories').then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    const t = setTimeout(() => api('/writings?' + new URLSearchParams({ category: cat, q, language: lang })).then(setItems).catch(() => setItems([])), 250);
    return () => clearTimeout(t);
  }, [cat, q, lang]);

  const pick = (id) => setSp(id ? { category: id } : {});
  const remove = async (id) => {
    if (!confirm('Delete this writing for good?')) return;
    await api('/writings/' + id, { method: 'DELETE' });
    setItems(items.filter((w) => w._id !== id));
    setOpen(null);
  };

  return (
    <section className="wrap sec">
      <h1 className="page-title">Library</h1>
      <div className="filters">
        <input type="search" placeholder="Search title, text or writer" value={q} onChange={(e) => setQ(e.target.value)} />
        <input list="langs" placeholder="Any language" value={lang} onChange={(e) => setLang(e.target.value)} />
        <Langs />
      </div>
      <div className="chips">
        <button className={'chip' + (!cat ? ' on' : '')} onClick={() => pick('')}>All</button>
        {cats.map((c) => <button key={c._id} className={'chip' + (cat === c._id ? ' on' : '')} onClick={() => pick(c._id)}>{c.name}</button>)}
      </div>
      {items === null ? <p className="empty">Loading…</p> : items.length === 0 ? <p className="empty">No writings match. Try another filter.</p> : (
        <div className="grid">{items.map((w) => <WritingCard key={w._id} w={w} onOpen={setOpen} />)}</div>
      )}
      <Reader w={open} onClose={() => setOpen(null)} onDelete={user?.role === 'admin' ? remove : null} />
    </section>
  );
}
