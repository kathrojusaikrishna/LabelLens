import { useState } from 'react';
import { analyze, shrink } from '../api.js';
import Analysis from '../components/Analysis.jsx';

const btn = 'rounded-md px-4 py-3 font-semibold cursor-pointer';

export default function Scan() {
  const [file, setFile] = useState(null);
  const [concerns, setConcerns] = useState(localStorage.getItem('ll_concerns') || '');
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [scan, setScan] = useState(null);

  const pick = (e) => { setFile(e.target.files[0] || null); setScan(null); setError(''); };

  async function run() {
    setBusy(true); setError('');
    try {
      localStorage.setItem('ll_concerns', concerns);
      setScan(await analyze(await shrink(file), concerns, price));
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  return (
    <div className="space-y-8">
      <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight max-w-xl">
        Read the label before you put it in the basket.
      </h1>

      <div className="flex flex-wrap gap-3">
        <label className={`${btn} bg-ink text-mist`}>
          Take a photo
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} />
        </label>
        <label className={`${btn} border-2 border-ink`}>
          Upload an image
          <input type="file" accept="image/*" className="sr-only" onChange={pick} />
        </label>
      </div>

      {file && (
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr] items-start">
          <img src={URL.createObjectURL(file)} alt="Label to scan" className="w-48 rounded-md" />
          <div className="space-y-3">
            <label className="block text-sm font-semibold">
              Health concerns (optional)
              <input value={concerns} onChange={(e) => setConcerns(e.target.value)} placeholder="Peanut allergy, diabetes, vegan"
                className="mt-1 w-full rounded-md border-2 border-ink/30 bg-white px-3 py-2 font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Price in ₹ (optional)
              <input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-40 rounded-md border-2 border-ink/30 bg-white px-3 py-2 font-normal" />
            </label>
            <button onClick={run} disabled={busy} className={`${btn} bg-leaf text-white disabled:opacity-60`}>
              {busy ? 'Reading the label…' : 'Analyze label'}
            </button>
          </div>
        </div>
      )}

      {error && <p role="alert" className="border-l-8 border-flag bg-flag/10 p-3">{error}</p>}
      {scan && <Analysis scan={scan} />}
    </div>
  );
}
