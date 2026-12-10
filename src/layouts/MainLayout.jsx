import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, Package, Warehouse, Receipt, Truck, Users, UserSquare,
  Briefcase, Wallet, Landmark, BarChart3, Bell, ShieldCheck, Settings, Menu, Search,
  LogOut, Moon, Sun, ChevronLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import ToastStack from '../components/Toast.jsx';

const NAV = [
  { section: 'Overview', items: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/pos', label: 'Point of Sale', icon: ShoppingCart },
  ]},
  { section: 'Catalog', items: [
    { to: '/products', label: 'Products', icon: Package },
    { to: '/inventory', label: 'Inventory', icon: Warehouse },
  ]},
  { section: 'Trade', items: [
    { to: '/sales', label: 'Sales', icon: Receipt },
    { to: '/purchases', label: 'Purchases', icon: Truck },
    { to: '/customers', label: 'Customers', icon: Users },
    { to: '/suppliers', label: 'Suppliers', icon: UserSquare },
  ]},
  { section: 'Operations', items: [
    { to: '/employees', label: 'Employees', icon: Briefcase },
    { to: '/expenses', label: 'Expenses', icon: Wallet },
    { to: '/finance', label: 'Finance', icon: Landmark },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
  ]},
  { section: 'System', items: [
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/users', label: 'Users & Roles', icon: ShieldCheck },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]},
];

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { user, logout, notifications, settings } = useApp();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const unread = notifications.filter((n) => !n.read).length;

  const initials = user ? user.name.split(' ').map((p) => p[0]).join('').slice(0, 2) : 'U';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-logo">S</div>
          <div className="brand-text">
            <small>Smart Retail. Smarter Business.</small>
            <strong>ShopNexa</strong>
          </div>
        </div>
        <ul className="nav-list">
          {NAV.map((group) => (
            <React.Fragment key={group.section}>
              <li className="nav-section">{group.section}</li>
              {group.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                    title={label}
                  >
                    <Icon size={18} />
                    <span className="nav-label">{label}</span>
                  </NavLink>
                </li>
              ))}
            </React.Fragment>
          ))}
        </ul>
        <div className="sidebar-footer">
          <div>{settings.shopName || 'ShopNexa'}</div>
          <div>v1.0 · Demo mode</div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-toggle" onClick={() => setMobileOpen((o) => !o)} aria-label="Menu">
            <Menu size={18} />
          </button>
          <button className="icon-btn" onClick={() => setCollapsed((c) => !c)} aria-label="Collapse sidebar" title="Collapse sidebar">
            <ChevronLeft size={18} style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: '.2s' }} />
          </button>
          <div className="search">
            <Search size={16} />
            <input
              placeholder="Quick search products, customers, invoices…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) {
                  window.location.hash = `#/products`;
                }
              }}
            />
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
            <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle dark / light mode">
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <NavLink to="/notifications" className="icon-btn" aria-label="Notifications">
              <Bell size={18} />
              {unread > 0 && <span className="badge-dot">{unread}</span>}
            </NavLink>
            <div className="user-chip">
              <div className="avatar">{initials}</div>
              <div>
                <strong style={{ fontSize: 13 }}>{user?.name}</strong>
                <small>{user?.role}</small>
              </div>
            </div>
            <button className="icon-btn" onClick={logout} aria-label="Log out" title="Log out">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="content" key={location.pathname}>
          <Outlet />
        </main>
      </div>

      <ToastStack />
    </div>
  );
}