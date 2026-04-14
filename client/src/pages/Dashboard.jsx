import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { StatusBadge, fmtDate, daysUntil } from '../components/Helpers';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/grants/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">⏳ Loading dashboard…</div>;
  if (!stats)  return <div className="loader">Failed to load stats.</div>;

  const maxCount = Math.max(...stats.byFunder.map(f => f.count), 1);

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">IFAIN Grant Pipeline Overview</div>
        </div>
        <Link to="/grants?new=1" className="btn btn-primary">＋ Add Grant</Link>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Grants</div>
        </div>
        <div className="stat-card submitted">
          <div className="stat-value">{stats.submitted}</div>
          <div className="stat-label">Submitted</div>
        </div>
        <div className="stat-card indev">
          <div className="stat-value">{stats.inDev}</div>
          <div className="stat-label">In Development</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.identified}</div>
          <div className="stat-label">Identified</div>
        </div>
        <div className="stat-card awarded">
          <div className="stat-value">{stats.awarded}</div>
          <div className="stat-label">Awarded</div>
        </div>
        <div className="stat-card rejected">
          <div className="stat-value">{stats.rejected}</div>
          <div className="stat-label">Rejected</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Upcoming Deadlines */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">⏰ Upcoming Deadlines</span>
            <Link to="/grants" style={{ fontSize: '.8rem' }}>View all</Link>
          </div>
          {stats.upcoming.length === 0
            ? <p style={{ color: 'var(--muted)', fontSize: '.85rem' }}>No upcoming deadlines.</p>
            : stats.upcoming.map(g => {
                const d = daysUntil(g.deadline);
                return (
                  <div key={g.id} className="deadline-item">
                    <div>
                      <Link to={`/grants/${g.id}`} className="deadline-name">{g.grant_name}</Link>
                      <div className="deadline-funder">{g.funder}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className={`deadline-date${d <= 14 ? ' urgent' : ''}`}>{fmtDate(g.deadline)}</div>
                      <StatusBadge status={g.status} />
                    </div>
                  </div>
                );
              })}
        </div>

        {/* Funders by count */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🏦 Grants by Funder</span>
          </div>
          <div className="chart-bar-wrap">
            {stats.byFunder.slice(0, 8).map(f => (
              <div key={f.funder} className="chart-bar-row">
                <div className="chart-bar-label" title={f.funder}>{f.funder}</div>
                <div className="chart-bar-track">
                  <div className="chart-bar-fill" style={{ width: `${(f.count / maxCount) * 100}%` }} />
                </div>
                <div className="chart-bar-count">{f.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">🕒 Recently Updated</span>
          <Link to="/grants" style={{ fontSize: '.8rem' }}>All grants</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Grant Name</th>
                <th>Funder</th>
                <th>Status</th>
                <th>Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentActivity.map(g => (
                <tr key={g.id}>
                  <td><Link to={`/grants/${g.id}`} style={{ fontWeight: 600 }}>{g.grant_name}</Link></td>
                  <td style={{ color: 'var(--muted)' }}>—</td>
                  <td><StatusBadge status={g.status} /></td>
                  <td style={{ color: 'var(--muted)', fontSize: '.82rem' }}>{fmtDate(g.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
