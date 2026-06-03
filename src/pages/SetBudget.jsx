import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { getBudget, setBudget } from '../services/expenseService';
import { toast } from 'react-toastify';

const CATEGORY_KEYS = ['food', 'transport', 'entertainment', 'utilities', 'shopping', 'savings', 'other'];
const LABELS = { food: 'Food', transport: 'Transport', entertainment: 'Entertainment', utilities: 'Utilities', shopping: 'Shopping', savings: 'Savings', other: 'Other' };

export default function SetBudget() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [limits, setLimits] = useState({ food: '', transport: '', entertainment: '', utilities: '', shopping: '', savings: '', other: '' });
  const [budgetData, setBudgetData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getBudget(month, year);
        setBudgetData(data.budget);
        const cl = data.budget.categoryLimits || {};
        setLimits({
          food: cl.food || '',
          transport: cl.transport || '',
          entertainment: cl.entertainment || '',
          utilities: cl.utilities || '',
          shopping: cl.shopping || '',
          savings: cl.savings || '',
          other: cl.other || '',
        });
      } catch (err) {
        console.error('[SetBudget] load:', err.response?.data?.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [month, year]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const categoryLimits = {};
      CATEGORY_KEYS.forEach(k => { categoryLimits[k] = Number(limits[k]) || 0; });
      await setBudget({ month, year, categoryLimits });
      toast.success('Budget saved!');
      // Reload
      const data = await getBudget(month, year);
      setBudgetData(data.budget);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save budget';
      toast.error(msg);
      console.error('[SetBudget] save:', msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f7f6fb' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: '40px 32px' }}>
        <h1 style={{ color: '#2c2c54', marginBottom: 24 }}>Set Monthly Budget</h1>

        <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
          <select value={month} onChange={e => setMonth(Number(e.target.value))}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e0e0ef' }}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2026, i, 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select value={year} onChange={e => setYear(Number(e.target.value))}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e0e0ef' }}>
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {loading ? (
          <div style={{ color: '#8888aa' }}>Loading budget…</div>
        ) : (
          <form onSubmit={handleSave}>
            <div style={{ background: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 2px 12px #e0e0ef', maxWidth: 520 }}>
              <h3 style={{ color: '#2c2c54', marginBottom: 20 }}>Category Limits ($)</h3>
              {CATEGORY_KEYS.map(key => {
                const breakdown = budgetData?.categoryBreakdown?.[key];
                const pct = breakdown ? Number(breakdown.percentUsed) : 0;
                return (
                  <div key={key} style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <label style={{ fontWeight: 600, color: '#2c2c54' }}>{LABELS[key]}</label>
                      {breakdown && (
                        <span style={{ fontSize: 12, color: pct >= 80 ? '#e74c3c' : '#8888aa' }}>
                          ${breakdown.spent.toFixed(2)} / ${breakdown.limit.toFixed(2)} ({pct}%)
                        </span>
                      )}
                    </div>
                    <input
                      type="number" min="0" step="0.01" placeholder="0.00"
                      value={limits[key]}
                      onChange={e => setLimits(p => ({ ...p, [key]: e.target.value }))}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #e0e0ef', fontSize: 15 }}
                    />
                    {breakdown && breakdown.limit > 0 && (
                      <div style={{ height: 6, background: '#f0f0f8', borderRadius: 3, marginTop: 6 }}>
                        <div style={{
                          height: '100%', borderRadius: 3,
                          width: `${Math.min(100, pct)}%`,
                          background: pct >= 100 ? '#e74c3c' : pct >= 80 ? '#f39c12' : '#6c3ce1',
                          transition: 'width 0.4s',
                        }} />
                      </div>
                    )}
                  </div>
                );
              })}
              <button
                type="submit"
                disabled={saving}
                style={{ width: '100%', padding: '12px', background: '#6c3ce1', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 8 }}
              >
                {saving ? 'Saving…' : 'Save Budget'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
