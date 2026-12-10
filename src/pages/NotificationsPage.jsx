import React from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';

export default function NotificationsPage() {
  const { notifications, save, toast, products, customers, suppliers } = useApp();

  const markRead = (id) => save('notifications', notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAll = () => {
    save('notifications', notifications.map((n) => ({ ...n, read: true })));
    toast('All notifications marked as read.', 'success');
  };
  const remove = (id) => save('notifications', notifications.filter((n) => n.id !== id));

  // Live alerts computed from current data (not stored), so they always reflect stock levels.
  const liveAlerts = [
    ...products.filter((p) => p.stock === 0).map((p) => ({ id: `out-${p.id}`, type: 'danger', title: 'Out of stock', message: `${p.name} has no units left.` })),
    ...products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel).map((p) => ({ id: `low-${p.id}`, type: 'warning', title: 'Low stock', message: `${p.name}: ${p.stock} left (reorder at ${p.reorderLevel}).` })),
    ...customers.filter((c) => c.balance > 0).map((c) => ({ id: `cred-${c.id}`, type: 'info', title: 'Customer credit reminder', message: `${c.name} owes $${Number(c.balance).toFixed(2)}.` })),
    ...suppliers.filter((s) => s.balance > 0).map((s) => ({ id: `sup-${s.id}`, type: 'info', title: 'Supplier payment due', message: `$${Number(s.balance).toFixed(2)} owed to ${s.name}.` })),
  ];

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={`${unread} unread · system and live stock alerts.`}
        actions={<button className="btn btn-outline" onClick={markAll} disabled={unread === 0}><CheckCheck size={16} /> Mark all read</button>}
      />

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title"><h3><Bell size={16} style={{ verticalAlign: -3 }} /> Notifications</h3></div>
          {notifications.length === 0 && <div className="empty">No notifications.</div>}
          {notifications.map((n) => (
            <div className="list-item" key={n.id} style={{ opacity: n.read ? 0.6 : 1 }}>
              <div>
                <span className={`badge ${n.type === 'danger' ? 'danger' : n.type === 'warning' ? 'warning' : 'info'}`}>{n.title}</span>
                <div style={{ marginTop: 6 }}>{n.message}</div>
                <div className="muted" style={{ fontSize: 12 }}>{new Date(n.date).toLocaleString()}</div>
              </div>
              <div className="actions">
                {!n.read && <button className="btn btn-sm btn-outline" onClick={() => markRead(n.id)}>Read</button>}
                <button className="icon-btn" onClick={() => remove(n.id)} aria-label="Delete notification"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title"><h3>Live alerts</h3></div>
          {liveAlerts.length === 0 && <div className="empty">Everything looks healthy.</div>}
          {liveAlerts.map((a) => (
            <div className="list-item" key={a.id}>
              <div>
                <span className={`badge ${a.type === 'danger' ? 'danger' : a.type === 'warning' ? 'warning' : 'info'}`}>{a.title}</span>
                <div style={{ marginTop: 6 }}>{a.message}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}