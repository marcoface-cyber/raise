import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, verify } from '../auth';
import { ArrowRight, Screen } from '../ui';

type Card = {
  path: string;
  name: string;
  desc: string;
  img: string;
  art: { size: number; top: number; dx?: number };
  badge?: string;
};

const CARDS: Card[] = [
  { path: '/rifiuti', name: 'Rifiuti Smart', desc: 'Segnala e gestisci i rifiuti in modo intelligente', img: '/img/card-rifiuti.png', art: { size: 142, top: 21 } },
  { path: '/nasoni', name: 'Nasoni', desc: 'Mappa dei nasoni con indicazioni per raggiungerli', img: '/img/card-nasoni.png', art: { size: 142, top: 12 } },
  { path: '/mobilita', name: 'Mobilità', desc: 'Muoviti in città in modo intelligente', img: '/img/card-mobilita.png', art: { size: 132, top: 18 } },
  { path: '/bagni', name: 'Bagni pubblici', desc: 'Trova e segnala bagni pubblici', img: '/img/card-bagni.png', art: { size: 100, top: 24 } },
];

export default function Home() {
  const nav = useNavigate();
  useEffect(() => {
    verify().then((ok) => {
      if (!ok) nav('/', { replace: true });
    });
  }, [nav]);
  return (
    <Screen className="home">
      <button
        className="logout"
        onClick={() => {
          logout();
          nav('/', { replace: true });
        }}
      >
        Esci
      </button>

      <header className="home-head">
        <p className="small">BENVENUTO IN</p>
        <p className="big">RAISE</p>
        <p className="sub">Scegli la tua attività</p>
      </header>

      <section className="grid">
        {CARDS.map((c) => (
          <button key={c.path} className="card" onClick={() => nav(c.path)} aria-label={c.name}>
            <span className="name">{c.name}</span>
            <img
              className="art"
              src={c.img}
              alt=""
              style={{ width: c.art.size, height: c.art.size, top: c.art.top }}
            />
            {c.badge && <span className="badge">{c.badge}</span>}
            <span className="desc">{c.desc}</span>
            <span className="go">
              <ArrowRight />
            </span>
          </button>
        ))}
      </section>

      <nav className="navbar">
        <div className="navbar-inner">
          <button className="tab" aria-current="page">
            <img src="/img/home-icon.png" alt="" />
            Home
          </button>
        </div>
      </nav>
    </Screen>
  );
}
