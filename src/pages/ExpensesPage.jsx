import React from 'react';
import ModulePage from '../components/ModulePage.jsx';

const EXPENSE_CATEGORIES = ['Rent', 'Electricity', 'Water', 'Transportation', 'Salaries', 'Marketing', 'Maintenance', 'Other'];

const config = {
  title: 'Expenses',
  singular: 'expense',
  subtitle: 'Daily and monthly operating costs by category.',
  collection: 'expenses',
  searchKeys: ['category', 'description'],
  blank: { date: new Date().toISOString().slice(0, 10), category: 'Rent', description: '', amount: 0 },
  fields: [
    { key: 'date', label: 'Date', type: 'date', required: true },
    { key: 'category', label: 'Category', type: 'select', options: EXPENSE_CATEGORIES },
    { key: 'description', label: 'Description', required: true, full: true },
    { key: 'amount', label: 'Amount', type: 'number', required: true },
  ],
  columns: [
    { key: 'date', label: 'Date', render: (v) => (v ? new Date(v).toLocaleDateString() : '—') },
    { key: 'category', label: 'Category', render: (v) => <span className="badge info">{v}</span> },
    { key: 'description', label: 'Description' },
    { key: 'amount', label: 'Amount', render: (v) => `$${Number(v).toFixed(2)}` },
  ],
  summary: (rows) => {
    const total = rows.reduce((s, r) => s + Number(r.amount || 0), 0);
    const monthStart = Date.now() - 30 * 86400000;
    const monthly = rows
      .filter((r) => new Date(r.date).getTime() >= monthStart)
      .reduce((s, r) => s + Number(r.amount || 0), 0);
    const largest = rows.reduce((m, r) => (Number(r.amount) > m ? Number(r.amount) : m), 0);
    return [
      { label: 'Total expenses', value: `$${total.toFixed(2)}` },
      { label: 'Last 30 days', value: `$${monthly.toFixed(2)}` },
      { label: 'Entries', value: rows.length },
      { label: 'Largest single expense', value: `$${largest.toFixed(2)}` },
    ];
  },
};

export default function ExpensesPage() {
  return <ModulePage config={config} />;
}