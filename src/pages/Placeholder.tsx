import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../NavBar';
import { BackButton, Screen } from '../ui';

type Props = {
  title: string;
  img?: string;
  icon?: ReactNode;
  wip?: boolean;
  text: string;
  note: string;
  /** Pagina della barra in basso: mostra la barra al posto della freccia indietro. */
  tab?: boolean;
};

export default function Placeholder({ title, img, icon, wip, text, note, tab }: Props) {
  const nav = useNavigate();
  return (
    <Screen className={`wip ${tab ? 'tabpage' : ''}`}>
      {!tab && <BackButton to="/home" />}
      <h1 className="title">{title}</h1>
      <div className="wip-card">
        {img ? <img src={img} alt="" /> : <div className="wip-icon">{icon}</div>}
        {wip && (
          <div className="tape">
            <span>LAVORI IN CORSO</span>
          </div>
        )}
        <p>{text}</p>
        <p className="muted">{note}</p>
      </div>
      {tab ? (
        <NavBar />
      ) : (
        <button className="btn" onClick={() => nav('/home')}>
          Torna alla Home
        </button>
      )}
    </Screen>
  );
}
