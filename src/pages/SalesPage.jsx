import React, { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function SalesPage() {
  const { sales, customers, save, toast, logAudit, products } = useApp();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  const customerName = (id) => customers.find((c) => c.id === id)?.name || 'Walk-in';
  const visible = sales.filter((s) =>
    (filter === 'All' || s.status === filter) &&
    (!query || s.invoice.toLowerCase().includes(query.toLowerCase()) || customerName(s.customerId).toLowerCase().includes(query.toLowerCase()))
  );
  const total = visible.filter((s) => s.status !== 'Refunded').reduce((s, x) => s + x.total, 0);

  // Refund restores stock for every item on the invoice.
  const refund = (sale) => {
    if (sale.status === 'Refunded') return;
    if (!window.confirm(`Refund ${sale.invoice}?`)) return;
    save('products', products.map((p) => {
      const line = sale.items.find((it) => it.productId === p.id);
      return line ? { ...p, stock: p.stock + line.qty } : p;
    }));
    save('sales', sales.map((s) => (s.id === sale.id ? { ...s, status: 'Refunded' } : s)));
    logAudit('Refund processed', sale.invoice);
    toast(`${sale.invoice} refunded and stock restored.`, 'success');
  };

  return (
    <>
      <PageHeader title="Sales" subtitle="Invoice history, payments and refunds." />
      <div className="toolbar">
        <input className="input" placeholder="Search invoice or customer…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option><option>Completed</option><option>Refunded</option>
        </select>
        <span className="muted">Total (filtered): <strong>${total.toFixed(2)}</strong></span>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {visible.length === 0 && <tr><td colSpan={8}><div className="empty">No sales found.</div></td></tr>}
            {visible.map((s) => (
              <tr key={s.id}>
                <td>{s.invoice}</td>
                <td>{new Date(s.date).toLocaleString()}</td>
                <td>{customerName(s.customerId)}</td>
                <td>{s.items.reduce((n, it) => n + it.qty, 0)}</td>
                <td>{s.payment}</td>
                <td>${s.total.toFixed(2)}</td>
                <td><span className={`badge ${s.status === 'Refunded' ? 'danger' : 'success'}`}>{s.status}</span></td>
                <td>{s.status !== 'Refunded' && <button className="btn btn-sm btn-outline" onClick={() => refund(s)}>Refund</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}