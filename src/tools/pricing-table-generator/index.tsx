import { useState } from 'react';
import { Note, OutputPanel, SnippetPreview, TextField, esc } from '../../components/batch29';

interface Plan { name: string; price: string; features: string }
export default function PricingTableGenerator() {
  const [plans, setPlans] = useState<Plan[]>([
    { name: 'Free', price: '0', features: 'All 600 tools\nNo sign-up\nNo uploads' },
    { name: 'Pro', price: '9', features: 'Everything in Free\nPriority support\nEarly access' },
    { name: 'Team', price: '29', features: 'Everything in Pro\n5 seats\nShared workspace' },
  ]);
  const [highlight, setHighlight] = useState(1);
  const set = (i: number, key: keyof Plan, v: string) =>
    setPlans((p) => p.map((plan, j) => (j === i ? { ...plan, [key]: v } : plan)));
  const html = `<section class="pricing">
${plans.map((p, i) => `  <article class="plan${i === highlight ? ' plan-featured' : ''}">
${i === highlight ? '    <span class="plan-badge">Most popular</span>\n' : ''}    <h3>${esc(p.name)}</h3>
    <p class="plan-price">$${esc(p.price)}<span>/month</span></p>
    <ul>
${p.features.split('\n').filter(Boolean).map((f) => `      <li>${esc(f.trim())}</li>`).join('\n')}
    </ul>
    <a class="plan-btn" href="/signup">Choose ${esc(p.name)}</a>
  </article>`).join('\n')}
</section>

<style>
.pricing {
  display: grid; gap: 20px; padding: 32px 16px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  font-family: system-ui, sans-serif; max-width: 1080px; margin: auto;
}
.plan {
  position: relative; border: 1px solid #e5e7eb; border-radius: 18px;
  padding: 28px; background: #fff;
}
.plan-featured { border: 2px solid #7c3aed; box-shadow: 0 20px 40px rgba(124,58,237,.16); }
.plan-badge {
  position: absolute; top: -13px; left: 50%; transform: translateX(-50%);
  background: #7c3aed; color: #fff; padding: 4px 12px;
  border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap;
}
.plan-price { font-size: 40px; font-weight: 800; margin: 10px 0; }
.plan-price span { font-size: 15px; color: #6b7280; font-weight: 500; }
.plan ul { list-style: none; padding: 0; margin: 0 0 22px; display: grid; gap: 10px; }
.plan li::before { content: "✓ "; color: #7c3aed; font-weight: 700; }
.plan-btn {
  display: block; text-align: center; background: #7c3aed; color: #fff;
  padding: 12px; border-radius: 12px; text-decoration: none; font-weight: 700;
}
</style>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        {plans.map((p, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-3">
            <TextField label={`Plan ${i + 1} name`} value={p.name} onChange={(v) => set(i, 'name', v)} />
            <TextField label={`Plan ${i + 1} price ($/month)`} value={p.price} onChange={(v) => set(i, 'price', v)} />
            <div>
              <span className="label">Features (one per line)</span>
              <textarea aria-label={`Plan ${i + 1} features`} className="input resize-y" rows={3} value={p.features}
                onChange={(e) => set(i, 'features', e.target.value)} />
            </div>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <span className="label !mb-0">Highlighted plan:</span>
          {plans.map((p, i) => (
            <button key={i} type="button" aria-pressed={highlight === i}
              className={`chip ${highlight === i ? 'chip-active' : ''}`} onClick={() => setHighlight(i)}>{p.name}</button>
          ))}
        </div>
      </div>
      <SnippetPreview html={html} height={430} />
      <OutputPanel label="HTML + CSS code" value={html} downloadName="pricing.html" />
      <Note>Three plans with one highlighted. Prices are plain text in the snippet — wire the buttons to your checkout.</Note>
    </div>
  );
}
