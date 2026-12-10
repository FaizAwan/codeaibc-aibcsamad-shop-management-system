import React from 'react';
import ModulePage from '../components/ModulePage.jsx';

const config = {
  title: 'Employees',
  singular: 'employee',
  subtitle: 'Staff profiles, shifts, salaries and performance.',
  collection: 'employees',
  searchKeys: ['name', 'role', 'shift', 'status'],
  blank: { name: '', role: 'Cashier', phone: '', salary: 0, shift: 'Morning', attendance: 0, performance: 0, status: 'Active' },
  fields: [
    { key: 'name', label: 'Full name', required: true, full: true },
    { key: 'role', label: 'Role', type: 'select', options: ['Manager', 'Cashier', 'Inventory Manager', 'Accountant', 'Administrator'] },
    { key: 'phone', label: 'Phone' },
    { key: 'salary', label: 'Monthly salary', type: 'number' },
    { key: 'shift', label: 'Shift', type: 'select', options: ['Morning', 'Day', 'Evening', 'Night'] },
    { key: 'attendance', label: 'Days present (month)', type: 'number' },
    { key: 'performance', label: 'Performance score (0-100)', type: 'number' },
    { key: 'status', label: 'Status', type: 'select', options: ['Active', 'On leave', 'Inactive'] },
  ],
  columns: [
    { key: 'name', label: 'Employee' },
    { key: 'role', label: 'Role' },
    { key: 'shift', label: 'Shift' },
    { key: 'salary', label: 'Salary', render: (v) => `$${Number(v).toFixed(2)}` },
    { key: 'attendance', label: 'Attendance' },
    { key: 'performance', label: 'Performance', render: (v) => `${v}%` },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'Active' ? 'success' : 'warning'}`}>{v}</span> },
  ],
  summary: (rows) => [
    { label: 'Employees', value: rows.length },
    { label: 'Active', value: rows.filter((r) => r.status === 'Active').length },
    { label: 'Monthly payroll', value: `$${rows.reduce((s, r) => s + Number(r.salary || 0), 0).toFixed(2)}` },
    { label: 'Avg. performance', value: rows.length ? `${Math.round(rows.reduce((s, r) => s + Number(r.performance || 0), 0) / rows.length)}%` : '0%' },
  ],
};

export default function EmployeesPage() {
  return <ModulePage config={config} />;
}