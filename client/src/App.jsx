import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import { Logo } from './components';
import Home from './pages/Home';
import Library from './pages/Library';
import Write from './pages/Write';
import Login from './pages/Login';
import Admin from './pages/Admin';

function Nav() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc]);
  return (
    <header className="nav">
      <div className="wrap bar">
        <Link to="/" className="brand"><Logo size={40} /><span className="calli">زوراء</span></Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <nav className={'links' + (open ? ' open' : '')}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/library">Library</NavLink>
          <NavLink to="/write">Write</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          {user ? <button className="btn ghost sm" onClick={logout}>Sign out</button> : <Link className="btn sm" to="/login">Sign in</Link>}
        </nav>
      </div>
    </header>
  );
}

const Footer = () => (
  <footer className="foot">
    <div className="wrap foot-in">
      <Logo size={96} />
      <div>
        <h3 className="calli">زوراء</h3>
        <p>Zawraa is where our students’ words find a home, in every language.</p>
      </div>
    </div>
  </footer>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/library" element={<Library />} />
            <Route path="/write" element={<Write />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}
