import React, { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';
import { nextId } from '../services/storage.js';

export default function InventoryPage() {
  const { products, stockMovements, warehouses, save, toast, logAudit } = useApp();
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [type, setType] = useState('Adjustment');
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');

  const value = products.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
  const low = products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel);
  const out = products.filter((p) => p.stock === 0);

  const adjust = (e) => {
    e.preventDefault();
    const n = Number(qty);
    if (!productId || !n) return toast('Choose a product and a non-zero quantity.', 'error');
    const product = products.find((p) => String(p.id) === String(productId));
    const delta = type === 'Adjustment' ? n : type === 'Transfer Out' ? -Math.abs(n) : Math.abs(n);
    if (product.stock + delta < 0) return toast('Stock cannot go below zero.', 'error');
    save('products', products.map((p) => (p.id === product.id ? { ...p, stock: p.stock + delta } : p)));
    save('stockMovements', [
      { id: nextId(stockMovements), date: new Date().toISOString(), productId: product.id, type, qty: delta, note: note || type },
      ...stockMovements,
    ]);
    logAudit('Stock movement', `${product.name} ${delta > 0 ? '+' : ''}${delta}`);
    toast('Stock updated.', 'success');
    setNote('');
  };

  return (
    <>
      <PageHeader title="Inventory" subtitle="Stock levels, adjustments, transfers and valuation." />
      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <div className="card"><div className="stat-label">Inventory valuation</div><div className="stat-value">${value.toFixed(2)}</div></div>
        <div className="card"><div className="stat-label">Low stock</div><div className="stat-value">{low.length}</div></div>
        <div className="card"><div className="stat-label">Out of stock</div><div className="stat-value">{out.length}</div></div>
        <div className="card"><div className="stat-label">Warehouses</div><div className="stat-value">{warehouses.length}</div></div>
      </div>

      <div className="grid grid-pos">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Product</th><th>Warehouse</th><th>Stock</th><th>Reorder</th><th>Status</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.image} {p.name}</td>
                  <td>{p.warehouse}</td>
                  <td>{p.stock}</td>
                  <td>{p.reorderLevel}</td>
                  <td><span className={`badge ${p.stock === 0 ? 'danger' : p.stock <= p.reorderLevel ? 'warning' : 'success'}`}>{p.stock === 0 ? 'Out of stock' : p.stock <= p.reorderLevel ? 'Low stock' : 'In stock'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-title"><h3>Stock adjustment</h3></div>
          <form onSubmit={adjust} className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="form-group">
              <label htmlFor="ip">Product</label>
              <select id="ip" className="select" value={productId} onChange={(e) => setProductId(e.target.value)}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="it">Movement type</label>
              <select id="it" className="select" value={type} onChange={(e) => setType(e.target.value)}>
                <option>Adjustment</option>
                <option>Purchase</option>
                <option>Transfer Out</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="iq">Quantity</label>
              <input id="iq" className="input" type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="inote">Note</label>
              <input id="inote" className="input" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <button className="btn btn-primary" type="submit">Apply movement</button>
          </form>
          <h4 className="mt-2" style={{ marginTop: 18 }}>Recent movements</h4>
          {stockMovements.slice(0, 6).map((m) => {
            const p = products.find((x) => x.id === m.productId);
            return (
              <div className="list-item" key={m.id}>
                <span>{p ? p.name : 'Unknown'} · {m.type}</span>
                <span className={`badge ${m.qty >= 0 ? 'success' : 'danger'}`}>{m.qty > 0 ? '+' : ''}{m.qty}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}