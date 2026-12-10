import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import Modal from './Modal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { nextId } from '../services/storage.js';

const money = (n) => `$${Number(n || 0).toFixed(2)}`;

// Generic CRUD module used by the simple management pages.
// config: { title, subtitle, collection, columns: [{key,label,render?}], fields: [{key,label,type?,options?,required?}], blank: {}, searchKeys: [] }
export default function ModulePage({ config }) {
  const { [config.collection]: rows = [], save, toast, logAudit } = useApp();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      (config.searchKeys || []).some((k) => String(r[k] ?? '').toLowerCase().includes(q))
    );
  }, [rows, query, config.searchKeys]);

  const openNew = () => {
    setEditing('new');
    setForm({ ...config.blank });
    setErrors({});
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({ ...row });
    setErrors({});
  };

  const close = () => setEditing(null);

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    (config.fields || []).forEach((f) => {
      if (f.required && !String(form[f.key] ?? '').trim()) errs[f.key] = `${f.label} is required.`;
      if (f.type === 'number' && form[f.key] !== '' && Number.isNaN(Number(form[f.key]))) errs[f.key] = 'Enter a valid number.';
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const cleaned = { ...form };
    (config.fields || []).forEach((f) => {
      if (f.type === 'number') cleaned[f.key] = Number(cleaned[f.key] || 0);
    });

    if (editing === 'new') {
      const item = { ...cleaned, id: nextId(rows) };
      save(config.collection, [item, ...rows]);
      logAudit(`Created ${config.title}`, item.name || item.id);
      toast(`${config.singular || 'Record'} added.`, 'success');
    } else {
      const updated = rows.map((r) => (r.id === editing.id ? { ...r, ...cleaned } : r));
      save(config.collection, updated);
      logAudit(`Updated ${config.title}`, cleaned.name || editing.id);
      toast('Changes saved.', 'success');
    }
    close();
  };

  const remove = (row) => {
    if (!window.confirm('Delete this record? This cannot be undone.')) return;
    save(config.collection, rows.filter((r) => r.id !== row.id));
    logAudit(`Deleted ${config.title}`, row.name || row.id);
    toast('Record deleted.', 'info');
  };

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <>
      <PageHeader
        title={config.title}
        subtitle={config.subtitle}
        actions={
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={16} /> Add {config.singular || 'record'}
          </button>
        }
      />

      {config.summary && <div className="grid grid-4" style={{ marginBottom: 18 }}>{config.summary(rows).map((s) => (
        <div className="card" key={s.label}><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
      ))}</div>}

      <div className="toolbar">
        <div className="search" style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--muted)' }} />
          <input className="input" style={{ paddingLeft: 36 }} placeholder={`Search ${config.title.toLowerCase()}…`} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <span className="muted">{filtered.length} record(s)</span>
      </div>

      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              {config.columns.map((c) => <th key={c.key}>{c.label}</th>)}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={config.columns.length + 1}><div className="empty">No records found.</div></td></tr>
            )}
            {filtered.map((row) => (
              <tr key={row.id}>
                {config.columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(row[c.key], row) : row[c.key] ?? '—'}</td>
                ))}
                <td>
                  <div className="actions">
                    <button className="icon-btn" onClick={() => openEdit(row)} aria-label="Edit"><Pencil size={15} /></button>
                    <button className="icon-btn" onClick={() => remove(row)} aria-label="Delete"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        title={`${editing === 'new' ? 'Add' : 'Edit'} ${config.singular || 'record'}`}
        open={!!editing}
        onClose={close}
        footer={
          <>
            <button className="btn btn-outline" type="button" onClick={close}>Cancel</button>
            <button className="btn btn-primary" type="submit" form="module-form">Save</button>
          </>
        }
      >
        <form id="module-form" onSubmit={submit} className="form-grid">
          {(config.fields || []).map((f) => (
            <div className={`form-group ${f.full ? 'full' : ''}`} key={f.key}>
              <label htmlFor={`f-${f.key}`}>{f.label}{f.required ? ' *' : ''}</label>
              {f.type === 'select' ? (
                <select id={`f-${f.key}`} className="select" value={form[f.key] ?? ''} onChange={(e) => setField(f.key, e.target.value)}>
                  {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea id={`f-${f.key}`} className="textarea" value={form[f.key] ?? ''} onChange={(e) => setField(f.key, e.target.value)} />
              ) : (
                <input
                  id={`f-${f.key}`}
                  className="input"
                  type={f.type === 'number' ? 'number' : f.type || 'text'}
                  step={f.type === 'number' ? 'any' : undefined}
                  value={form[f.key] ?? ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                />
              )}
              {errors[f.key] && <span className="error-text">{errors[f.key]}</span>}
            </div>
          ))}
        </form>
      </Modal>
    </>
  );
}

export { money };