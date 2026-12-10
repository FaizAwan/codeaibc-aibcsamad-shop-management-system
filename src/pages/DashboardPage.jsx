import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Chart from 'chart.js/auto';
import {
  DollarSign, TrendingUp, Wallet, PiggyBank, Package, Users, Truck, AlertTriangle, XCircle, Receipt,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import StatCard from '../components/StatCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const money = (n) => `$${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function DashboardPage() {
  const { products, sales, customers, suppliers, expenses } = useApp();
  const [range, setRange] = useState('week');
  const { theme } = useTheme();
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const days = range === 'day' ? 1 : range === 'week' ? 7 : 30;

  const metrics = useMemo(() => {
    const now = Date.now();
    const cutoff = now - days * 86400000;
    const inRange = sales.filter((s) => new Date(s.date).getTime() >= cutoff && s.status !== 'Refunded');
    const revenue = inRange.reduce((s, x) => s + x.total, 0);
    const cost = inRange.reduce((s, x) => s + x.cost, 0);
    const grossProfit = revenue - cost;
    const expenseTotal = expenses
      .filter((e) => new Date(e.date).getTime() >= cutoff)
      .reduce((s, e) => s + e.amount, 0);
    const netProfit = grossProfit - expenseTotal;
    const allSalesTotal = sales.filter((s) => s.status !== 'Refunded').reduce((s, x) => s + x.total, 0);

    const soldByProduct = {};
    sales.forEach((s) => s.items.forEach((it) => {
      soldByProduct[it.productId] = (soldByProduct[it.productId] || 0) + it.qty;
    }));
    const bestSellers = Object.entries(soldByProduct)
      .map(([id, qty]) => ({ product: products.find((p) => String(p.id) === id), qty }))
      .filter((b) => b.product)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel);
    const outOfStock = products.filter((p) => p.stock === 0);

    return { revenue, grossProfit, expenseTotal, netProfit, allSalesTotal, bestSellers, lowStock, outOfStock, inRange };
  }, [sales, expenses, products, days]);

  // Build a day-by-day series for the chart.
  useEffect(() => {
    if (!chartRef.current) return;
    const labels = [];
    const revenueSeries = [];
    const profitSeries = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      labels.push(d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
      const daySales = sales.filter((s) => new Date(s.date).toDateString() === key && s.status !== 'Refunded');
      const rev = daySales.reduce((s, x) => s + x.total, 0);
      const cost = daySales.reduce((s, x) => s + x.cost, 0);
      revenueSeries.push(Number(rev.toFixed(2)));
      profitSeries.push(Number((rev - cost).toFixed(2)));
    }
    const textColor = theme === 'dark' ? '#cbd5e1' : '#475569';
    const gridColor = theme === 'dark' ? 'rgba(148,163,184,.12)' : 'rgba(100,116,139,.15)';

    if (chartInstance.current) chartInstance.current.destroy();
    chartInstance.current = new Chart(chartRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'Revenue', data: revenueSeries, borderColor: '#2563eb', backgroundColor: 'rgba(37,99,235,.15)', fill: true, tension: 0.35 },
          { label: 'Gross profit', data: profitSeries, borderColor: '#16a34a', backgroundColor: 'rgba(22,163,74,.12)', fill: true, tension: 0.35 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: textColor } } },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor } },
        },
      },
    });
    return () => chartInstance.current && chartInstance.current.destroy();
  }, [sales, days, theme]);

  const recent = [...sales].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="A live view of your shop performance."
        actions={
          <div className="row-gap">
            {['day', 'week', 'month'].map((r) => (
              <button key={r} className={`btn btn-sm ${range === r ? 'btn-primary' : 'btn-outline'}`} onClick={() => setRange(r)}>
                {r === 'day' ? 'Daily' : r === 'week' ? 'Weekly' : 'Monthly'}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <StatCard icon={DollarSign} label="Total revenue" value={money(metrics.revenue)} hint={`${metrics.inRange.length} sales in range`} />
        <StatCard icon={Receipt} label="Total sales (all time)" value={money(metrics.allSalesTotal)} color="green" />
        <StatCard icon={TrendingUp} label="Gross profit" value={money(metrics.grossProfit)} color="green" />
        <StatCard icon={PiggyBank} label="Net profit" value={money(metrics.netProfit)} color={metrics.netProfit >= 0 ? 'violet' : 'red'} hint={`Expenses ${money(metrics.expenseTotal)}`} />
      </div>

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <StatCard icon={Package} label="Products" value={products.length} />
        <StatCard icon={Users} label="Customers" value={customers.length} color="violet" />
        <StatCard icon={Truck} label="Suppliers" value={suppliers.length} color="amber" />
        <StatCard icon={Wallet} label="Total expenses" value={money(metrics.expenseTotal)} color="red" hint={`Last ${days} day${days > 1 ? 's' : ''}`} />
      </div>

      <div className="grid grid-pos" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-title"><h3>Revenue &amp; gross profit</h3><span className="muted" style={{ fontSize: 12 }}>{range === 'day' ? 'Today' : `Last ${days} days`}</span></div>
          <div className="chart-box"><canvas ref={chartRef} /></div>
        </div>
        <div className="card">
          <div className="card-title"><h3>Alerts</h3></div>
          <div className="list-item">
            <span className="row-gap"><AlertTriangle size={18} color="#f59e0b" /> Low-stock items</span>
            <span className="badge warning">{metrics.lowStock.length}</span>
          </div>
          <div className="list-item">
            <span className="row-gap"><XCircle size={18} color="#dc2626" /> Out-of-stock items</span>
            <span className="badge danger">{metrics.outOfStock.length}</span>
          </div>
          <div className="mt-2">
            {[...metrics.lowStock, ...metrics.outOfStock].slice(0, 5).map((p) => (
              <div className="list-item" key={p.id}>
                <span>{p.name}</span>
                <span className={`badge ${p.stock === 0 ? 'danger' : 'warning'}`}>{p.stock === 0 ? 'Out' : `${p.stock} left`}</span>
              </div>
            ))}
          </div>
          <Link to="/inventory" className="btn btn-outline btn-sm mt-2" style={{ marginTop: 12 }}>Open inventory</Link>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title"><h3>Recent transactions</h3><Link to="/sales" className="btn btn-ghost btn-sm">View all</Link></div>
          {recent.length === 0 && <div className="empty">No transactions yet.</div>}
          {recent.map((s) => (
            <div className="list-item" key={s.id}>
              <div>
                <strong>{s.invoice}</strong>
                <div className="muted" style={{ fontSize: 12 }}>{new Date(s.date).toLocaleString()} · {s.payment}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>{money(s.total)}</strong>
                <div><span className={`badge ${s.status === 'Refunded' ? 'danger' : 'success'}`}>{s.status}</span></div>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-title"><h3>Best-selling products</h3></div>
          {metrics.bestSellers.length === 0 && <div className="empty">No sales data yet.</div>}
          {metrics.bestSellers.map((b) => {
            const max = metrics.bestSellers[0].qty || 1;
            return (
              <div key={b.product.id} style={{ marginBottom: 14 }}>
                <div className="row-gap" style={{ justifyContent: 'space-between' }}>
                  <span>{b.product.image} {b.product.name}</span>
                  <strong>{b.qty} sold</strong>
                </div>
                <div className="progress mt-2"><span style={{ width: `${(b.qty / max) * 100}%` }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}