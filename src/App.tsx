import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { currentUser } from './auth';
import Welcome from './pages/Welcome';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import Placeholder from './pages/Placeholder';

function Private({ children }: { children: ReactNode }) {
  return currentUser() ? <>{children}</> : <Navigate to="/" replace />;
}

function Public({ children }: { children: ReactNode }) {
  return currentUser() ? <Navigate to="/home" replace /> : <>{children}</>;
}

const SOON = 'Questa sezione è in costruzione e arriverà nella prossima fase.';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Public><Welcome /></Public>} />
        <Route path="/registrati" element={<Public><Register /></Public>} />
        <Route path="/accedi" element={<Public><Login /></Public>} />
        <Route path="/home" element={<Private><Home /></Private>} />
        <Route
          path="/rifiuti"
          element={
            <Private>
              <Placeholder
                title="Rifiuti Smart"
                img="/img/card-rifiuti.png"
                wip
                text="Stiamo lavorando a questa funzione: presto potrai segnalare e gestire i rifiuti in modo intelligente."
                note="Torna a trovarci nelle prossime versioni di RAISE."
              />
            </Private>
          }
        />
        <Route path="/nasoni" element={<Private><Placeholder title="Nasoni" img="/img/card-nasoni.png" text="La mappa dei nasoni di Roma sta arrivando." note={SOON} /></Private>} />
        <Route path="/mobilita" element={<Private><Placeholder title="Mobilità" img="/img/card-mobilita.png" text="Percorsi e biglietti stanno arrivando." note={SOON} /></Private>} />
        <Route path="/bagni" element={<Private><Placeholder title="Bagni pubblici" img="/img/card-bagni.png" text="La mappa dei bagni pubblici sta arrivando." note={SOON} /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
