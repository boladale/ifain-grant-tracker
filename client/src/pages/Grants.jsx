import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import { StatusBadge, DaysLeft, fmtDate, STATUS_OPTIONS } from '../components/Helpers';
import GrantModal from '../components/GrantModal';
import { useAuth } from '../context/AuthContext';

const CAN_WRITE  = ['admin', 'grants_lead', 'pi', 'coordinator'];
const CAN_DELETE = ['admin', 'grants_lead'];

export default function Grants() {
  const { user } = useAuth();
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editGrant, setEditGrant] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const fetchGrants = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    try {
      const { data } = await api.get('/grants', { params });
      setGrants(data);
    } finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { fetchGrants(); }, [fetchGrants]);

  // Open add modal if ?new=1
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditGrant(null);
      setShowModal(true);
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const handleSaved = (grant) => {
    setShowModal(false);
    setEditGrant(null);
    fetchGrants();
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await api.delete(`/grants/${id}`);
    fetchGrants();
  };

  const openEdit = (g) => { setEditGrant(g); setShowModal(true); };

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="page-title">Grants Pipeline</div>
          <div className="page-subtitle">{grants.length} grant{grants.length !== 1 ? 's' : ''} in tracker</div>
        </div>
        {CAN_WRITE.includes(user?.role) && (
          <button className="btn btn-primary" onClick={() => { setEditGrant(null); setShowModal(true); }}>
            ＋ Add Grant
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters">
        <input
          className="search-input"
          type="text"
          placeholder="Search grants, funders, proposals…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
        </select>
        {(search || statusFilter) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setStatusFilter(''); }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          {loading ? (
            <div className="loader">Loading grants…</div>
          ) : grants.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>No grants found</p>
              <p style={{ fontSize: '.8rem' }}>Try adjusting your filters or add a new grant.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Grant Name</th>
                  <th>Funder</th>
                  <th>Status</th>
                  <th>Funder Deadline</th>
                  <th>Internal Deadline</th>
                  <th>Responsible</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {grants.map((g, i) => (
                  <tr key={g.id}>
                    <td style={{ color: 'var(--muted)', width: 36 }}>{i + 1}</td>
                    <td style={{ maxWidth: 280 }}>
                      <Link to={`/grants/${g.id}`} style={{ fontWeight: 600, color: 'var(--teal)' }}>
                        {g.grant_name}
                      </Link>
                      {g.partners && (
                        <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: 2 }}>
                          w/ {g.partners}
                        </div>
                      )}
                    </td>
                    <td style={{ color: 'var(--text)', fontSize: '.875rem' }}>{g.funder || '—'}</td>
                    <td><StatusBadge status={g.status} /></td>
                    <td>
                      <div style={{ fontSize: '.82rem' }}>{fmtDate(g.deadline)}</div>
                      {g.deadline && <DaysLeft deadline={g.deadline} />}
                    </td>
                    <td style={{ fontSize: '.82rem', color: 'var(--muted)' }}>{fmtDate(g.internal_deadline)}</td>
                    <td style={{ fontSize: '.82rem' }}>{g.person_responsible || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '.4rem' }}>
                        <Link to={`/grants/${g.id}`} className="btn btn-ghost btn-sm">View</Link>
                        {CAN_WRITE.includes(user?.role) && (
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(g)}>Edit</button>
                        )}
                        {CAN_DELETE.includes(user?.role) && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(g.id, g.grant_name)}>Del</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <GrantModal
          grant={editGrant}
          onClose={() => { setShowModal(false); setEditGrant(null); }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
