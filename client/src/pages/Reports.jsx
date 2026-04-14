import { useEffect, useState } from 'react';
import api from '../api';
import { fmtDate, fmtAmount } from '../components/Helpers';

const STATUS_COLORS = {
  'Identified':    '#3B82F6',
  'In Development':'#D97706',
  'Submitted':     '#2F855A',
  'Under Review':  '#7C3AED',
  'Awarded':       '#0D9488',
  'Rejected':      '#DC2626',
  'Withdrawn':     '#9CA3AF',
};

function PieChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <p style={{ color: 'var(--muted)', fontSize: '.85rem' }}>No data.</p>;

  let cumulative = 0;
  const slices = data.map(d => {
    const pct = d.value / total;
    const startAngle = cumulative * 2 * Math.PI;
    cumulative += pct;
    const endAngle = cumulative * 2 * Math.PI;
    const x1 = 50 + 40 * Math.sin(startAngle);
    const y1 = 50 - 40 * Math.cos(startAngle);
    const x2 = 50 + 40 * Math.sin(endAngle);
    const y2 = 50 - 40 * Math.cos(endAngle);
    const large = pct > 0.5 ? 1 : 0;
    return { ...d, path: pct >= 1 ? null : `M 50 50 L ${x1} ${y1} A 40 40 0 ${large} 1 ${x2} ${y2} Z`, pct };
  });

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
      <svg viewBox="0 0 100 100" style={{ width: 130, height: 130, flexShrink: 0 }}>
        {slices.map((s, i) =>
          s.path
            ? <path key={i} d={s.path} fill={s.color} stroke="white" strokeWidth="1.5" />
            : <circle key={i} cx="50" cy="50" r="40" fill={s.color} />
        )}
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '.4rem' }}>
        {slices.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', fontSize: '.8rem' }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: s.color, flexShrink: 0 }} />
            <span style={{ color: 'var(--text)' }}>{s.label}</span>
            <span style={{ color: 'var(--muted)', fontWeight: 600 }}>({s.value})</span>
            <span style={{ color: 'var(--muted)' }}>{(s.pct * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/grants/stats'),
      api.get('/grants'),
    ]).then(([s, g]) => {
      setStats(s.data);
      setGrants(g.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Loading reports…</div>;

  const statusData = [
    { label: 'Identified',     value: stats.identified, color: STATUS_COLORS['Identified'] },
    { label: 'In Development', value: stats.inDev,      color: STATUS_COLORS['In Development'] },
    { label: 'Submitted',      value: stats.submitted,  color: STATUS_COLORS['Submitted'] },
    { label: 'Awarded',        value: stats.awarded,    color: STATUS_COLORS['Awarded'] },
    { label: 'Rejected',       value: stats.rejected,   color: STATUS_COLORS['Rejected'] },
  ].filter(d => d.value > 0);

  const maxFunder = Math.max(...stats.byFunder.map(f => f.count), 1);

  const withDeadlines = grants
    .filter(g => g.deadline && new Date(g.deadline) >= new Date())
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  const withAmounts = grants.filter(g => g.grant_amount > 0);
  const totalUsd = withAmounts
    .filter(g => g.currency === 'USD')
    .reduce((s, g) => s + g.grant_amount, 0);
  const totalGbp = withAmounts
    .filter(g => g.currency === 'GBP')
    .reduce((s, g) => s + g.grant_amount, 0);

  const successRate = stats.submitted > 0
    ? ((stats.awarded / stats.submitted) * 100).toFixed(0)
    : '—';

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="page-title">Reports & Analytics</div>
          <div className="page-subtitle">Pipeline summary across {stats.total} tracked opportunities</div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Opportunities</div>
        </div>
        <div className="stat-card submitted">
          <div className="stat-value">{stats.submitted}</div>
          <div className="stat-label">Submitted</div>
        </div>
        <div className="stat-card awarded">
          <div className="stat-value">{stats.awarded}</div>
          <div className="stat-label">Awarded</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{successRate}{successRate !== '—' ? '%' : ''}</div>
          <div className="stat-label">Success Rate</div>
        </div>
        {totalUsd > 0 && (
          <div className="stat-card indev">
            <div className="stat-value" style={{ fontSize: '1.3rem' }}>{fmtAmount(totalUsd, 'USD')}</div>
            <div className="stat-label">Pipeline Value (USD)</div>
          </div>
        )}
        {totalGbp > 0 && (
          <div className="stat-card">
            <div className="stat-value" style={{ fontSize: '1.3rem' }}>{fmtAmount(totalGbp, 'GBP')}</div>
            <div className="stat-label">Pipeline Value (GBP)</div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Status breakdown */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📊 Status Breakdown</span>
          </div>
          <PieChart data={statusData} />
        </div>

        {/* Funder distribution */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🏦 Grants by Funder</span>
          </div>
          <div className="chart-bar-wrap">
            {stats.byFunder.map(f => (
              <div key={f.funder} className="chart-bar-row">
                <div className="chart-bar-label" title={f.funder}>{f.funder}</div>
                <div className="chart-bar-track">
                  <div className="chart-bar-fill" style={{ width: `${(f.count / maxFunder) * 100}%` }} />
                </div>
                <div className="chart-bar-count">{f.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Deadline calendar */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="card-header">
          <span className="card-title">📅 Upcoming Deadlines</span>
          <span style={{ fontSize: '.8rem', color: 'var(--muted)' }}>{withDeadlines.length} grants with future deadlines</span>
        </div>
        {withDeadlines.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '.85rem' }}>No upcoming deadlines on record.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Grant Name</th>
                  <th>Funder</th>
                  <th>Funder Deadline</th>
                  <th>Internal Deadline</th>
                  <th>Status</th>
                  <th>Responsible</th>
                </tr>
              </thead>
              <tbody>
                {withDeadlines.map(g => {
                  const daysLeft = Math.ceil((new Date(g.deadline) - new Date()) / 86400000);
                  return (
                    <tr key={g.id}>
                      <td style={{ fontWeight: 600 }}>{g.grant_name}</td>
                      <td style={{ color: 'var(--muted)', fontSize: '.83rem' }}>{g.funder || '—'}</td>
                      <td>
                        <span style={{ fontSize: '.83rem', fontWeight: 700, color: daysLeft <= 14 ? 'var(--danger)' : 'var(--teal)' }}>
                          {fmtDate(g.deadline)}
                        </span>
                        {' '}
                        <span style={{ fontSize: '.72rem', color: daysLeft <= 14 ? 'var(--danger)' : 'var(--muted)' }}>
                          ({daysLeft}d)
                        </span>
                      </td>
                      <td style={{ fontSize: '.83rem', color: 'var(--muted)' }}>{fmtDate(g.internal_deadline)}</td>
                      <td>
                        <span className={`badge badge-${g.status?.toLowerCase().replace(/\s+/g, '-')}`}>{g.status}</span>
                      </td>
                      <td style={{ fontSize: '.83rem' }}>{g.person_responsible || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full grant list for export reference */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📋 All Grants Summary</span>
          <span style={{ fontSize: '.8rem', color: 'var(--muted)' }}>{grants.length} total</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Grant Name</th>
                <th>Funder</th>
                <th>Status</th>
                <th>Deadline</th>
                <th>Amount</th>
                <th>Outcome</th>
              </tr>
            </thead>
            <tbody>
              {grants.map((g, i) => (
                <tr key={g.id}>
                  <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                  <td style={{ fontWeight: 600, fontSize: '.87rem' }}>{g.grant_name}</td>
                  <td style={{ fontSize: '.83rem', color: 'var(--muted)' }}>{g.funder || '—'}</td>
                  <td><span className={`badge badge-${g.status?.toLowerCase().replace(/\s+/g, '-')}`}>{g.status}</span></td>
                  <td style={{ fontSize: '.83rem' }}>{fmtDate(g.deadline)}</td>
                  <td style={{ fontSize: '.83rem' }}>{g.grant_amount ? fmtAmount(g.grant_amount, g.currency) : '—'}</td>
                  <td style={{ fontSize: '.83rem', color: 'var(--muted)' }}>{g.outcome || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
