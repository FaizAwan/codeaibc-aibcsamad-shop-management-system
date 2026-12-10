import React, { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { nextId } from '../services/storage.js';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const ROLES = [
  { role: 'Super Admin', access: 'Full access to every module, settings and user management.' },
  { role: 'Administrator', access: 'All modules except deleting the Super Admin account.' },
  { role: 'Manager', access: 'Sales, products, inventory, purchases, employees and reports.' },
  { role: 'Cashier', access: 'Point of Sale, sales lookup and customer records.' },
  { role: 'Accountant', access: 'Finance, expenses, purchases and reports.' },
  { role: 'Inventory Manager', access: 'Products, inventory, purchases and suppliers.' },
];

const BLANK = { name: '', email: '', password: '', role: 'Cashier', active: true };

export default function UsersPage() {
  const { users, auditLog, user: me, save, toast, logAudit } = useApp();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');

  const openNew = () => { setEditing('new'); setForm(BLANK); setError(''); };
  const openEdit = (u) => { setEditing(u); setForm({ ...u }); setError(''); };
  const close = () => setEditing(null);

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return setError('Name and email are required.');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email.');
    const duplicate = users.some((u) => u.email.toLowerCase() === form.email.toLowerCase() && u.id !== form.id);
    if (duplicate) return setError('This email is already registered.');
    if (editing === 'new') {
      if (!form.password) return setError('Password is required for new users.');
      save('users', [...users, { ...form, id: nextId(users) }]);
      logAudit('User created', form.email);
      toast('User created.', 'success');
    } else {
      const updated = users.map((u) => (u.id === editing.id ? { ...u, ...form, password: form.password || u.password } : u));
      save('users', updated);
      logAudit('User updated', form.email);
      toast('User updated.', 'success');
    }
    close();
  };

  const remove = (u) => {
    if (me && u.id === me.id) return toast('You cannot delete your own account.', 'error');
    if (!window.confirm(`Delete ${u.name}?`)) return;
    save('users', users.filter((x) => x.id !== u.id));
    logAudit('User deleted', u.email);
    toast('User deleted.', 'info');
  };

  return (
    <>
      <PageHeader
        title="Users & Roles"
        subtitle="Staff accounts, role-based access and audit trail."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Add user</button>}
      />

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className="badge info">{u.role}</span></td>
                  <td><span className={`badge ${u.active ? 'success' : 'danger'}`}>{u.active ? 'Active' : 'Disabled'}</span></td>
                  <td>
                    <div className="actions">
                      <button className="icon-btn" onClick={() => openEdit(u)} aria-label="Edit user"><Pencil size={15} /></button>
                      <button className="icon-btn" onClick={() => remove(u)} aria-label="Delete user"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-title"><h3>Role permissions</h3></div>
          {ROLES.map((r) => (
            <div className="list-item" key={r.role} style={{ alignItems: 'flex-start' }}>
              <span className="badge info">{r.role}</span>
              <span className="muted" style={{ textAlign: 'right', maxWidth: '65%' }}>{r.access}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title"><h3>Audit log</h3><span className="muted" style={{ fontSize: 12 }}>Latest {Math.min(auditLog.length, 50)} entries</span></div>
        {auditLog.length === 0 && <div className="empty">No activity recorded yet.</div>}
        {auditLog.slice(0, 50).map((a) => (
          <div className="list-item" key={a.id}>
            <div>
              <strong>{a.action}</strong>
              <div className="muted" style={{ fontSize: 12 }}>{a.detail}</div>
            </div>
            <div className="muted" style={{ fontSize: 12, textAlign: 'right' }}>{a.user}<br />{new Date(a.date).toLocaleString()}</div>
          </div>
        ))}
      </div>

      <Modal
        title={editing === 'new' ? 'Add user' : 'Edit user'}
        open={!!editing}
        onClose={close}
        footer={
          <>
            <button className="btn btn-outline" type="button" onClick={close}>Cancel</button>
            <button className="btn btn-primary" type="submit" form="user-form">Save</button>
          </>
        }
      >
        <form id="user-form" onSubmit={submit} className="form-grid">
          <div className="form-group full">
            <label htmlFor="u-name">Full name *</label>
            <input id="u-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="u-email">Email *</label>
            <input id="u-email" className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="u-pass">{editing === 'new' ? 'Password *' : 'New password (optional)'}</label>
            <input id="u-pass" className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="u-role">Role</label>
            <select id="u-role" className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map((r) => <option key={r.role}>{r.role}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="u-active">Status</label>
            <select id="u-active" className="select" value={form.active ? 'yes' : 'no'} onChange={(e) => setForm({ ...form, active: e.target.value === 'yes' })}>
              <option value="yes">Active</option>
              <option value="no">Disabled</option>
            </select>
          </div>
          {error && <div className="error-text full" style={{ gridColumn: '1 / -1' }}>{error}</div>}
        </form>
      </Modal>
    </>
  );
}