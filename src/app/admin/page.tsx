// src/app/admin/page.tsx
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { verifyAdminSession } from '@/lib/auth';
import { logoutAdminAction } from './actions';
import { InventoryManager, type AdminProductRow } from '@/components/admin/InventoryManager';

async function AdminDashboardContent() {
  const session = await verifyAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const rawProducts = await prisma.product.findMany({
    include: { inventory: true },
    orderBy: { createdAt: 'desc' },
  });

  const products: AdminProductRow[] = rawProducts.map((p) => ({
    id: p.id,
    sku: p.sku,
    title: p.title,
    description: p.description,
    basePrice: Number(p.basePrice),
    isActive: p.isActive,
    stockOnHand: p.inventory?.stockOnHand ?? 0,
    stockReserved: p.inventory?.stockReserved ?? 0,
    updatedAt: p.inventory?.updatedAt ? p.inventory.updatedAt.toISOString() : null,
  }));

  const totalOnHand = products.reduce((acc, p) => acc + p.stockOnHand, 0);
  const totalReserved = products.reduce((acc, p) => acc + p.stockReserved, 0);
  const totalAvailable = totalOnHand - totalReserved;

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Panel de Inventario — SaberEnPiezas</h1>
            <p className="text-xs text-slate-500">Sesión activa: {session.email}</p>
          </div>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Productos en catálogo</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{products.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Stock físico total</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{totalOnHand}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Unidades reservadas</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{totalReserved}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Disponibles para venta</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{totalAvailable}</p>
          </div>
        </section>

        <InventoryManager products={products} />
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
            Cargando panel de inventario...
          </div>
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}