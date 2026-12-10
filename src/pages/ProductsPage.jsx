import React from 'react';
import ModulePage from '../components/ModulePage.jsx';
import { CATEGORIES } from '../services/demoData.js';

const config = {
  title: 'Products',
  singular: 'product',
  subtitle: 'Catalog with SKU, barcode, pricing and profit margins.',
  collection: 'products',
  searchKeys: ['name', 'sku', 'barcode', 'category'],
  blank: { name: '', sku: '', barcode: '', category: CATEGORIES[0], purchasePrice: 0, sellPrice: 0, wholesalePrice: 0, stock: 0, reorderLevel: 10, image: '📦', warehouse: 'Main Warehouse' },
  fields: [
    { key: 'name', label: 'Product name', required: true, full: true },
    { key: 'sku', label: 'SKU', required: true },
    { key: 'barcode', label: 'Barcode' },
    { key: 'category', label: 'Category', type: 'select', options: CATEGORIES },
    { key: 'purchasePrice', label: 'Purchase price', type: 'number' },
    { key: 'sellPrice', label: 'Selling price', type: 'number' },
    { key: 'wholesalePrice', label: 'Wholesale price', type: 'number' },
    { key: 'stock', label: 'Stock', type: 'number' },
    { key: 'reorderLevel', label: 'Reorder level', type: 'number' },
    { key: 'warehouse', label: 'Warehouse' },
  ],
  columns: [
    { key: 'name', label: 'Product', render: (v, r) => `${r.image} ${v}` },
    { key: 'sku', label: 'SKU' },
    { key: 'category', label: 'Category' },
    { key: 'sellPrice', label: 'Price', render: (v) => `$${Number(v).toFixed(2)}` },
    { key: 'margin', label: 'Margin', render: (_, r) => {
      const m = r.sellPrice ? ((r.sellPrice - r.purchasePrice) / r.sellPrice) * 100 : 0;
      return `${m.toFixed(1)}%`;
    } },
    { key: 'stock', label: 'Stock' },
  ],
};

export default function ProductsPage() {
  return <ModulePage config={config} />;
}