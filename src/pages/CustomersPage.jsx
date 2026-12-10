import React from 'react';
import ModulePage from '../components/ModulePage.jsx';

const config = {
  title: 'Customers',
  singular: 'customer',
  subtitle: 'Profiles, credit accounts and loyalty points.',
  collection: 'customers',
  searchKeys: ['name', 'phone', 'email', 'tier'],
  blank: { name: '', phone: '', email: '', creditLimit: 0, balance: 0, points: 0, tier: 'Member' },
  fields: [
    { key: 'name', label: 'Full name', required: true, full: true },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'creditLimit', label: 'Credit limit', type: 'number' },
    { key: 'balance', label: 'Outstanding balance', type: 'number' },
    { key: 'points', label: 'Loyalty points', type: 'number' },
    { key: 'tier', label: 'Membership tier', type: 'select', options: ['Member', 'Silver', 'Gold', 'Platinum'] },
  ],
  columns: [
    { key: 'name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'tier', label: 'Tier', render: (v) => <span className="badge info">{v}</span> },
    { key: 'balance', label: 'Balance', render: (v) => `$${Number(v).toFixed(2)}` },
    { key: 'points', label: 'Points' },
  ],
  summary: (rows) => [
    { label: 'Customers', value: rows.length },
    { label: 'Outstanding credit', value: `$${rows.reduce((s, r) => s + Number(r.balance || 0), 0).toFixed(2)}` },
    { label: 'Loyalty points', value: rows.reduce((s, r) => s + Number(r.points || 0), 0) },
    { label: 'Platinum members', value: rows.filter((r) => r.tier === 'Platinum').length },
  ],
};

export default function CustomersPage() {
  return <ModulePage config={config} />;
}