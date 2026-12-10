import React, { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const TABS = ['Business', 'Tax & Currency', 'Invoice & Receipt', 'Preferences', 'Backup'];

export default function SettingsPage() {
  const { settings, save, toast, logAudit } = useApp();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState('Business');
  const [form, setForm] = useState({ ...settings });

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e) => {
    e.preventDefault();
    const taxRate = Number(form.taxRate);
    if (Number.isNaN(taxRate) || taxRate < 0 || taxRate > 100) {
      toast('Tax rate must be between 0 and 100.', 'error');
      return;
    }
    save('settings', { ...form, taxRate, lowStockThreshold: Number(form.lowStockThreshold) || 0 });
    logAudit('Settings updated', form.shopName);
    toast('Settings saved.', 'success');
  };

  const exportBackup = () => {
    const snapshot = {};
    ['products', 'customers', 'suppliers', 'employees', 'expenses', 'sales', 'purchases', 'users', 'settings', 'notifications', 'stockMovements', 'auditLog'].forEach((k) => {
      snapshot[k] = JSON.parse(localStorage.getItem(`shopnexa:${k}`) || 'null');
    });
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shopnexa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logAudit('Backup exported', 'JSON snapshot');
    toast('Backup downloaded.', 'success');
  };

  const restoreBackup = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const snapshot = JSON.parse(reader.result);
        Object.entries(snapshot).forEach(([k, v]) => {
          if (v !== null) localStorage.setItem(`shopnexa:${k}`, JSON.stringify(v));
        });
        toast('Backup restored. Reloading…', 'success');
        setTimeout(() => window.location.reload(), 800);
      } catch {
        toast('Invalid backup file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Business information, tax, invoices, preferences and backups." />

      <div className="card">
        <div className="tabs">
          {TABS.map((t) => (
            <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {tab === 'Business' && (
          <form onSubmit={submit} className="form-grid">
            <div className="form-group"><label htmlFor="s-name">Shop name</label><input id="s-name" className="input" value={form.shopName || ''} onChange={(e) => set('shopName', e.target.value)} /></div>
            <div className="form-group"><label htmlFor="s-logo">Logo (emoji or text)</label><input id="s-logo" className="input" value={form.logo || ''} onChange={(e) => set('logo', e.target.value)} /></div>
            <div className="form-group full"><label htmlFor="s-addr">Address</label><input id="s-addr" className="input" value={form.address || ''} onChange={(e) => set('address', e.target.value)} /></div>
            <div className="form-group"><label htmlFor="s-phone">Phone</label><input id="s-phone" className="input" value={form.phone || ''} onChange={(e) => set('phone', e.target.value)} /></div>
            <div className="form-group"><label htmlFor="s-email">Email</label><input id="s-email" className="input" type="email" value={form.email || ''} onChange={(e) => set('email', e.target.value)} /></div>
            <div className="form-group full"><button className="btn btn-primary" type="submit">Save business info</button></div>
          </form>
        )}

        {tab === 'Tax & Currency' && (
          <form onSubmit={submit} className="form-grid">
            <div className="form-group">
              <label htmlFor="s-currency">Currency</label>
              <select id="s-currency" className="select" value={form.currency || 'USD'} onChange={(e) => set('currency', e.target.value)}>
                <option>USD</option><option>EUR</option><option>GBP</option><option>INR</option><option>AED</option>
              </select>
            </div>
            <div className="form-group"><label htmlFor="s-tax">Tax rate (%)</label><input id="s-tax" className="input" type="number" min="0" max="100" step="0.1" value={form.taxRate ?? 0} onChange={(e) => set('taxRate', e.target.value)} /></div>
            <div className="form-group"><label htmlFor="s-low">Low-stock threshold</label><input id="s-low" className="input" type="number" min="0" value={form.lowStockThreshold ?? 0} onChange={(e) => set('lowStockThreshold', e.target.value)} /></div>
            <div className="form-group full"><button className="btn btn-primary" type="submit">Save tax settings</button></div>
          </form>
        )}

        {tab === 'Invoice & Receipt' && (
          <form onSubmit={submit} className="form-grid">
            <div className="form-group"><label htmlFor="s-prefix">Invoice prefix</label><input id="s-prefix" className="input" value={form.invoicePrefix || ''} onChange={(e) => set('invoicePrefix', e.target.value)} /></div>
            <div className="form-group full"><label htmlFor="s-footer">Receipt footer message</label><textarea id="s-footer" className="textarea" value={form.receiptFooter || ''} onChange={(e) => set('receiptFooter', e.target.value)} /></div>
            <div className="form-group full"><button className="btn btn-primary" type="submit">Save invoice settings</button></div>
          </form>
        )}

        {tab === 'Preferences' && (
          <div>
            <div className="switch">
              <div><strong>Dark mode</strong><div className="muted" style={{ fontSize: 12 }}>Switch between light and dark theme.</div></div>
              <input type="checkbox" checked={theme === 'dark'} onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')} aria-label="Dark mode" />
            </div>
            <div className="switch">
              <div><strong>Automatic backups</strong><div className="muted" style={{ fontSize: 12 }}>Keep a backup snapshot in the browser.</div></div>
              <input type="checkbox" checked={!!form.backupEnabled} onChange={(e) => { set('backupEnabled', e.target.checked); save('settings', { ...settings, backupEnabled: e.target.checked }); }} aria-label="Automatic backups" />
            </div>
          </div>
        )}

        {tab === 'Backup' && (
          <div>
            <p className="muted">Export all demo data as a JSON file, or restore a previous backup. Data is stored in this browser only.</p>
            <div className="row-gap">
              <button className="btn btn-primary" onClick={exportBackup}>Download backup</button>
              <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
                Restore backup
                <input type="file" accept="application/json" hidden onChange={(e) => restoreBackup(e.target.files[0])} />
              </label>
            </div>
          </div>
        )}
      </div>
    </>
  );
}