import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const DEMO = [
  { label: 'Super Admin', email: 'admin@shopnexa.com', password: 'admin123' },
  { label: 'Manager', email: 'manager@shopnexa.com', password: 'manager123' },
  { label: 'Cashier', email: 'cashier@shopnexa.com', password: 'cashier123' },
  { label: 'Accountant', email: 'accountant@shopnexa.com', password: 'accounts123' },
];

export default function LoginPage() {
  const { user, login, toast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const submit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    const res = login(email, password);
    if (!res.ok) setError(res.message);
    else toast('Welcome back to ShopNexa!', 'success');
  };

  const quick = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="login-wrap">
      <section className="login-hero">
        <div className="orb a" />
        <div className="orb b" />
        <div className="brand-logo" style={{ marginBottom: 24 }}>S</div>
        <h1>Smart Retail.<br /><span className="grad">Smarter Business.</span></h1>
        <p>
          ShopNexa unifies point of sale, inventory, purchasing, customers, finance and reporting
          in one premium workspace built for modern retail.
        </p>
      </section>

      <section className="login-card-wrap">
        <div className="login-card">
          <h2>Welcome back</h2>
          <p className="muted">Sign in to your ShopNexa workspace.</p>

          <form onSubmit={submit} className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }} />
                <input id="email" className="input" style={{ paddingLeft: 36 }} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@shop.com" />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }} />
                <input id="password" className="input" style={{ paddingLeft: 36 }} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              </div>
            </div>
            {error && <div className="error-text">{error}</div>}
            <button className="btn btn-primary" type="submit" style={{ justifyContent: 'center' }}>
              <Sparkles size={16} /> Sign in
            </button>
          </form>

          <div className="demo-accounts">
            <small className="muted">Demo accounts (click to fill)</small>
            {DEMO.map((acc) => (
              <button key={acc.email} className="btn btn-outline" type="button" onClick={() => quick(acc)}>
                {acc.label} · {acc.email}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}