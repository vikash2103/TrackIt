import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useExpenses } from '../hooks/useExpenses';
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
} from 'recharts';

const COLORS = ['#6c3ce1', '#e74c3c', '#f39c12', '#2ecc71', '#3498db', '#9b59b6', '#1abc9c'];

export default function Reports() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const { summary, loading } = useExpenses(month, year);

  const pieData = (summary?.byCategory || []).map(c => ({
    name: c.category,
    value: c.total,
  }));

  const barData = (summary?.dailyBreakdown || []).map(d => ({
    day: d.day.slice(5), // MM-DD
    amount: d.amount,
  }));

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f7f6fb' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: '40px 32px', overflowY: 'auto' }}>
        <h1 style={{ color: '#2c2c54', marginBottom: 24 }}>Expense Reports</h1>

        {/* Month/Year selector */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
          <select
            value={month}
            onChange={e => setMonth(Number(e.target.value))}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e0e0ef' }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2026, i, 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e0e0ef' }}
          >
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {loading && <div style={{ textAlign: 'center', color: '#8888aa' }}>Loading reports…</div>}

        {!loading && summary && (
          <>
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ background: '#fff', borderRadius: 12, padding: '20px 28px', boxShadow: '0 2px 12px #e0e0ef' }}>
                <p style={{ color: '#8888aa', fontSize: 13, margin: 0 }}>Total Spent</p>
                <p style={{ color: '#e74c3c', fontWeight: 700, fontSize: 28, margin: '4px 0 0' }}>
                  ${summary.totalSpent?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 12, padding: '20px 28px', boxShadow: '0 2px 12px #e0e0ef' }}>
                <p style={{ color: '#8888aa', fontSize: 13, margin: 0 }}>Categories</p>
                <p style={{ color: '#6c3ce1', fontWeight: 700, fontSize: 28, margin: '4px 0 0' }}>
                  {summary.byCategory?.length || 0}
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
              {/* Pie Chart */}
              <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px #e0e0ef' }}>
                <h3 style={{ color: '#2c2c54', marginBottom: 16 }}>Spending by Category</h3>
                {pieData.length === 0 ? (
                  <p style={{ color: '#8888aa', textAlign: 'center', padding: 40 }}>No data for this period</p>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={v => [`$${v.toFixed(2)}`, 'Amount']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Bar Chart */}
              <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px #e0e0ef' }}>
                <h3 style={{ color: '#2c2c54', marginBottom: 16 }}>Daily Spending</h3>
                {barData.length === 0 ? (
                  <p style={{ color: '#8888aa', textAlign: 'center', padding: 40 }}>No data for this period</p>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={barData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f8" />
                      <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#8888aa' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#8888aa' }} />
                      <Tooltip formatter={v => [`$${v.toFixed(2)}`, 'Spent']} />
                      <Bar dataKey="amount" fill="#6c3ce1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Category breakdown table */}
            <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px #e0e0ef' }}>
              <h3 style={{ color: '#2c2c54', marginBottom: 16 }}>Category Breakdown</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #f0f0f8' }}>
                    <th style={{ textAlign: 'left', padding: '8px 12px', color: '#8888aa', fontWeight: 600 }}>Category</th>
                    <th style={{ textAlign: 'right', padding: '8px 12px', color: '#8888aa', fontWeight: 600 }}>Count</th>
                    <th style={{ textAlign: 'right', padding: '8px 12px', color: '#8888aa', fontWeight: 600 }}>Total</th>
                    <th style={{ textAlign: 'right', padding: '8px 12px', color: '#8888aa', fontWeight: 600 }}>%</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.byCategory.map(c => (
                    <tr key={c.category} style={{ borderBottom: '1px solid #f0f0f8' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 500 }}>{c.category}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#8888aa' }}>{c.count}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: '#6c3ce1' }}>
                        ${c.total.toFixed(2)}
                      </td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#8888aa' }}>
                        {c.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
