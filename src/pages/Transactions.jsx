import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useExpenses } from '../hooks/useExpenses';
import styles from './Transactions.module.css';

const CATEGORIES = ['All', 'Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Savings', 'Other'];

export default function Transactions() {
  const navigate = useNavigate();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const { expenses, loading, error, removeExpense } = useExpenses(selectedMonth, selectedYear);
  const [category, setCategory] = useState('All');
  const [date, setDate] = useState('');
  const [editingId, setEditingId] = useState(null);

  const filtered = expenses.filter(e => {
    const catOk = category === 'All' || e.category === category;
    const dateOk = !date || e.date.slice(0, 10) === date;
    return catOk && dateOk;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await removeExpense(id);
    } catch { /* toast shown by hook */ }
  };

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        <div className={styles.topBar}>
          <h1 className={styles.pageTitle}>Transactions</h1>
          <button className={styles.addBtn} onClick={() => navigate('/add-expense')}>+ Add Expense</button>
        </div>

        <div className={styles.filters}>
          <select className={styles.filterInput} value={category} onChange={e => setCategory(e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input type="date" className={styles.filterInput} value={date} onChange={e => setDate(e.target.value)} />
          <select className={styles.filterInput} value={selectedMonth} onChange={e => setSelectedMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2026, i, 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select className={styles.filterInput} value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          {(category !== 'All' || date) && (
            <button className={styles.clearBtn} onClick={() => { setCategory('All'); setDate(''); }}>Clear</button>
          )}
          <span className={styles.count}>{filtered.length} results</span>
        </div>

        {error && <div style={{ color: '#e74c3c', padding: '8px 0' }}>Error: {error}</div>}

        <div className={styles.tableCard}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#8888aa' }}>Loading expenses…</div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className={styles.empty}>No expenses found</td></tr>
                ) : filtered.map(e => (
                  <tr key={e._id}>
                    <td className={styles.activityCell}>{e.description || '—'}</td>
                    <td>
                      <span className={styles.badge} style={{ background: '#f0ecff', color: '#6c3ce1' }}>
                        {e.category}
                      </span>
                    </td>
                    <td>{new Date(e.date).toLocaleDateString()}</td>
                    <td style={{ color: '#e74c3c', fontWeight: 700 }}>
                      -${Number(e.amount).toFixed(2)}
                    </td>
                    <td>
                      <button
                        className={styles.clearBtn}
                        style={{ color: '#e74c3c', marginLeft: 0 }}
                        onClick={() => handleDelete(e._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
