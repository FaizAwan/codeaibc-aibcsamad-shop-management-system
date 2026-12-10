import React, { useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';

// Turn an array of plain objects into a CSV download (Excel-compatible).
function downloadCSV(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const REPORTS = [
  { id: 'sales', label: 'Sales report' },
  { id: 'purchases', label: 'Purchase report' },
  { id: 'inventory', label: 'Inventory report' },
  { id: 'expenses', label: 'Expense report' },
  { id: 'customers', label: 'Customer report' },
  { id: 'suppliers', label: 'Supplier report' },
];

export default function ReportsPage() {
  const { sales, purchases, products, expenses, customers, suppliers, employees, toast, logAudit } = useApp();
  const [report, setReport] = useState('sales');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const inDateRange = (date) => {
    const t = new Date(date).getTime();
    if (from && t < new Date(from).getTime()) return false;
    if (to && t > new Date(to).getTime() + 86399999) return false;
    return true;
  };

  const rows = useMemo(() => {
    switch (report) {
      case 'sales':
        return sales.filter((s) => inDateRange(s.date)).map((s) => ({
          invoice: s.invoice,
          date: new Date(s.date).toLocaleDateString(),
          payment: s.payment,
          subtotal: s.subtotal,
          discount: s.discount,
          tax: s.tax,
          total: s.total,
          status: s.status,
        }));
      case 'purchases':
        return purchases.filter((p) => inDateRange(p.date)).map((p) => ({
          po: p.po,
          date: new Date(p.date).toLocaleDateString(),
          supplier: suppliers.find((s) => s.id === p.supplierId)?.name || '',
          total: p.total,
          paid: p.paid,
          due: (p.total - p.paid).toFixed(2),
          status: p.status,
        }));
      case 'inventory':
        return products.map((p) => ({
          sku: p.sku,
          name: p.name,
          category: p.category,
          warehouse: p.warehouse,
          stock: p.stock,
          reorderLevel: p.reorderLevel,
          stockValue: (p.stock * p.purchasePrice).toFixed(2),
        }));
      case 'expenses':
        return expenses.filter((e) => inDateRange(e.date)).map((e) => ({
          date: new Date(e.date).toLocaleDateString(),
          category: e.category,
          description: e.description,
          amount: e.amount,
        }));
      case 'customers':
        return customers.map((c) => ({ name: c.name, phone: c.phone, tier: c.tier, balance: c.balance, points: c.points }));
      case 'suppliers':
        return suppliers.map((s) => ({ name: s.name, contact: s.contact, phone: s.phone, balance: s.balance }));
      default:
        return [];
    }
  }, [report, sales, purchases, products, expenses, customers, suppliers, from, to]);

  const exportReport = () => {
    if (!rows.length) return toast('Nothing to export for this filter.', 'error');
    downloadCSV(`shopnexa-${report}-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    logAudit('Exported report', REPORTS.find((r) => r.id === report).label);
    toast('Report exported as CSV (opens in Excel).', 'success');
  };

  const headers = rows.length ? Object.keys(rows[0]) : [];

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle="Sales, purchases, inventory, expenses and customer/supplier reports with export."
        actions={<button className="btn btn-primary" onClick={exportReport}>Export CSV / Excel</button>}
      />

      <div className="toolbar">
        <select className="select" value={report} onChange={(e) => setReport(e.target.value)}>
          {REPORTS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
        </select>
        <input className="input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
        <input className="input" type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
        <button className="btn btn-outline btn-sm" onClick={() => { setFrom(''); setTo(''); }}>Clear dates</button>
        <span className="muted">{rows.length} row(s) · {employees.length} staff on record</span>
      </div>

      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={Math.max(headers.length, 1)}><div className="empty">No data for this report and date range.</div></td></tr>}
            {rows.map((r, i) => (
              <tr key={i}>
                {headers.map((h) => <td key={h}>{typeof r[h] === 'number' && h !== 'stock' && h !== 'points' && h !== 'reorderLevel' ? `$${r[h].toFixed(2)}` : r[h]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}