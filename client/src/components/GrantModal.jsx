import { useState, useEffect } from 'react';
import api from '../api';
import { STATUS_OPTIONS, CURRENCY_OPTIONS } from './Helpers';

const EMPTY = {
  grant_name: '', funder: '', date_identified: '', deadline: '', internal_deadline: '',
  proposal_title: '', duration: '', partners: '', lead_team: '', status: 'Identified',
  person_responsible: '', budget_status: '', grant_amount: '', currency: 'USD', notes: '', outcome: ''
};

export default function GrantModal({ grant, onClose, onSaved }) {
  const [form, setForm] = useState(grant ? { ...EMPTY, ...grant } : EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const isEdit = !!grant?.id;

  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.grant_name.trim()) { setError('Grant name is required.'); return; }
    setSaving(true); setError('');
    try {
      const res = isEdit
        ? await api.put(`/grants/${grant.id}`, form)
        : await api.post('/grants', form);
      onSaved(res.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Something went wrong.');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Grant' : 'Add New Grant'}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg" style={{ marginBottom: '1rem' }}>{error}</div>}

          <div className="form-grid">
            <div className="form-field full">
              <label>Grant Name *</label>
              <input type="text" value={form.grant_name} onChange={e => set('grant_name', e.target.value)} placeholder="e.g. Wellcome Career Development Award" />
            </div>

            <div className="form-field">
              <label>Funder / Organisation</label>
              <input type="text" value={form.funder} onChange={e => set('funder', e.target.value)} placeholder="e.g. Wellcome Trust" />
            </div>

            <div className="form-field">
              <label>Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-field">
              <label>Date Identified</label>
              <input type="date" value={form.date_identified} onChange={e => set('date_identified', e.target.value)} />
            </div>

            <div className="form-field">
              <label>Funder Deadline</label>
              <input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
            </div>

            <div className="form-field">
              <label>Internal Deadline</label>
              <input type="date" value={form.internal_deadline} onChange={e => set('internal_deadline', e.target.value)} />
            </div>

            <div className="form-field">
              <label>Duration</label>
              <input type="text" value={form.duration} onChange={e => set('duration', e.target.value)} placeholder="e.g. 36 months" />
            </div>

            <div className="form-field full">
              <label>Proposal Title</label>
              <textarea value={form.proposal_title} onChange={e => set('proposal_title', e.target.value)} placeholder="Full proposal or study title" rows={2} />
            </div>

            <div className="form-field">
              <label>Partners / Collaborators</label>
              <input type="text" value={form.partners} onChange={e => set('partners', e.target.value)} placeholder="e.g. Firstline, UCL" />
            </div>

            <div className="form-field">
              <label>Lead / Team</label>
              <input type="text" value={form.lead_team} onChange={e => set('lead_team', e.target.value)} placeholder="e.g. Prof. Igumbor" />
            </div>

            <div className="form-field">
              <label>Person Responsible</label>
              <input type="text" value={form.person_responsible} onChange={e => set('person_responsible', e.target.value)} />
            </div>

            <div className="form-field">
              <label>Budget Status</label>
              <input type="text" value={form.budget_status} onChange={e => set('budget_status', e.target.value)} placeholder="e.g. Finalised, Draft" />
            </div>

            <div className="form-field">
              <label>Grant Amount</label>
              <input type="number" value={form.grant_amount} onChange={e => set('grant_amount', e.target.value)} placeholder="0.00" min="0" />
            </div>

            <div className="form-field">
              <label>Currency</label>
              <select value={form.currency} onChange={e => set('currency', e.target.value)}>
                {CURRENCY_OPTIONS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-field full">
              <label>Notes / Next Steps</label>
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Key actions, observations..." rows={3} />
            </div>

            {isEdit && (
              <div className="form-field full">
                <label>Application Outcome</label>
                <input type="text" value={form.outcome} onChange={e => set('outcome', e.target.value)} placeholder="e.g. Awarded £250,000, Shortlisted..." />
              </div>
            )}
          </div>

          <div className="form-actions">
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={submit} disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Grant'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
