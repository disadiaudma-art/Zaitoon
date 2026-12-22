import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

export default function Login() {
  const { enter } = useAuth();
  const nav = useNavigate();
  const [join, setJoin] = useState(false);
  const [f, setF] = useState({ name: '', username: '', password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { enter(await api(join ? '/auth/register' : '/auth/login', { method: 'POST', body: f })); nav('/write'); }
    catch (x) { setErr(x.message); }
  };
  return (
    <section className="wrap sec narrow">
      <h1 className="page-title">{join ? 'Create your account' : 'Welcome back'}</h1>
      <form className="panel" onSubmit={submit}>
        {join && <label>Full name<input required value={f.name} onChange={set('name')} autoComplete="name" /></label>}
        <label>Username<input required value={f.username} onChange={set('username')} autoComplete="username" autoCapitalize="none" placeholder={join ? 'Letters, numbers, . and _ only' : ''} /></label>
        <label>Password<input type="password" required minLength="6" value={f.password} onChange={set('password')} autoComplete={join ? 'new-password' : 'current-password'} /></label>
        <button className="btn">{join ? 'Create account' : 'Sign in'}</button>
        {err && <p className="note err">{err}</p>}
        <button type="button" className="link" onClick={() => { setJoin(!join); setErr(''); }}>{join ? 'I already have an account' : 'New student? Create an account'}</button>
      </form>
    </section>
  );
}
