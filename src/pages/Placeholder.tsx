import { useNavigate } from 'react-router-dom';
import { BackButton, Screen } from '../ui';

type Props = {
  title: string;
  img: string;
  wip?: boolean;
  text: string;
  note: string;
};

export default function Placeholder({ title, img, wip, text, note }: Props) {
  const nav = useNavigate();
  return (
    <Screen className="wip">
      <BackButton to="/home" />
      <h1 className="title">{title}</h1>
      <div className="wip-card">
        <img src={img} alt="" />
        {wip && (
          <div className="tape">
            <span>LAVORI IN CORSO</span>
          </div>
        )}
        <p>{text}</p>
        <p className="muted">{note}</p>
      </div>
      <button className="btn" onClick={() => nav('/home')}>
        Torna alla Home
      </button>
    </Screen>
  );
}
