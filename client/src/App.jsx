import { NavLink, Route, Routes } from 'react-router-dom';
import Scan from './pages/Scan.jsx';
import History from './pages/History.jsx';
import Compare from './pages/Compare.jsx';

const link = ({ isActive }) =>
  `px-1 pb-1 border-b-2 ${isActive ? 'border-ink font-semibold' : 'border-transparent text-ink/70 hover:text-ink'}`;

export default function App() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24">
      <header className="flex items-baseline justify-between py-6">
        <span className="font-display text-2xl font-extrabold tracking-tight">LabelLens</span>
        <nav className="flex gap-5 text-sm">
          <NavLink to="/" end className={link}>Scan</NavLink>
          <NavLink to="/history" className={link}>History</NavLink>
          <NavLink to="/compare" className={link}>Compare</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Scan />} />
          <Route path="/history" element={<History />} />
          <Route path="/compare" element={<Compare />} />
        </Routes>
      </main>
    </div>
  );
}
