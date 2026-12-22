import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Divider, Olive, Reader, Reveal, WritingCard } from '../components';

export default function Home() {
  const [cats, setCats] = useState([]);
  const [latest, setLatest] = useState([]);
  const [open, setOpen] = useState(null);
  useEffect(() => {
    api('/categories').then(setCats).catch(() => {});
    api('/writings?limit=3').then(setLatest).catch(() => {});
  }, []);
  return (
    <>
      <section className="hero wrap">
        <div className="hero-text">
          <h1>Where every voice takes root</h1>
          <p>Zawraa is our school’s home for poems, essays and stories, written in Malayalam, Arabic, English or any language you think in.</p>
          <div className="row">
            <Link className="btn" to="/write">Share your writing</Link>
            <Link className="btn ghost" to="/library">Read the library</Link>
          </div>
        </div>
        <div className="arch"><Olive /><div className="calli big">زوراء</div><span>Zawraa</span></div>
      </section>

      <section className="wrap sec">
        <Reveal><h2>Browse by kind</h2><Divider /></Reveal>
        <div className="grid">
          {cats.map((c, i) => (
            <Reveal key={c._id} delay={i * 80}>
              <Link to={`/library?category=${c._id}`} className="card kind"><h3>{c.name}</h3><span>Open</span></Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap sec">
        <Reveal><h2>Fresh from our students</h2><Divider /></Reveal>
        {latest.length === 0 && <p className="empty">Nothing published yet. Be the first to share.</p>}
        <div className="grid">{latest.map((w) => <WritingCard key={w._id} w={w} onOpen={setOpen} />)}</div>
      </section>
      <Reader w={open} onClose={() => setOpen(null)} />
    </>
  );
}
