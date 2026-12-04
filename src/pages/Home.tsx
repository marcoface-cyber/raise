import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { verify } from '../auth';
import NavBar from '../NavBar';
import { BagniIcon, MobilitaIcon, NasoniIcon, RifiutiIcon } from '../CardIcons';
import { ArrowRight, Screen } from '../ui';

type Card = {
  path: string;
  name: string;
  desc: string;
  Icon: () => React.JSX.Element;
};

const CARDS: Card[] = [
  { path: '/rifiuti', name: 'Rifiuti Smart', desc: 'Segnala e gestisci i rifiuti in modo intelligente', Icon: RifiutiIcon },
  { path: '/nasoni', name: 'Nasoni', desc: 'Mappa dei nasoni con indicazioni per raggiungerli', Icon: NasoniIcon },
  { path: '/mobilita', name: 'Mobilità', desc: 'Muoviti in città in modo intelligente', Icon: MobilitaIcon },
  { path: '/bagni', name: 'Bagni pubblici', desc: 'Trova e segnala bagni pubblici', Icon: BagniIcon },
];

export default function Home() {
  const nav = useNavigate();
  // blocca lo zoom con due dita (Safari su iPhone ignora user-scalable)
  useEffect(() => {
    const stop = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', stop);
    document.addEventListener('touchmove', stop, { passive: false });
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('gesturestart', stop);
      document.removeEventListener('touchmove', stop);
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    verify().then((ok) => {
      if (!ok) nav('/', { replace: true });
    });
  }, [nav]);
  return (
    <Screen className="home">
      <header className="home-head">
        <p className="small">BENVENUTO IN</p>
        <p className="big">RAISE</p>
        <p className="sub">Scegli la tua attività</p>
      </header>

      <section className="grid">
        {CARDS.map((c) => (
          <button key={c.path} className="card" onClick={() => nav(c.path)} aria-label={c.name}>
            <span className="name">{c.name}</span>
            <span className="art">
              <c.Icon />
            </span>
            <span className="desc">{c.desc}</span>
            <span className="go">
              <ArrowRight />
            </span>
          </button>
        ))}
      </section>

      <NavBar />
    </Screen>
  );
}
