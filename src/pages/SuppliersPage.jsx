import React from 'react';
import ModulePage from '../components/ModulePage.jsx';

const config = {
  title: 'Suppliers',
  singular: 'supplier',
  subtitle: 'Supplier contacts and outstanding balances.',
  collection: 'suppliers',
  searchKeys: ['name', 'contact', 'phone', 'email'],
  blank: { name: '', contact: '', phone: '', email: '', balance: 0 },
  fields: [
    { key: 'name', label: 'Company name', required: true, full: true },
    { key: 'contact', label: 'Contact person' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'balance', label: 'Outstanding balance', type: 'number' },
  ],
  columns: [
    { key: 'name', label: 'Supplier' },
    { key: 'contact', label: 'Contact' },
    { key: 'phone', label: 'Phone' },
    { key: 'balance', label: 'Balance', render: (v) => `$${Number(v).toFixed(2)}` },
  ],
  summary: (rows) => [
    { label: 'Suppliers', value: rows.length },
    { label: 'Total payable', value: `$${rows.reduce((s, r) => s + Number(r.balance || 0), 0).toFixed(2)}` },
  ],
};

export default function SuppliersPage() {
  return <ModulePage config={config} />;
}