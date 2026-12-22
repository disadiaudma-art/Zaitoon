import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Langs } from '../components';

export default function Write() {
  const { user, ready } = useAuth();
  const [cats, setCats] = useState([]);
  const [f, setF] = useState({ title: '', body: '', language: '', category: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/categories').then((c) => { setCats(c); setF((x) => ({ ...x, category: c[0]?._id || '' })); }).catch(() => {}); }, []);
  if (ready && !user) return <Navigate to="/login" />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    try {
      const w = await api('/writings', { method: 'POST', body: f });
      setMsg(w.status === 'approved' ? 'Published. It is now in the library.' : 'Thank you. Your writing will appear once the admin approves it.');
      setF({ ...f, title: '', body: '' });
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  };

  return (
    <section className="wrap sec narrow">
      <h1 className="page-title">Share your writing</h1>
      <form className="panel" onSubmit={submit}>
        <label>Title<input dir="auto" required value={f.title} onChange={set('title')} /></label>
        <div className="two">
          <label>Kind<select required value={f.category} onChange={set('category')}>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></label>
          <label>Language<input list="langs" placeholder="e.g. Malayalam" value={f.language} onChange={set('language')} /></label>
        </div>
        <Langs />
        <label>Your writing<textarea dir="auto" rows="12" required value={f.body} onChange={set('body')} placeholder="Write or paste here, in any script" /></label>
        <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send for review'}</button>
        {msg && <p className="note">{msg}</p>}
      </form>
    </section>
  );
}
