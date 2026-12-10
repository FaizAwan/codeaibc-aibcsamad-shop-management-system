import React, { useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import { useApp } from '../context/AppContext.jsx';
import { DollarSign, TrendingUp, TrendingDown, Landmark, Wallet } from 'lucide-react';

const money = (n) => `$${Number(n || 0).toFixed(2)}`;

export default function FinancePage() {
  const { sales, purchases, expenses, customers, suppliers, settings } = useApp();
  const [range, setRange] = useState('month');

  const days = range === 'day' ? 1 : range === 'week' ? 7 : range === 'month' ? 30 : 3650;
  const cutoff = Date.now() - days * 86400000;
  const inRange = (date) => new Date(date).getTime() >= cutoff;

  const f = useMemo(() => {
    const validSales = sales.filter((s) => s.status !== 'Refunded' && inRange(s.date));
    const revenue = validSales.reduce((s, x) => s + x.total, 0);
    const tax = validSales.reduce((s, x) => s + x.tax, 0);
    const cogs = validSales.reduce((s, x) => s + x.cost, 0);
    const grossProfit = revenue - tax - cogs;
    const expenseTotal = expenses.filter((e) => inRange(e.date)).reduce((s, e) => s + Number(e.amount), 0);
    const netProfit = grossProfit - expenseTotal;
    const payablePOs = purchases.filter((p) => p.paid < p.total);
    const payables = payablePOs.reduce((s, p) => s + (p.total - p.paid), 0);
    const receivables = customers.reduce((s, c) => s + Number(c.balance || 0), 0);
    const supplierBalance = suppliers.reduce((s, x) => s + Number(x.balance || 0), 0);
    const byPayment = validSales.reduce((acc, s) => {
      acc[s.payment] = (acc[s.payment] || 0) + s.total;
      return acc;
    }, {});
    const cashFlowIn = revenue;
    const cashFlowOut = expenseTotal + purchases.reduce((s, p) => s + Number(p.paid || 0), 0);
    return { revenue, tax, cogs, grossProfit, expenseTotal, netProfit, payables, receivables, supplierBalance, byPayment, cashFlowIn, cashFlowOut, count: validSales.length };
  }, [sales, purchases, expenses, customers, suppliers, cutoff]);

  return (
    <>
      <PageHeader
        title="Finance"
        subtitle="Profit and loss, cash flow, receivables and payables."
        actions={
          <div className="row-gap">
            {['day', 'week', 'month', 'all'].map((r) => (
              <button key={r} className={`btn btn-sm ${range === r ? 'btn-primary' : 'btn-outline'}`} onClick={() => setRange(r)}>
                {r === 'day' ? 'Today' : r === 'week' ? '7 days' : r === 'month' ? '30 days' : 'All time'}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <StatCard icon={DollarSign} label="Revenue (net of refunds)" value={money(f.revenue)} hint={`${f.count} sales`} />
        <StatCard icon={TrendingUp} label="Gross profit" value={money(f.grossProfit)} color="green" hint="Revenue − tax − cost of goods" />
        <StatCard icon={Wallet} label="Expenses" value={money(f.expenseTotal)} color="amber" />
        <StatCard icon={TrendingDown} label="Net profit" value={money(f.netProfit)} color={f.netProfit >= 0 ? 'violet' : 'red'} />
      </div>

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-title"><h3>Profit &amp; loss statement</h3><span className="muted" style={{ fontSize: 12 }}>{settings.currency || 'USD'}</span></div>
          <div className="list-item"><span>Sales revenue</span><strong>{money(f.revenue)}</strong></div>
          <div className="list-item"><span>Less: tax collected</span><strong>−{money(f.tax)}</strong></div>
          <div className="list-item"><span>Less: cost of goods sold</span><strong>−{money(f.cogs)}</strong></div>
          <div className="list-item"><span>Gross profit</span><strong>{money(f.grossProfit)}</strong></div>
          <div className="list-item"><span>Less: operating expenses</span><strong>−{money(f.expenseTotal)}</strong></div>
          <div className="list-item" style={{ fontSize: 17 }}><span>Net profit</span><strong style={{ color: f.netProfit >= 0 ? 'var(--success)' : 'var(--danger)' }}>{money(f.netProfit)}</strong></div>
        </div>

        <div className="card">
          <div className="card-title"><h3>Cash flow</h3></div>
          <div className="list-item"><span className="row-gap"><Landmark size={16} /> Cash in (sales)</span><strong>{money(f.cashFlowIn)}</strong></div>
          <div className="list-item"><span className="row-gap"><Landmark size={16} /> Cash out (expenses + supplier payments)</span><strong>{money(f.cashFlowOut)}</strong></div>
          <div className="list-item"><span>Net cash position</span><strong>{money(f.cashFlowIn - f.cashFlowOut)}</strong></div>
          <h4 style={{ marginTop: 18 }}>Revenue by payment method</h4>
          {Object.keys(f.byPayment).length === 0 && <div className="empty">No sales in this period.</div>}
          {Object.entries(f.byPayment).map(([method, amount]) => (
            <div className="list-item" key={method}><span>{method}</span><strong>{money(amount)}</strong></div>
          ))}
        </div>
      </div>

      <div className="grid grid-3">
        <div className="card"><div className="stat-label">Accounts receivable (customers)</div><div className="stat-value">{money(f.receivables)}</div></div>
        <div className="card"><div className="stat-label">Accounts payable (open purchase orders)</div><div className="stat-value">{money(f.payables)}</div></div>
        <div className="card"><div className="stat-label">Supplier balances</div><div className="stat-value">{money(f.supplierBalance)}</div></div>
      </div>
    </>
  );
}