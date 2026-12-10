import React, { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';
import { nextId } from '../services/storage.js';

export default function PurchasesPage() {
  const { purchases, suppliers, products, save, toast, logAudit } = useApp();
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? '');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [qty, setQty] = useState(1);
  const [cost, setCost] = useState(products[0]?.purchasePrice ?? 0);

  const supplierName = (id) => suppliers.find((s) => s.id === id)?.name || '—';

  const createPO = (e) => {
    e.preventDefault();
    const product = products.find((p) => String(p.id) === String(productId));
    const n = Number(qty);
    if (!product || n <= 0) return toast('Choose a product and quantity.', 'error');
    const total = n * Number(cost);
    const po = {
      id: nextId(purchases),
      po: `PO-${2000 + purchases.length + 1}`,
      date: new Date().toISOString(),
      supplierId: Number(supplierId),
      items: [{ productId: product.id, name: product.name, qty: n, cost: Number(cost) }],
      total: Number(total.toFixed(2)),
      paid: 0,
      status: 'Pending',
    };
    save('purchases', [po, ...purchases]);
    logAudit('Purchase order created', po.po);
    toast(`${po.po} created.`, 'success');
  };

  // Receiving goods increases stock and the supplier balance is reduced by payments.
  const receive = (po) => {
    if (po.status === 'Received') return;
    save('products', products.map((p) => {
      const line = po.items.find((it) => it.productId === p.id);
      return line ? { ...p, stock: p.stock + line.qty, purchasePrice: line.cost } : p;
    }));
    save('purchases', purchases.map((x) => (x.id === po.id ? { ...x, status: 'Received' } : x)));
    save('stockMovements', [
      ...po.items.map((it, i) => ({ id: Date.now() + i, date: new Date().toISOString(), productId: it.productId, type: 'Purchase', qty: it.qty, note: po.po })),
      ...JSON.parse(localStorage.getItem('shopnexa:stockMovements') || '[]'),
    ]);
    logAudit('Goods received', po.po);
    toast(`${po.po} received into stock.`, 'success');
  };

  const pay = (po) => {
    const due = po.total - po.paid;
    if (due <= 0) return;
    save('purchases', purchases.map((x) => (x.id === po.id ? { ...x, paid: po.total } : x)));
    logAudit('Supplier payment', `${po.po} – $${due.toFixed(2)}`);
    toast(`Paid $${due.toFixed(2)} to ${supplierName(po.supplierId)}.`, 'success');
  };

  return (
    <>
      <PageHeader title="Purchases" subtitle="Purchase orders, goods receiving and supplier payments." />
      <div className="grid grid-pos">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>PO</th><th>Supplier</th><th>Items</th><th>Total</th><th>Paid</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {purchases.length === 0 && <tr><td colSpan={7}><div className="empty">No purchase orders yet.</div></td></tr>}
              {purchases.map((po) => (
                <tr key={po.id}>
                  <td>{po.po}</td>
                  <td>{supplierName(po.supplierId)}</td>
                  <td>{po.items.map((it) => `${it.qty} × ${it.name}`).join(', ')}</td>
                  <td>${po.total.toFixed(2)}</td>
                  <td>${po.paid.toFixed(2)}</td>
                  <td><span className={`badge ${po.status === 'Received' ? 'success' : 'warning'}`}>{po.status}</span></td>
                  <td>
                    <div className="actions">
                      {po.status !== 'Received' && <button className="btn btn-sm btn-outline" onClick={() => receive(po)}>Receive</button>}
                      {po.paid < po.total && <button className="btn btn-sm btn-primary" onClick={() => pay(po)}>Pay</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-title"><h3>New purchase order</h3></div>
          <form onSubmit={createPO} className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="form-group">
              <label htmlFor="ps">Supplier</label>
              <select id="ps" className="select" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="pp">Product</label>
              <select id="pp" className="select" value={productId} onChange={(e) => { setProductId(e.target.value); const p = products.find((x) => String(x.id) === e.target.value); if (p) setCost(p.purchasePrice); }}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="pq">Quantity</label>
              <input id="pq" className="input" type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="pc">Unit cost</label>
              <input id="pc" className="input" type="number" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} />
            </div>
            <button className="btn btn-primary" type="submit">Create order</button>
          </form>
        </div>
      </div>
    </>
  );
}