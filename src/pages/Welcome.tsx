import { useNavigate } from 'react-router-dom';
import { Screen } from '../ui';

export default function Welcome() {
  const nav = useNavigate();
  return (
    <Screen className="welcome">
      <h1>BENVENUTO</h1>
      <img className="logo" src="/img/raise-logo.png" alt="RAISE – Rome AI Smart Experience" />
      <div className="actions">
        <button className="pill" style={{ fontSize: 24 }} onClick={() => nav('/registrati')}>
          Registrati
        </button>
        <p className="footer-line">
          Hai già un account? <button onClick={() => nav('/accedi')}>Accedi</button>
        </p>
      </div>
    </Screen>
  );
}
