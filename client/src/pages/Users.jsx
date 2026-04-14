import { useEffect, useState } from 'react';
import api from '../api';
import { RoleBadge } from '../components/Helpers';
import { useAuth } from '../context/AuthContext';

const ROLES = ['admin', 'grants_lead', 'pi', 'coordinator', 'finance', 'viewer'];

export default function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'viewer' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchUsers = () =>
    api.get('/auth/users').then(r => setUsers(r.data)).finally(() => setLoading(false));

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleChange = async (id, role) => {
    await api.put(`/auth/users/${id}/role`, { role });
    fetchUsers();
  };

  const handleAdd = async () => {
    if (!form.name || !form.email || !form.password) { setError('All fields are required.'); return; }
    setSaving(true); setError('');
    try {
      await api.post('/auth/register', form);
      setForm({ name: '', email: '', password: '', role: 'viewer' });
      setShowAdd(false);
      fetchUsers();
    } catch (e) {
      setError(e.response?.data?.error || 'Could not create user.');
    } finally { setSaving(false); }
  };

  if (me?.role !== 'admin') return (
    <div className="empty-state">
      <div className="empty-icon">🔒</div>
      <p>Admin access required.</p>
    </div>
  );

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="page-title">User Management</div>
          <div className="page-subtitle">{users.length} registered users</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(s => !s)}>
          {showAdd ? '✕ Cancel' : '＋ Add User'}
        </button>
      </div>

      {/* Add user form */}
      {showAdd && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="card-header">
            <span className="card-title">New User</span>
          </div>
          {error && <div className="error-msg" style={{ marginBottom: '1rem' }}>{error}</div>}
          <div className="form-grid">
            <div className="form-field">
              <label>Full Name</label>
              <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Dr. Jane Obi" />
            </div>
            <div className="form-field">
              <label>Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="jane@ifain.org" />
            </div>
            <div className="form-field">
              <label>Password</label>
              <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min. 8 characters" />
            </div>
            <div className="form-field">
              <label>Role</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>
              {saving ? 'Creating…' : 'Create User'}
            </button>
          </div>
        </div>
      )}

      {/* Users table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          {loading ? (
            <div className="loader">Loading users…</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Change Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id}>
                    <td style={{ color: 'var(--muted)', width: 36 }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{u.name} {u.id === me.id && <span style={{ fontSize: '.72rem', color: 'var(--muted)' }}>(you)</span>}</td>
                    <td style={{ color: 'var(--muted)', fontSize: '.875rem' }}>{u.email}</td>
                    <td><RoleBadge role={u.role} /></td>
                    <td>
                      {u.id !== me.id ? (
                        <select
                          value={u.role}
                          onChange={e => handleRoleChange(u.id, e.target.value)}
                          style={{ padding: '.3rem .5rem', fontSize: '.8rem', border: '1.5px solid var(--border)', borderRadius: 6 }}
                        >
                          {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                        </select>
                      ) : (
                        <span style={{ fontSize: '.78rem', color: 'var(--muted)', fontStyle: 'italic' }}>—</span>
                      )}
                    </td>
                    <td style={{ fontSize: '.8rem', color: 'var(--muted)' }}>
                      {new Date(u.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Role reference */}
      <div className="card" style={{ marginTop: '1.25rem' }}>
        <div className="card-header"><span className="card-title">🔑 Role Permissions</span></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Role</th><th>View Grants</th><th>Add / Edit Grants</th><th>Delete Grants</th><th>Manage Users</th></tr>
            </thead>
            <tbody>
              {[
                ['admin',       '✅','✅','✅','✅'],
                ['grants_lead', '✅','✅','✅','❌'],
                ['pi',          '✅','✅','❌','❌'],
                ['coordinator', '✅','✅','❌','❌'],
                ['finance',     '✅','❌','❌','❌'],
                ['viewer',      '✅','❌','❌','❌'],
              ].map(([role, ...perms]) => (
                <tr key={role}>
                  <td><RoleBadge role={role} /></td>
                  {perms.map((p, i) => <td key={i} style={{ textAlign: 'center' }}>{p}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
