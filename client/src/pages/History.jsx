import { useEffect, useState } from 'react';
import { listScans, removeScan } from '../api.js';
import Analysis from '../components/Analysis.jsx';

export default function History() {
  const [scans, setScans] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { listScans().then(setScans).catch((e) => setError(e.message)); }, []);

  async function del(id) {
    await removeScan(id);
    setScans((s) => s.filter((x) => x._id !== id));
    if (open === id) setOpen(null);
  }

  if (error) return <p role="alert">{error}</p>;
  if (!scans) return <p>Loading your scans…</p>;
  if (!scans.length) return <p className="text-lg">Nothing saved yet. Scan a label and it will appear here.</p>;

  return (
    <ul className="space-y-6">
      {scans.map((s) => (
        <li key={s._id} className="border-b border-ink/20 pb-6">
          <div className="flex items-center justify-between gap-3">
            <button onClick={() => setOpen(open === s._id ? null : s._id)} className="text-left cursor-pointer" aria-expanded={open === s._id}>
              <span className="font-display text-xl font-bold">{s.productName || 'Unnamed product'}</span>
              <span className="block text-sm text-ink/70">{new Date(s.createdAt).toLocaleDateString()}</span>
            </button>
            <button onClick={() => del(s._id)} className="text-sm text-flag underline cursor-pointer">Delete</button>
          </div>
          {open === s._id && <div className="mt-6"><Analysis scan={s} /></div>}
        </li>
      ))}
    </ul>
  );
}
