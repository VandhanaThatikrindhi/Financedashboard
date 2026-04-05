import { useState, useEffect, useMemo } from 'react';
import { dashboardAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { HiOutlineWallet, HiOutlineArrowTrendingUp, HiOutlineArrowTrendingDown, HiOutlineCircleStack } from 'react-icons/hi2';

const COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#f97316', '#ec4899'];

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [trends, setTrends] = useState([]);
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [scrubberValue, setScrubberValue] = useState(100);

  useEffect(() => {
    Promise.all([
      dashboardAPI.getSummary(),
      dashboardAPI.getRecent(),
      dashboardAPI.getTrends(),
      dashboardAPI.getCategoryTotals()
    ]).then(([sumR, recR, trendR, catR]) => {
      setSummary(sumR.data);
      setRecentTransactions(recR.data);
      setTrends(trendR.data);
      setCategoryTotals(catR.data || []);
    }).catch(err => console.error('Dashboard load error:', err));
  }, []);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

  const stats = [
    { label: 'Net Balance', value: formatCurrency(summary?.netBalance), icon: <HiOutlineWallet />, color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
    { label: 'Total Income', value: formatCurrency(summary?.totalIncome), icon: <HiOutlineArrowTrendingUp />, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
    { label: 'Total Expenses', value: formatCurrency(summary?.totalExpenses), icon: <HiOutlineArrowTrendingDown />, color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
    { label: 'Ledger Count', value: summary?.totalTransactions || 0, icon: <HiOutlineCircleStack />, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  ];

  // Logic for the time scrubber
  const visibleTrends = useMemo(() => {
    if (trends.length <= 6) return trends;
    const viewSize = 6;
    const maxStart = trends.length - viewSize;
    const start = Math.floor((scrubberValue / 100) * maxStart);
    return trends.slice(start, start + viewSize);
  }, [trends, scrubberValue]);

  return (
    <div className="fade-in">
      {/* Stat Cards */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div className="stat-block" key={i}>
            <div className="stat-icon-wrapper" style={{ color: s.color, background: s.bg }}>
              {s.icon}
            </div>
            <div className="stat-info">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="charts-grid">
        <div className="ui-card chart-card trend-card-premium">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <HiOutlineArrowTrendingUp style={{ color: 'var(--income-green)', fontSize: '20px' }} />
              <h3 className="card-title" style={{ margin: 0 }}>Cashflow Trend</h3>
            </div>
            {trends.length > 6 && (
              <div className="scrubber-container" style={{ padding: 0, width: '150px' }}>
                <span className="scrubber-label">Past</span>
                <div className="scrubber-line">
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={scrubberValue} 
                    onChange={(e) => setScrubberValue(parseInt(e.target.value))}
                    style={{ width: '100%', cursor: 'pointer', opacity: 0.8 }}
                  />
                </div>
                <span className="scrubber-label">Now</span>
              </div>
            )}
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={visibleTrends} barGap={4}>
                <XAxis dataKey="period" tick={{ fill: '#737373', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={false} tickLine={false} width={65}
                  tickFormatter={v => {
                    if (Math.abs(v) >= 10000000) return '\u20B9' + (v / 10000000).toFixed(1) + 'Cr';
                    if (Math.abs(v) >= 100000) return '\u20B9' + (v / 100000).toFixed(1) + 'L';
                    if (Math.abs(v) >= 1000) return '\u20B9' + (v / 1000).toFixed(0) + 'k';
                    return '\u20B9' + v;
                  }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: '10px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
                  labelStyle={{ color: '#a3a3a3', fontSize: 12 }}
                  itemStyle={{ fontSize: 13 }}
                  formatter={(val) => formatCurrency(val)}
                />
                <Bar dataKey="totalIncome" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="totalExpenses" name="Expenses" fill="#ef4444" radius={[6, 6, 0, 0]} opacity={0.75} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ui-card chart-card" style={{ position: 'relative' }}>
          <h3 className="card-title">Spending by Category</h3>
          <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {categoryTotals.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={categoryTotals} 
                      dataKey="totalAmount" 
                      nameKey="category" 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={65} 
                      outerRadius={95} 
                      paddingAngle={4} 
                      strokeWidth={0}
                    >
                      {categoryTotals.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: '10px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
                      itemStyle={{ fontSize: 13, color: '#fff' }}
                      formatter={(val) => formatCurrency(val)}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pie-center-label">
                   <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>Total</div>
                   <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>
                     {formatCurrency(categoryTotals.reduce((acc, curr) => acc + curr.totalAmount, 0))}
                   </div>
                </div>
              </>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No category data yet</p>
            )}
          </div>
          {categoryTotals.length > 0 && (
            <div className="legend-grid" style={{ marginTop: '12px' }}>
              {categoryTotals.map((c, idx) => (
                <div key={idx} className="legend-item">
                  <span className="legend-dot" style={{ background: COLORS[idx % COLORS.length] }}></span>
                  <span className="legend-label">{c.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="ui-card table-card">
        <div className="table-card-header">
          <h3 className="card-title">Recent Ledgers</h3>
        </div>
        <div className="data-list">
          <div className="list-header grid-tx">
            <div>Date</div>
            <div>Description</div>
            <div>Type</div>
            <div style={{ textAlign: 'right' }}>Amount</div>
          </div>
          {recentTransactions.length === 0 && (
            <div className="empty-row">No recent transactions</div>
          )}
          {recentTransactions.map(tx => (
            <div className="list-row grid-tx" key={tx.id}>
              <div className="list-cell-muted">{tx.date}</div>
              <div>
                <div className="tx-desc">{tx.notes || 'Untitled'}</div>
                <div className="tx-category">{tx.category}</div>
              </div>
              <div><span className={`ui-badge ${tx.type?.toLowerCase()}`}>{tx.type}</span></div>
              <div style={{ textAlign: 'right', fontWeight: 600 }}>{formatCurrency(tx.amount)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


