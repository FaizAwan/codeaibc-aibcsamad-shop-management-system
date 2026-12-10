// Realistic demo data seeded into localStorage on first run.
import { readCollection, writeCollection } from './storage.js';

export const CATEGORIES = ['Beverages', 'Groceries', 'Snacks', 'Household', 'Personal Care', 'Electronics'];

const today = new Date();
const daysAgo = (n) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

export function buildSeed() {
  const products = [
    { id: 1, sku: 'BEV-001', name: 'Sparkling Water 500ml', category: 'Beverages', barcode: '6001000000011', purchasePrice: 0.6, sellPrice: 1.2, wholesalePrice: 0.9, stock: 140, reorderLevel: 30, expiry: '2026-12-01', warehouse: 'Main Warehouse', image: '💧' },
    { id: 2, sku: 'BEV-002', name: 'Cold Brew Coffee 250ml', category: 'Beverages', barcode: '6001000000028', purchasePrice: 1.4, sellPrice: 2.8, wholesalePrice: 2.1, stock: 18, reorderLevel: 25, expiry: '2026-08-15', warehouse: 'Main Warehouse', image: '☕' },
    { id: 3, sku: 'GRC-001', name: 'Basmati Rice 5kg', category: 'Groceries', barcode: '6001000000035', purchasePrice: 6.5, sellPrice: 9.9, wholesalePrice: 8.2, stock: 62, reorderLevel: 15, expiry: '2027-03-10', warehouse: 'Main Warehouse', image: '🍚' },
    { id: 4, sku: 'GRC-002', name: 'Extra Virgin Olive Oil 1L', category: 'Groceries', barcode: '6001000000042', purchasePrice: 7.2, sellPrice: 11.5, wholesalePrice: 9.4, stock: 0, reorderLevel: 12, expiry: '2027-01-20', warehouse: 'Branch Warehouse', image: '🫒' },
    { id: 5, sku: 'SNK-001', name: 'Salted Crackers 200g', category: 'Snacks', barcode: '6001000000059', purchasePrice: 0.9, sellPrice: 1.9, wholesalePrice: 1.4, stock: 95, reorderLevel: 40, expiry: '2026-06-30', warehouse: 'Main Warehouse', image: '🥨' },
    { id: 6, sku: 'HHD-001', name: 'Dish Soap 750ml', category: 'Household', barcode: '6001000000066', purchasePrice: 1.8, sellPrice: 3.4, wholesalePrice: 2.6, stock: 44, reorderLevel: 20, expiry: '', warehouse: 'Branch Warehouse', image: '🧴' },
    { id: 7, sku: 'PCR-001', name: 'Herbal Shampoo 400ml', category: 'Personal Care', barcode: '6001000000073', purchasePrice: 2.7, sellPrice: 4.9, wholesalePrice: 3.9, stock: 9, reorderLevel: 15, expiry: '2027-05-05', warehouse: 'Main Warehouse', image: '🧼' },
    { id: 8, sku: 'ELC-001', name: 'USB-C Cable 1m', category: 'Electronics', barcode: '6001000000080', purchasePrice: 2.2, sellPrice: 5.5, wholesalePrice: 4.2, stock: 30, reorderLevel: 10, expiry: '', warehouse: 'Main Warehouse', image: '🔌' },
  ];

  const customers = [
    { id: 1, name: 'Amelia Hart', phone: '+1 555 0101', email: 'amelia@example.com', creditLimit: 300, balance: 45.5, points: 320, tier: 'Gold' },
    { id: 2, name: 'Noah Brooks', phone: '+1 555 0102', email: 'noah@example.com', creditLimit: 150, balance: 0, points: 90, tier: 'Silver' },
    { id: 3, name: 'Priya Shah', phone: '+1 555 0103', email: 'priya@example.com', creditLimit: 500, balance: 120, points: 760, tier: 'Platinum' },
    { id: 4, name: 'Lucas Moreau', phone: '+1 555 0104', email: 'lucas@example.com', creditLimit: 100, balance: 0, points: 15, tier: 'Member' },
  ];

  const suppliers = [
    { id: 1, name: 'FreshCo Distributors', contact: 'Maya Lee', phone: '+1 555 0201', email: 'sales@freshco.example', balance: 880 },
    { id: 2, name: 'Global Beverage Co.', contact: 'Tom Hayes', phone: '+1 555 0202', email: 'orders@globalbev.example', balance: 0 },
    { id: 3, name: 'TechParts Ltd.', contact: 'Ravi Kumar', phone: '+1 555 0203', email: 'hello@techparts.example', balance: 240 },
  ];

  const employees = [
    { id: 1, name: 'Sara Ahmed', role: 'Manager', phone: '+1 555 0301', salary: 3200, shift: 'Morning', attendance: 22, performance: 92, status: 'Active' },
    { id: 2, name: 'Daniel Ortiz', role: 'Cashier', phone: '+1 555 0302', salary: 1800, shift: 'Evening', attendance: 20, performance: 85, status: 'Active' },
    { id: 3, name: 'Hana Kim', role: 'Inventory Manager', phone: '+1 555 0303', salary: 2400, shift: 'Morning', attendance: 21, performance: 88, status: 'Active' },
    { id: 4, name: 'Omar Haddad', role: 'Accountant', phone: '+1 555 0304', salary: 2700, shift: 'Day', attendance: 19, performance: 81, status: 'On leave' },
  ];

  const expenses = [
    { id: 1, date: daysAgo(2), category: 'Rent', description: 'Shop rent – monthly', amount: 2400 },
    { id: 2, date: daysAgo(4), category: 'Electricity', description: 'Power bill', amount: 320 },
    { id: 3, date: daysAgo(6), category: 'Water', description: 'Water bill', amount: 85 },
    { id: 4, date: daysAgo(9), category: 'Transportation', description: 'Delivery van fuel', amount: 140 },
    { id: 5, date: daysAgo(15), category: 'Salaries', description: 'Staff salaries', amount: 10100 },
  ];

  const sales = [];
  const payments = ['Cash', 'Card', 'Bank Transfer', 'Digital Wallet'];
  for (let i = 1; i <= 26; i++) {
    const p1 = products[(i * 3) % products.length];
    const p2 = products[(i * 5 + 1) % products.length];
    const items = [
      { productId: p1.id, name: p1.name, qty: 1 + (i % 3), price: p1.sellPrice },
      { productId: p2.id, name: p2.name, qty: 1 + (i % 2), price: p2.sellPrice },
    ];
    const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
    const discount = i % 6 === 0 ? subtotal * 0.1 : 0;
    const tax = (subtotal - discount) * 0.08;
    const total = subtotal - discount + tax;
    const cost = items.reduce((s, it) => {
      const prod = products.find((p) => p.id === it.productId);
      return s + it.qty * prod.purchasePrice;
    }, 0);
    sales.push({
      id: i,
      invoice: `INV-${String(1000 + i)}`,
      date: daysAgo(i % 27),
      customerId: i % 3 === 0 ? customers[i % customers.length].id : null,
      items,
      subtotal: round(subtotal),
      discount: round(discount),
      tax: round(tax),
      total: round(total),
      cost: round(cost),
      payment: payments[i % payments.length],
      status: i % 11 === 0 ? 'Refunded' : 'Completed',
    });
  }

  const purchases = [
    { id: 1, po: 'PO-2001', date: daysAgo(10), supplierId: 1, items: [{ productId: 3, name: 'Basmati Rice 5kg', qty: 40, cost: 6.5 }], total: 260, paid: 260, status: 'Received' },
    { id: 2, po: 'PO-2002', date: daysAgo(5), supplierId: 2, items: [{ productId: 1, name: 'Sparkling Water 500ml', qty: 120, cost: 0.6 }], total: 72, paid: 40, status: 'Received' },
    { id: 3, po: 'PO-2003', date: daysAgo(1), supplierId: 3, items: [{ productId: 8, name: 'USB-C Cable 1m', qty: 50, cost: 2.2 }], total: 110, paid: 0, status: 'Pending' },
  ];

  const warehouses = [
    { id: 1, name: 'Main Warehouse', location: 'Downtown Store', capacity: 2000 },
    { id: 2, name: 'Branch Warehouse', location: 'Westside Branch', capacity: 800 },
  ];

  const branches = [
    { id: 1, name: 'ShopNexa Downtown', address: '12 Market Street', manager: 'Sara Ahmed' },
    { id: 2, name: 'ShopNexa Westside', address: '88 Ocean Avenue', manager: 'Daniel Ortiz' },
  ];

  const users = [
    { id: 1, name: 'Admin User', email: 'admin@shopnexa.com', password: 'admin123', role: 'Super Admin', active: true },
    { id: 2, name: 'Sara Ahmed', email: 'manager@shopnexa.com', password: 'manager123', role: 'Manager', active: true },
    { id: 3, name: 'Daniel Ortiz', email: 'cashier@shopnexa.com', password: 'cashier123', role: 'Cashier', active: true },
    { id: 4, name: 'Omar Haddad', email: 'accountant@shopnexa.com', password: 'accounts123', role: 'Accountant', active: true },
  ];

  const notifications = [
    { id: 1, type: 'warning', title: 'Low stock', message: 'Cold Brew Coffee 250ml is below reorder level.', date: daysAgo(0), read: false },
    { id: 2, type: 'danger', title: 'Out of stock', message: 'Extra Virgin Olive Oil 1L is out of stock.', date: daysAgo(0), read: false },
    { id: 3, type: 'info', title: 'Expiry alert', message: 'Salted Crackers 200g expires within 90 days.', date: daysAgo(1), read: false },
    { id: 4, type: 'info', title: 'Supplier payment', message: 'FreshCo Distributors has an outstanding balance.', date: daysAgo(2), read: true },
  ];

  const stockMovements = [
    { id: 1, date: daysAgo(3), productId: 1, type: 'Purchase', qty: 120, note: 'PO-2002 received' },
    { id: 2, date: daysAgo(2), productId: 2, type: 'Sale', qty: -6, note: 'POS sales' },
    { id: 3, date: daysAgo(1), productId: 4, type: 'Adjustment', qty: -2, note: 'Damaged bottles' },
  ];

  const settings = {
    shopName: 'ShopNexa Downtown',
    logo: '🛒',
    address: '12 Market Street',
    phone: '+1 555 0100',
    email: 'hello@shopnexa.com',
    currency: 'USD',
    taxRate: 8,
    lowStockThreshold: 15,
    invoicePrefix: 'INV-',
    receiptFooter: 'Thank you for shopping with ShopNexa!',
    theme: 'light',
    backupEnabled: true,
  };

  return {
    products,
    customers,
    suppliers,
    employees,
    expenses,
    sales,
    purchases,
    warehouses,
    branches,
    users,
    notifications,
    stockMovements,
    settings,
    cashRegister: { open: false, openingCash: 0, openedAt: null, closedAt: null, closingCash: 0 },
    auditLog: [],
    returns: [],
    attendance: [],
    payments: [],
  };
}

export function round(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

// Seeds localStorage once. Returns the stored data object.
export function ensureSeed() {
  const seeded = readCollection('seeded', false);
  if (!seeded) {
    const seed = buildSeed();
    Object.entries(seed).forEach(([key, value]) => writeCollection(key, value));
    writeCollection('seeded', true);
  }
  return {
    products: readCollection('products', []),
    customers: readCollection('customers', []),
    suppliers: readCollection('suppliers', []),
    employees: readCollection('employees', []),
    expenses: readCollection('expenses', []),
    sales: readCollection('sales', []),
    purchases: readCollection('purchases', []),
    warehouses: readCollection('warehouses', []),
    branches: readCollection('branches', []),
    users: readCollection('users', []),
    notifications: readCollection('notifications', []),
    stockMovements: readCollection('stockMovements', []),
    settings: readCollection('settings', {}),
    cashRegister: readCollection('cashRegister', {}),
    auditLog: readCollection('auditLog', []),
    returns: readCollection('returns', []),
    attendance: readCollection('attendance', []),
    payments: readCollection('payments', []),
  };
}