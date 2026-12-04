import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { currentUser } from './auth';
import Welcome from './pages/Welcome';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Nasoni from './pages/Nasoni';
import Mappa from './pages/Mappa';
import Bagni from './pages/Bagni';
import Scansiona from './pages/Scansiona';
import Mobilita from './pages/Mobilita';
import Acquista from './pages/Acquista';
import Biglietti from './pages/Biglietti';
import Rifiuti from './pages/Rifiuti';

function Private({ children }: { children: ReactNode }) {
  return currentUser() ? <>{children}</> : <Navigate to="/" replace />;
}

function Public({ children }: { children: ReactNode }) {
  return currentUser() ? <Navigate to="/home" replace /> : <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Public><Welcome /></Public>} />
        <Route path="/registrati" element={<Public><Register /></Public>} />
        <Route path="/accedi" element={<Public><Login /></Public>} />
        <Route path="/home" element={<Private><Home /></Private>} />
        <Route path="/rifiuti" element={<Private><Rifiuti /></Private>} />
        <Route path="/nasoni" element={<Private><Nasoni /></Private>} />
        <Route path="/mobilita" element={<Private><Mobilita /></Private>} />
        <Route path="/mobilita/acquista" element={<Private><Acquista /></Private>} />
        <Route path="/bagni" element={<Private><Bagni /></Private>} />
        <Route path="/mappa" element={<Private><Mappa /></Private>} />
        <Route path="/scansiona" element={<Private><Scansiona /></Private>} />
        <Route path="/biglietti" element={<Private><Biglietti /></Private>} />
        <Route path="/profilo" element={<Private><Profile /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
