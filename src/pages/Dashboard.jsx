import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../hooks/useExpenses';
import { getBudget } from '../services/expenseService';
import { useState, useEffect } from 'react';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const now = new Date();
  const { expenses, summary, loading } = useExpenses(now.getMonth() + 1, now.getFullYear());
  const [budgetData, setBudgetData] = useState(null);

  useEffect(() => {
    getBudget(now.getMonth() + 1, now.getFullYear())
      .then(d => setBudgetData(d.budget))
      .catch(err => console.error('[Dashboard] budget:', err.response?.data?.message));
  }, []);

  const recent = expenses.slice(0, 4);
  const totalSpent = summary?.totalSpent || 0;
  const totalBudget = budgetData?.totalBudget || 0;
  const progressPercent = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

  const expenseStats = (summary?.dailyBreakdown || []).slice(-7).map(d => ({
    day: d.day.slice(5),
    amount: d.amount,
  }));

  const monthlyExpenses = (summary?.byCategory || []).map(c => ({
    label: c.category,
    amount: `$${c.total.toFixed(0)}`,
  }));

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>

        <div className={styles.greeting}>
          <h1 className={styles.greetTitle}>Welcome back, {user?.name?.split(' ')[0] || 'User'}!</h1>
          <p className={styles.greetSub}>Here's your expense summary</p>
        </div>

        <div className={styles.contentRow}>
          {/* LEFT PANEL */}
          <div className={styles.leftPanel}>

            {/* Balance Card */}
            <div className={styles.balanceCard}>
              <p className={styles.balanceLabel}>Total Spent This Month</p>
              <p className={styles.balanceAmount} style={{ color: totalSpent > 0 ? '#e74c3c' : '#2ecc71' }}>
                ${totalSpent.toFixed(2)}
              </p>
              <div className={styles.cardNumRow}>
                <span className={styles.cardNum}>{user?.email || '—'}</span>
              </div>
            </div>

            {/* Budget */}
            <div className={styles.incomeRow}>
              <div className={styles.budgetBox} style={{ flex: 1 }}>
                <div className={styles.budgetRow}>
                  <div>
                    <p className={styles.budgetLabel}>Monthly Budget</p>
                    <p className={styles.budgetValue}>${totalBudget.toFixed(2)}</p>
                  </div>
                  <div className={styles.budgetDivider} />
                  <div>
                    <p className={styles.budgetLabel}>Spent</p>
                    <p className={styles.spentValue}>${totalSpent.toFixed(2)}</p>
                  </div>
                  <div className={styles.budgetDivider} />
                  <div>
                    <p className={styles.budgetLabel}>Remaining</p>
                    <p style={{ color: '#2ecc71', fontWeight: 700 }}>
                      ${Math.max(0, totalBudget - totalSpent).toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{
                      width: `${progressPercent}%`,
                      background: progressPercent >= 100 ? '#e74c3c' : progressPercent >= 80 ? '#f39c12' : '#6c3ce1',
                    }}
                  />
                </div>
                <p style={{ fontSize: 12, color: '#8888aa', margin: '4px 0 0' }}>
                  {progressPercent.toFixed(1)}% used
                </p>
              </div>
            </div>

            {/* Recent Payments */}
            <div className={styles.recentCard}>
              <h3 className={styles.sectionTitle}>Recent Expenses</h3>
              {loading ? (
                <p style={{ color: '#8888aa', padding: '16px 0' }}>Loading…</p>
              ) : (
                <div className={styles.paymentList}>
                  {recent.length === 0 ? (
                    <p style={{ color: '#8888aa', padding: '16px 0' }}>No expenses yet</p>
                  ) : recent.map((e, i) => (
                    <div key={e._id} className={`${styles.paymentRow} ${i === recent.length - 1 ? styles.last : ''}`}>
                      <div className={styles.paymentLeft}>
                        <span className={styles.dot} style={{ background: '#e74c3c' }} />
                        <div>
                          <p className={styles.paymentName}>{e.description || e.category}</p>
                          <p className={styles.paymentMeta}>{new Date(e.date).toLocaleDateString()} · {e.category}</p>
                        </div>
                      </div>
                      <div className={styles.paymentRight}>
                        <span className={styles.paymentAmount} style={{ color: '#e74c3c' }}>
                          -${Number(e.amount).toFixed(2)}
                        </span>
                        <span className={styles.arrow}>›</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button
                onClick={() => navigate('/transactions')}
                style={{ marginTop: 12, background: 'none', border: '1px solid #6c3ce1', color: '#6c3ce1', borderRadius: 8, padding: '6px 16px', cursor: 'pointer', fontWeight: 600 }}
              >
                View All
              </button>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className={styles.rightPanel}>

            {/* Expense Statistics */}
            <div className={styles.statsCard}>
              <div className={styles.cardHeader}>
                <h3 className={styles.sectionTitle}>Expense Statistics (Last 7 Days)</h3>
              </div>
              {expenseStats.length === 0 ? (
                <p style={{ color: '#8888aa', padding: '40px 0', textAlign: 'center' }}>No data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={expenseStats} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#6c3ce1" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#6c3ce1" stopOpacity={0}    />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f8" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#8888aa', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip formatter={v => [`$${v}`, 'Amount']} />
                    <Area type="monotone" dataKey="amount" stroke="#6c3ce1" strokeWidth={2.5} fill="url(#purpleGrad)" dot={{ r: 4, fill: '#6c3ce1', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Monthly Expenses by Category */}
            <div className={styles.monthlyCard}>
              <div className={styles.cardHeader}>
                <h3 className={styles.sectionTitle}>Monthly by Category</h3>
                <button className={styles.editBtn} onClick={() => navigate('/budget')}>Edit Budget</button>
              </div>
              {monthlyExpenses.length === 0 ? (
                <p style={{ color: '#8888aa', textAlign: 'center', padding: '20px 0' }}>No expenses this month</p>
              ) : (
                <div className={styles.expenseGrid}>
                  {monthlyExpenses.map(({ label, amount }) => (
                    <div key={label} className={styles.expenseBox}>
                      <p className={styles.expenseLabel}>{label}</p>
                      <p className={styles.expenseAmount}>{amount}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
