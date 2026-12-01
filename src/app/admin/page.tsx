// src/app/admin/page.tsx
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { verifyAdminSession } from '@/lib/auth';
import { logoutAdminAction } from './actions';
import { AdminDashboardTabs } from '@/components/admin/AdminDashboardTabs';
import type { AdminProductRow } from '@/components/admin/InventoryManager';
import type { AdminOrderRow } from '@/components/admin/OrdersManager';

async function AdminDashboardContent() {
  const session = await verifyAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const [rawProducts, rawOrders] = await Promise.all([
    prisma.product.findMany({
      include: { inventory: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.findMany({
      include: {
        customer: true,
        items: { include: { product: true } },
        shipments: { orderBy: { shippedAt: 'desc' } },
        transactions: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
  ]);

  const products: AdminProductRow[] = rawProducts.map((p) => ({
    id: p.id,
    sku: p.sku,
    title: p.title,
    description: p.description,
    imageUrl: p.imageUrl,
    materialSlug: p.materialSlug,
    basePrice: Number(p.basePrice),
    isActive: p.isActive,
    stockOnHand: p.inventory?.stockOnHand ?? 0,
    stockReserved: p.inventory?.stockReserved ?? 0,
    updatedAt: p.inventory?.updatedAt ? p.inventory.updatedAt.toISOString() : null,
  }));

  const orders: AdminOrderRow[] = rawOrders.map((o) => {
    const latestTx = o.transactions[0] || null;
    return {
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      subtotal: Number(o.subtotal),
      shippingCost: Number(o.shippingCost),
      total: Number(o.total),
      createdAt: o.createdAt.toISOString(),
      customerName: o.customer.fullName || 'Cliente sin nombre',
      customerEmail: o.customer.email || 'Sin correo',
      shippingAddress: (o.shippingAddress as AdminOrderRow['shippingAddress']) || {},
      payment: latestTx
        ? {
            externalPaymentId: latestTx.externalPaymentId,
            status: latestTx.status,
            paymentMethod: latestTx.paymentMethod,
          }
        : null,
      items: o.items.map((item) => ({
        id: item.id,
        sku: item.product.sku,
        title: item.product.title,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        totalPrice: Number(item.totalPrice),
      })),
      shipments: o.shipments.map((s) => ({
        id: s.id,
        carrier: s.carrier,
        trackingNumber: s.trackingNumber,
        trackingUrl: s.trackingUrl,
        shippedAt: s.shippedAt.toISOString(),
        deliveredAt: s.deliveredAt ? s.deliveredAt.toISOString() : null,
      })),
    };
  });

  const totalOnHand = products.reduce((acc, p) => acc + p.stockOnHand, 0);
  const totalReserved = products.reduce((acc, p) => acc + p.stockReserved, 0);
  const totalAvailable = totalOnHand - totalReserved;
  const ordersToFulfill = orders.filter(
    (o) => o.status === 'paid' || o.status === 'preparing'
  ).length;

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="font-display text-lg font-bold text-indigo-950">
              Panel de Operaciones — Saber En Piezas
            </h1>
            <p className="text-xs text-slate-500">Sesión activa: {session.email}</p>
          </div>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Pedidos por surtir</p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-600">{ordersToFulfill}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Disponibles en taller</p>
            <p className="mt-1 font-mono text-2xl font-bold text-salvia-700">{totalAvailable}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Apartados en checkout</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-700">{totalReserved}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Stock físico total</p>
            <p className="mt-1 font-mono text-2xl font-bold text-indigo-950">{totalOnHand}</p>
          </div>
        </section>

        <AdminDashboardTabs products={products} orders={orders} />
      </main>
    </>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-500">
            Cargando panel de operaciones...
          </div>
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}