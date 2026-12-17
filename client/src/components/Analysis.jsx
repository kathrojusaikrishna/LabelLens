const verdict = {
  good: ['Looks fine', 'border-leaf bg-leaf/10'],
  okay: ['Okay, with notes', 'border-amber bg-amber/10'],
  caution: ['Check before you buy', 'border-flag bg-flag/10'],
};
const bar = { none: 'border-leaf', low: 'border-amber', high: 'border-flag' };
const attn = { allergen: 'Allergen', warning: 'Warning', personal: 'For you' };

const Section = ({ title, children }) => (
  <section>
    <h3 className="font-display text-xl font-bold mb-3">{title}</h3>
    {children}
  </section>
);

export default function Analysis({ scan }) {
  const a = scan.analysis;
  const v = verdict[a.verdict?.level] || verdict.okay;
  const facts = [
    ['Expiry', a.dates?.expiry], ['Made', a.dates?.manufactured],
    ['Storage', a.storage], ['How to use', a.usage],
  ].filter(([, val]) => val);

  return (
    <article className="space-y-9">
      <header className="flex gap-4 items-center">
        {scan.imageUrl && <img src={scan.imageUrl} alt="Scanned label" className="h-24 w-24 rounded-md object-cover" />}
        <div>
          <h2 className="font-display text-3xl font-extrabold leading-tight">{a.productName || 'Unnamed product'}</h2>
          <p className="text-ink/70">{[a.brand, a.category, a.price && `₹${a.price}`].filter(Boolean).join(', ')}</p>
        </div>
      </header>

      <p className="text-lg max-w-prose">{a.summary}</p>

      <div className={`border-l-8 p-4 ${v[1]}`}>
        <p className="font-display text-xl font-bold">{v[0]}</p>
        <ul className="mt-1 list-disc pl-5 text-sm">{a.verdict?.reasons?.map((r, i) => <li key={i}>{r}</li>)}</ul>
      </div>

      {a.attention?.length > 0 && (
        <Section title="Pay attention">
          <ul className="space-y-2">
            {a.attention.map((x, i) => (
              <li key={i} className="flex gap-3 border-2 border-ink bg-amber/20 px-3 py-2">
                <span className="font-semibold shrink-0 w-20">{attn[x.type] || 'Note'}</span>
                <span>{x.text}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {a.ingredients?.length > 0 && (
        <Section title="Ingredients">
          <ul className="space-y-3">
            {a.ingredients.map((g, i) => (
              <li key={i} className={`border-l-4 pl-3 ${bar[g.concern] || bar.none}`}>
                <span className="font-semibold">{g.name}</span>
                <span className="text-ink/70"> – {g.purpose}</span>
                {g.note && <p className="text-sm">{g.note}</p>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {a.nutrition?.items?.length > 0 && (
        <Section title={`Nutrition${a.nutrition.servingSize ? `, per ${a.nutrition.servingSize}` : ''}`}>
          <table className="w-full text-left text-sm">
            <tbody>
              {a.nutrition.items.map((n, i) => (
                <tr key={i} className="border-b border-ink/15">
                  <td className="py-2">{n.nutrient}</td>
                  <td className="py-2 font-semibold">{n.amount}</td>
                  <td className="py-2 text-ink/70">{n.dailyValuePct != null && `${n.dailyValuePct}% daily`}</td>
                  <td className={`py-2 ${n.level === 'high' ? 'text-flag font-semibold' : 'text-ink/70'}`}>{n.level}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {a.nutrition.takeaway && <p className="mt-3">{a.nutrition.takeaway}</p>}
        </Section>
      )}

      {facts.length > 0 && (
        <Section title="Dates, storage and use">
          <dl className="grid grid-cols-[7rem_1fr] gap-y-2">
            {facts.map(([k, val]) => (<><dt key={k} className="font-semibold">{k}</dt><dd key={k + 'v'}>{val}</dd></>))}
          </dl>
        </Section>
      )}

      {a.packaging && (
        <Section title="Packaging and disposal">
          {a.packaging.materials?.length > 0 && <p className="font-semibold">{a.packaging.materials.join(', ')}</p>}
          <p>{a.packaging.disposal}</p>
        </Section>
      )}
    </article>
  );
}
