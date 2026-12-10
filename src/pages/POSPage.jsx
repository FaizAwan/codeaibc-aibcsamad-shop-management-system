import React, { useMemo, useState } from 'react';
import { Minus, Plus, Trash2, Printer } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';
import { CATEGORIES } from '../services/demoData.js';
import { nextId } from '../services/storage.js';

const PAYMENTS = ['Cash', 'Card', 'Bank Transfer', 'Digital Wallet'];

export default function POSPage() {
  const { products, sales, customers, settings, save, toast, logAudit } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [discountPct, setDiscountPct] = useState(0);
  const [payment, setPayment] = useState('Cash');
  const [customerId, setCustomerId] = useState('');
  const [receipt, setReceipt] = useState(null);

  const visible = useMemo(() => products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.barcode.includes(q) || p.sku.toLowerCase().includes(q);
    const matchC = category === 'All' || p.category === category;
    return matchQ && matchC;
  }), [products, search, category]);

  const addToCart = (product) => {
    const inCart = cart.find((c) => c.productId === product.id);
    const qtyInCart = inCart ? inCart.qty : 0;
    if (qtyInCart + 1 > product.stock) {
      toast(`Only ${product.stock} unit(s) of ${product.name} in stock.`, 'error');
      return;
    }
    if (inCart) {
      setCart(cart.map((c) => (c.productId === product.id ? { ...c, qty: c.qty + 1 } : c)));
    } else {
      setCart([...cart, { productId: product.id, name: product.name, price: product.sellPrice, cost: product.purchasePrice, qty: 1 }]);
    }
  };

  // Barcode scanner support: Enter on the search box adds an exact barcode match.
  const onSearchKey = (e) => {
    if (e.key !== 'Enter') return;
    const exact = products.find((p) => p.barcode === search.trim());
    if (exact) {
      addToCart(exact);
      setSearch('');
    }
  };

  const changeQty = (productId, delta) => {
    const product = products.find((p) => p.id === productId);
    setCart(cart
      .map((c) => {
        if (c.productId !== productId) return c;
        const qty = c.qty + delta;
        if (qty > (product?.stock ?? 0)) {
          toast(`Only ${product.stock} unit(s) available.`, 'error');
          return c;
        }
        return { ...c, qty };
      })
      .filter((c) => c.qty > 0));
  };

  const subtotal = cart.reduce((s, c) => s + c.qty * c.price, 0);
  const discount = subtotal * (Math.min(Math.max(Number(discountPct) || 0, 0), 100) / 100);
  const taxable = subtotal - discount;
  const tax = taxable * ((settings.taxRate || 0) / 100);
  const total = taxable + tax;

  const checkout = () => {
    if (cart.length === 0) return toast('Cart is empty.', 'error');
    const cost = cart.reduce((s, c) => s + c.qty * c.cost, 0);
    const sale = {
      id: nextId(sales),
      invoice: `${settings.invoicePrefix || 'INV-'}${1000 + sales.length + 1}`,
      date: new Date().toISOString(),
      customerId: customerId ? Number(customerId) : null,
      items: cart.map((c) => ({ productId: c.productId, name: c.name, qty: c.qty, price: c.price })),
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      total: Number(total.toFixed(2)),
      cost: Number(cost.toFixed(2)),
      payment,
      status: 'Completed',
    };
    // Reduce stock for every sold product.
    const updatedProducts = products.map((p) => {
      const line = cart.find((c) => c.productId === p.id);
      return line ? { ...p, stock: p.stock - line.qty } : p;
    });
    save('products', updatedProducts);
    save('sales', [sale, ...sales]);
    save('stockMovements', [
      ...cart.map((c, i) => ({ id: Date.now() + i, date: sale.date, productId: c.productId, type: 'Sale', qty: -c.qty, note: sale.invoice })),
      ...(JSON.parse(localStorage.getItem('shopnexa:stockMovements') || '[]')),
    ]);
    logAudit('Completed sale', `${sale.invoice} – $${sale.total.toFixed(2)}`);
    setReceipt(sale);
    setCart([]);
    setDiscountPct(0);
    toast(`Sale ${sale.invoice} completed.`, 'success');
  };

  const cancelOrder = () => {
    setCart([]);
    setDiscountPct(0);
    toast('Order cancelled.', 'info');
  };

  return (
    <>
      <PageHeader title="Point of Sale" subtitle="Scan or search products, build the cart and take payment." />

      <div className="grid grid-pos">
        <div className="card">
          <div className="toolbar">
            <input className="input" placeholder="Search name, SKU or scan barcode + Enter…" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={onSearchKey} style={{ flex: 1 }} />
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>All</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="pos-products">
            {visible.map((p) => (
              <button key={p.id} className="pos-product" onClick={() => addToCart(p)} disabled={p.stock === 0}>
                <div className="thumb">{p.image}</div>
                <strong style={{ fontSize: 13 }}>{p.name}</strong>
                <div className="row-gap" style={{ justifyContent: 'space-between', marginTop: 6 }}>
                  <span>${p.sellPrice.toFixed(2)}</span>
                  <span className={`badge ${p.stock === 0 ? 'danger' : p.stock <= p.reorderLevel ? 'warning' : 'success'}`}>{p.stock === 0 ? 'Out' : p.stock}</span>
                </div>
              </button>
            ))}
            {visible.length === 0 && <div className="empty">No products match your search.</div>}
          </div>
        </div>

        <div className="card">
          <div className="card-title"><h3>Cart</h3><span className="muted">{cart.length} line(s)</span></div>
          {cart.length === 0 && <div className="empty">Cart is empty. Add products to begin.</div>}
          {cart.map((c) => (
            <div className="cart-line" key={c.productId}>
              <div>
                <strong>{c.name}</strong>
                <div className="muted" style={{ fontSize: 12 }}>${c.price.toFixed(2)} each</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="qty">
                  <button onClick={() => changeQty(c.productId, -1)} aria-label="Decrease"><Minus size={12} /></button>
                  <span>{c.qty}</span>
                  <button onClick={() => changeQty(c.productId, 1)} aria-label="Increase"><Plus size={12} /></button>
                  <button onClick={() => setCart(cart.filter((x) => x.productId !== c.productId))} aria-label="Remove"><Trash2 size={12} /></button>
                </div>
                <strong>${(c.qty * c.price).toFixed(2)}</strong>
              </div>
            </div>
          ))}

          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 14 }}>
            <div className="form-group">
              <label htmlFor="disc">Discount %</label>
              <input id="disc" className="input" type="number" min="0" max="100" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="cust">Customer</label>
              <select id="cust" className="select" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Walk-in customer</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="totals">
            <div className="row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="row"><span>Discount</span><span>−${discount.toFixed(2)}</span></div>
            <div className="row"><span>Tax ({settings.taxRate || 0}%)</span><span>${tax.toFixed(2)}</span></div>
            <div className="row grand"><span>Total</span><span>${total.toFixed(2)}</span></div>
          </div>

          <div className="pay-methods mt-2">
            {PAYMENTS.map((m) => (
              <button key={m} className={payment === m ? 'active' : ''} onClick={() => setPayment(m)}>{m}</button>
            ))}
          </div>

          <div className="row-gap mt-2" style={{ marginTop: 16 }}>
            <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={checkout}>Charge ${total.toFixed(2)}</button>
            <button className="btn btn-outline" onClick={cancelOrder}>Cancel</button>
          </div>
        </div>
      </div>

      {receipt && (
        <div className="card" style={{ marginTop: 18, maxWidth: 420 }}>
          <div className="card-title"><h3>Receipt {receipt.invoice}</h3><button className="btn btn-sm btn-outline" onClick={() => window.print()}><Printer size={14} /> Print</button></div>
          <div className="receipt">
            <div style={{ textAlign: 'center', fontWeight: 700 }}>{settings.shopName}</div>
            <div style={{ textAlign: 'center' }}>{settings.address}</div>
            <hr />
            {receipt.items.map((it) => (
              <div className="row" key={it.productId}><span>{it.qty} × {it.name}</span><span>${(it.qty * it.price).toFixed(2)}</span></div>
            ))}
            <hr />
            <div className="row"><span>Subtotal</span><span>${receipt.subtotal.toFixed(2)}</span></div>
            <div className="row"><span>Discount</span><span>${receipt.discount.toFixed(2)}</span></div>
            <div className="row"><span>Tax</span><span>${receipt.tax.toFixed(2)}</span></div>
            <div className="row" style={{ fontWeight: 700 }}><span>TOTAL</span><span>${receipt.total.toFixed(2)}</span></div>
            <hr />
            <div style={{ textAlign: 'center' }}>{settings.receiptFooter}</div>
          </div>
        </div>
      )}
    </>
  );
}