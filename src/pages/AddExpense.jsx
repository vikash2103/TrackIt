import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useExpenses } from '../hooks/useExpenses';
import { validateExpenseForm } from '../utils/validators';
import styles from './AddExpense.module.css';

const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Savings', 'Other'];

export default function AddExpense() {
  const navigate = useNavigate();
  const now = new Date();
  const { addExpense } = useExpenses(now.getMonth() + 1, now.getFullYear());
  const [form, setForm] = useState({
    amount: '',
    category: 'Food',
    date: now.toISOString().slice(0, 10),
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = key => e => setForm(p => ({ ...p, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const { isValid, errors: valErrors } = validateExpenseForm(form);
    if (!isValid) { setErrors(valErrors); return; }
    setErrors({});
    setSubmitting(true);
    try {
      await addExpense(form);
      setSaved(true);
      setTimeout(() => navigate('/transactions'), 1000);
    } catch {
      // toast shown by hook
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        <h1 className={styles.pageTitle}>Add Expense</h1>

        {saved && <div className={styles.success}>✓ Expense saved! Redirecting…</div>}

        <div className={styles.formCard}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label>Amount ($)</label>
              <input
                type="number" min="0.01" step="0.01" placeholder="0.00"
                value={form.amount} onChange={set('amount')}
              />
              {errors.amount && <span className={styles.fieldError}>{errors.amount}</span>}
            </div>
            <div className={styles.field}>
              <label>Category</label>
              <select value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <span className={styles.fieldError}>{errors.category}</span>}
            </div>
            <div className={styles.field}>
              <label>Date</label>
              <input type="date" value={form.date} onChange={set('date')} />
              {errors.date && <span className={styles.fieldError}>{errors.date}</span>}
            </div>
            <div className={styles.field}>
              <label>Description</label>
              <textarea
                rows={3} placeholder="What did you spend on?"
                value={form.description} onChange={set('description')}
              />
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.cancelBtn} onClick={() => navigate(-1)}>
                Cancel
              </button>
              <button type="submit" className={styles.saveBtn} disabled={submitting}>
                {submitting ? 'Saving…' : 'Save Expense'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
