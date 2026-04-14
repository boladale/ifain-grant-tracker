import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { StatusBadge, fmtDate, fmtAmount, DaysLeft } from '../components/Helpers';
import GrantModal from '../components/GrantModal';
import { useAuth } from '../context/AuthContext';

const CAN_WRITE  = ['admin', 'grants_lead', 'pi', 'coordinator'];
const CAN_DELETE = ['admin', 'grants_lead'];

function DetailItem({ label, value, full }) {
  return (
    <div className={`detail-item${full ? ' full' : ''}`}>
      <div className="detail-label">{label}</div>
      <div className={`detail-value${!value ? ' empty' : ''}`}>{value || 'Not specified'}</div>
    </div>
  );
}

export default function GrantDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [grant, setGrant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);

  const fetchGrant = () => {
    api.get(`/grants/${id}`).then(r => setGrant(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchGrant(); }, [id]);

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${grant.grant_name}"? This cannot be undone.`)) return;
    await api.delete(`/grants/${id}`);
    navigate('/grants');
  };

  const handleSaved = (updated) => {
    setGrant(g => ({ ...g, ...updated }));
    setShowEdit(false);
    fetchGrant();
  };

  if (loading) return <div className="loader">Loading grant…</div>;
  if (!grant)  return <div className="loader">Grant not found. <Link to="/grants">Back to pipeline</Link></div>;

  return (
    <div>
      {/* Header */}
      <div className="topbar" style={{ alignItems: 'flex-start' }}>
        <div>
          <div style={{ marginBottom: '.4rem' }}>
            <Link to="/grants" style={{ fontSize: '.82rem', color: 'var(--muted)' }}>← Grants Pipeline</Link>
          </div>
          <div className="page-title" style={{ fontSize: '1.3rem', maxWidth: 680 }}>{grant.grant_name}</div>
          <div style={{ marginTop: '.4rem', display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <StatusBadge status={grant.status} />
            {grant.funder && <span style={{ fontSize: '.83rem', color: 'var(--muted)' }}>{grant.funder}</span>}
            {grant.deadline && <DaysLeft deadline={grant.deadline} />}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '.6rem', flexShrink: 0 }}>
          {CAN_WRITE.includes(user?.role) && (
            <button className="btn btn-secondary" onClick={() => setShowEdit(true)}>✏️ Edit</button>
          )}
          {CAN_DELETE.includes(user?.role) && (
            <button className="btn btn-danger" onClick={handleDelete}>🗑 Delete</button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.25rem', alignItems: 'start' }}>
        {/* Main details */}
        <div>
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <div className="card-header">
              <span className="card-title">Grant Details</span>
            </div>
            <div className="detail-grid">
              <DetailItem label="Funder / Organisation" value={grant.funder} />
              <DetailItem label="Status" value={<StatusBadge status={grant.status} />} />
              <DetailItem label="Date Identified" value={fmtDate(grant.date_identified)} />
              <DetailItem label="Funder Deadline" value={grant.deadline ? `${fmtDate(grant.deadline)}` : null} />
              <DetailItem label="Internal Deadline" value={fmtDate(grant.internal_deadline)} />
              <DetailItem label="Duration" value={grant.duration} />
              <DetailItem label="Person Responsible" value={grant.person_responsible} />
              <DetailItem label="Partners / Collaborators" value={grant.partners} />
              <DetailItem label="Lead / Team" value={grant.lead_team} />
              <DetailItem label="Budget Status" value={grant.budget_status} />
              <DetailItem
                label="Grant Amount"
                value={grant.grant_amount ? fmtAmount(grant.grant_amount, grant.currency) : null}
              />
              <DetailItem label="Currency" value={grant.currency} />
              {grant.proposal_title && (
                <DetailItem label="Proposal Title" value={grant.proposal_title} full />
              )}
              {grant.notes && (
                <DetailItem label="Notes / Next Steps" value={grant.notes} full />
              )}
              {grant.outcome && (
                <DetailItem label="Application Outcome" value={grant.outcome} full />
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: activity log */}
        <div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">📝 Activity Log</span>
            </div>
            {(!grant.activity || grant.activity.length === 0) ? (
              <p style={{ color: 'var(--muted)', fontSize: '.83rem' }}>No activity recorded yet.</p>
            ) : (
              <ul className="activity-list">
                {grant.activity.map(a => (
                  <li key={a.id} className="activity-item">
                    <div className="activity-dot" />
                    <div style={{ flex: 1 }}>
                      <div style={{ color: 'var(--text)' }}>{a.detail}</div>
                      <div className="activity-time">{fmtDate(a.created_at)}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card" style={{ marginTop: '1rem' }}>
            <div className="card-header">
              <span className="card-title">ℹ️ Record Info</span>
            </div>
            <div style={{ fontSize: '.8rem', color: 'var(--muted)', lineHeight: 1.9 }}>
              <div><strong>Created by:</strong> {grant.created_by_name || '—'}</div>
              <div><strong>Created:</strong> {fmtDate(grant.created_at)}</div>
              <div><strong>Last updated:</strong> {fmtDate(grant.updated_at)}</div>
              <div><strong>Grant ID:</strong> #{grant.id}</div>
            </div>
          </div>
        </div>
      </div>

      {showEdit && (
        <GrantModal
          grant={grant}
          onClose={() => setShowEdit(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
