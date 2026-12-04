import { useNavigate } from 'react-router-dom';
import { currentUser, logout } from '../auth';
import NavBar from '../NavBar';
import { Screen } from '../ui';

export default function Profile() {
  const nav = useNavigate();
  const user = currentUser();
  const initial = (user?.nickname || '?').charAt(0).toUpperCase();

  return (
    <Screen className="tabpage">
      <h1 className="title">Profilo</h1>

      <div className="panel profile">
        <div className="avatar">{initial}</div>
        <p className="nick">{user?.nickname}</p>
        <p className="mail">{user?.email}</p>
      </div>

      <div className="panel list">
        <div className="row">
          <span>Preferiti</span>
          <span className="soon">in arrivo</span>
        </div>
        <div className="row">
          <span>Notifiche</span>
          <span className="soon">in arrivo</span>
        </div>
      </div>

      <button
        className="btn wide"
        onClick={() => {
          logout();
          nav('/', { replace: true });
        }}
      >
        Esci
      </button>

      <p className="credits about">
        RAISE · progetto scolastico non commerciale, codice aperto su{' '}
        <a href="https://github.com/marcoface-cyber/raise" target="_blank" rel="noreferrer">GitHub</a> (contatti: issue del repository).
        Dati: © OpenStreetMap, <a href="https://transitous.org/sources/" target="_blank" rel="noreferrer">Transitous</a>, Roma Mobilità.
      </p>

      <NavBar />
    </Screen>
  );
}
