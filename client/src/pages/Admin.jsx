import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

export default function Admin() {
  const { user, ready } = useAuth();
  const [tab, setTab] = useState('pending');
  const [pending, setPending] = useState([]);
  const [cats, setCats] = useState([]);
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [pw, setPw] = useState({ current: '', next: '', again: '' });
  const [pwMsg, setPwMsg] = useState(null);
  const load = () => { api('/admin/pending').then(setPending); api('/categories').then(setCats); };
  useEffect(() => { user?.role === 'admin' && load(); }, [user]);
  if (ready && user?.role !== 'admin') return <Navigate to="/login" />;

  const decide = async (id, status) => { await api(`/writings/${id}/status`, { method: 'PATCH', body: { status } }); load(); };
  const addCat = async (e) => { e.preventDefault(); setErr(''); try { await api('/categories', { method: 'POST', body: { name } }); setName(''); load(); } catch (x) { setErr(x.message); } };
  const delCat = async (id) => { setErr(''); try { await api('/categories/' + id, { method: 'DELETE' }); load(); } catch (x) { setErr(x.message); } };
  const changePw = async (e) => {
    e.preventDefault(); setPwMsg(null);
    if (pw.next !== pw.again) return setPwMsg({ err: true, text: 'The new passwords do not match' });
    try {
      await api('/auth/change-password', { method: 'POST', body: { current: pw.current, next: pw.next } });
      setPw({ current: '', next: '', again: '' });
      setPwMsg({ text: 'Password changed. Use the new one next time you sign in.' });
    } catch (x) { setPwMsg({ err: true, text: x.message }); }
  };
  const setP = (k) => (e) => setPw({ ...pw, [k]: e.target.value });
  const Tab = ({ id, children }) => <button className={'chip' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>{children}</button>;

  return (
    <section className="wrap sec narrow">
      <h1 className="page-title">Admin desk</h1>
      <div className="chips">
        <Tab id="pending">Waiting for review ({pending.length})</Tab>
        <Tab id="cats">Categories</Tab>
        <Tab id="pw">Password</Tab>
      </div>

      {tab === 'pending' && (pending.length === 0 ? <p className="empty">All caught up. No writings are waiting.</p> :
        pending.map((w) => (
          <article key={w._id} className="panel review">
            <span className="tag">{w.category?.name}</span>
            <h3 dir="auto">{w.title}</h3>
            <p className="meta"><span>{w.authorName}</span><span>{w.language}</span></p>
            <div className="text" dir="auto">{w.body}</div>
            <div className="row">
              <button className="btn sm" onClick={() => decide(w._id, 'approved')}>Approve</button>
              <button className="btn ghost sm" onClick={() => decide(w._id, 'rejected')}>Reject</button>
            </div>
          </article>
        )))}

      {tab === 'cats' && (
        <div className="panel">
          <p>Students can only pick from these kinds. Add or remove them any time.</p>
          <ul className="catlist">{cats.map((c) => <li key={c._id}>{c.name}<button className="link" onClick={() => delCat(c._id)}>Remove</button></li>)}</ul>
          <form className="row" onSubmit={addCat}>
            <input placeholder="New category, e.g. Letters" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn sm">Add category</button>
          </form>
          {err && <p className="note err">{err}</p>}
        </div>
      )}

      {tab === 'pw' && (
        <form className="panel" onSubmit={changePw}>
          <p>Signed in as <b>{user?.username}</b>. Enter your current password, then choose a new one.</p>
          <label>Current password<input type="password" required autoComplete="current-password" value={pw.current} onChange={setP('current')} /></label>
          <label>New password<input type="password" required minLength="6" autoComplete="new-password" value={pw.next} onChange={setP('next')} /></label>
          <label>Repeat new password<input type="password" required minLength="6" autoComplete="new-password" value={pw.again} onChange={setP('again')} /></label>
          <button className="btn">Change password</button>
          {pwMsg && <p className={'note' + (pwMsg.err ? ' err' : '')}>{pwMsg.text}</p>}
        </form>
      )}
    </section>
  );
}
