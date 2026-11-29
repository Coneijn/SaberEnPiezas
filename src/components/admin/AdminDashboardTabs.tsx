// src/components/admin/AdminDashboardTabs.tsx
'use client';

import { useState } from 'react';
import { InventoryManager, type AdminProductRow } from './InventoryManager';
import { OrdersManager, type AdminOrderRow } from './OrdersManager';

export function AdminDashboardTabs({
  products,
  orders,
}: {
  products: AdminProductRow[];
  orders: AdminOrderRow[];
}) {
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('orders');

  const actionableOrdersCount = orders.filter(
    (o) => o.status === 'paid' || o.status === 'preparing'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'orders'
              ? 'border-indigo-950 text-indigo-950'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Pedidos y Guías</span>
          {actionableOrdersCount > 0 && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-xs font-bold text-amber-800">
              {actionableOrdersCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'inventory'
              ? 'border-indigo-950 text-indigo-950'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Inventario y Catálogo</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
            {products.length}
          </span>
        </button>
      </div>

      {activeTab === 'orders' ? (
        <OrdersManager orders={orders} />
      ) : (
        <InventoryManager products={products} />
      )}
    </div>
  );
}