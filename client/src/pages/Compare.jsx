import { useEffect, useState } from 'react';
import { compare, listScans } from '../api.js';

const win = (better, side) => (better === side ? 'bg-leaf/15 font-semibold' : '');

export default function Compare() {
  const [scans, setScans] = useState([]);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => { listScans().then(setScans).catch((e) => setError(e.message)); }, []);

  async function run() {
    setBusy(true); setError(''); setResult(null);
    try { setResult(await compare(a, b)); } catch (e) { setError(e.message); }
    setBusy(false);
  }

  const select = (value, set, label) => (
    <label className="block text-sm font-semibold">
      {label}
      <select value={value} onChange={(e) => set(e.target.value)} className="mt-1 w-full rounded-md border-2 border-ink/30 bg-white px-3 py-2 font-normal">
        <option value="">Choose a saved product</option>
        {scans.map((s) => <option key={s._id} value={s._id}>{s.productName || 'Unnamed product'}</option>)}
      </select>
    </label>
  );

  if (scans.length < 2 && !error) return <p className="text-lg">Scan at least two products to compare them.</p>;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl font-extrabold">Compare two products</h1>
      <div className="grid gap-4 sm:grid-cols-2">{select(a, setA, 'First product')}{select(b, setB, 'Second product')}</div>
      <button onClick={run} disabled={!a || !b || a === b || busy} className="rounded-md bg-leaf px-4 py-3 font-semibold text-white disabled:opacity-50 cursor-pointer">
        {busy ? 'Comparing…' : 'Compare'}
      </button>
      {error && <p role="alert" className="border-l-8 border-flag bg-flag/10 p-3">{error}</p>}
      {result && (
        <div className="space-y-4">
          <p className="font-display text-2xl font-bold">{result.headline}</p>
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b-2 border-ink"><th className="py-2 w-1/4"></th>
              <th>{scans.find((s) => s._id === a)?.productName}</th><th>{scans.find((s) => s._id === b)?.productName}</th></tr></thead>
            <tbody>
              {result.rows.map((r, i) => (
                <tr key={i} className="border-b border-ink/15 align-top">
                  <td className="py-2 font-semibold">{r.aspect}</td>
                  <td className={`p-2 ${win(r.better, 'a')}`}>{r.a}</td>
                  <td className={`p-2 ${win(r.better, 'b')}`}>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{result.advice}</p>
        </div>
      )}
    </div>
  );
}
