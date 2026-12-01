// src/components/admin/InventoryManager.tsx
'use client';

import { useState, useTransition } from 'react';
import {
  updateStockAction,
  updateProductMetaAction,
  createProductAction,
  uploadProductImageAction,
  removeProductImageAction,
} from '@/app/admin/actions';

export type AdminProductRow = {
  id: string;
  sku: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  basePrice: number;
  isActive: boolean;
  stockOnHand: number;
  stockReserved: number;
  updatedAt: string | null;
};

export function InventoryManager({ products }: { products: AdminProductRow[] }) {
  const [search, setSearch] = useState('');
  const [stocks, setStocks] = useState<Record<string, number>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.stockOnHand]))
  );
  const [prices, setPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.basePrice.toFixed(2)]))
  );
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const filtered = products.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  function handleSaveStock(product: AdminProductRow) {
    const targetStock = stocks[product.id] ?? product.stockOnHand;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateStockAction(product.id, targetStock);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'Error al actualizar stock.' });
      } else {
        setFeedback({ type: 'ok', text: `Stock actualizado para ${product.sku}.` });
      }
    });
  }

  function handleSaveMeta(product: AdminProductRow, nextActive: boolean) {
    const parsedPrice = Number(prices[product.id]);
    setFeedback(null);
    startTransition(async () => {
      const res = await updateProductMetaAction(product.id, {
        basePrice: parsedPrice,
        isActive: nextActive,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'Error al actualizar producto.' });
      } else {
        setFeedback({ type: 'ok', text: `Producto ${product.sku} actualizado.` });
      }
    });
  }

  function handleUploadImage(product: AdminProductRow, file: File | undefined) {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setFeedback(null);
    startTransition(async () => {
      const res = await uploadProductImageAction(product.id, formData);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'No se pudo subir la imagen.' });
      } else {
        setFeedback({ type: 'ok', text: `Imagen actualizada para ${product.sku}.` });
      }
    });
  }

  function handleRemoveImage(product: AdminProductRow) {
    setFeedback(null);
    startTransition(async () => {
      const res = await removeProductImageAction(product.id);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'No se pudo quitar la imagen.' });
      } else {
        setFeedback({ type: 'ok', text: `Imagen eliminada para ${product.sku}.` });
      }
    });
  }

  function handleCreateProduct(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await createProductAction(formData);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'No se pudo crear el producto.' });
      } else {
        setFeedback({ type: 'ok', text: 'Producto creado correctamente.' });
        setShowNewForm(false);
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <input
          type="search"
          placeholder="Buscar por SKU o nombre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />

<button
  type="button"
  onClick={() => setShowNewForm((prev) => !prev)}
  className="rounded-lg bg-indigo-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-salvia-700"
>
  {showNewForm ? 'Cancelar' : '+ Nuevo Producto'}
</button>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {showNewForm && (
        <form
          action={handleCreateProduct}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">SKU</label>
            <input
              name="sku"
              required
              placeholder="SOMA-01"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Título</label>
            <input
              name="title"
              required
              placeholder="Cubo Soma Madera"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Precio Base ($)</label>
            <input
              name="basePrice"
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="499.00"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Stock Inicial</label>
            <div className="flex gap-2">
              <input
                name="initialStock"
                type="number"
                min="0"
                defaultValue={0}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Crear
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Imagen</th>
              <th className="px-4 py-3">Precio Base</th>
              <th className="px-4 py-3">Stock Físico</th>
              <th className="px-4 py-3">Reservado</th>
              <th className="px-4 py-3">Disponible</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((product) => {
              const currentDraftStock = stocks[product.id] ?? product.stockOnHand;
              const available = currentDraftStock - product.stockReserved;
              const stockChanged = currentDraftStock !== product.stockOnHand;
              const priceChanged = Number(prices[product.id]) !== product.basePrice;

              return (
                <tr key={product.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                    {product.sku}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{product.title}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {product.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="h-12 w-16 rounded-md border border-slate-200 object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-16 items-center justify-center rounded-md border border-dashed border-slate-300 text-[10px] text-slate-400">
                          Sin imagen
                        </span>
                      )}
                      <div className="flex flex-col gap-1">
                        <label className="cursor-pointer rounded bg-slate-900 px-2 py-1 text-[11px] font-medium text-white hover:bg-slate-700">
                          Subir
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              handleUploadImage(product, e.target.files?.[0]);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {product.imageUrl && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleRemoveImage(product)}
                            className="rounded border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={prices[product.id] ?? ''}
                        onChange={(e) =>
                          setPrices((prev) => ({ ...prev, [product.id]: e.target.value }))
                        }
                        className="w-24 rounded border border-slate-300 px-2 py-1 text-slate-900"
                      />
                      {priceChanged && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleSaveMeta(product, product.isActive)}
                          className="rounded bg-slate-900 px-2 py-1 text-xs font-medium text-white hover:bg-slate-700"
                        >
                          OK
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setStocks((prev) => ({
                            ...prev,
                            [product.id]: Math.max(product.stockReserved, currentDraftStock - 1),
                          }))
                        }
                        className="h-7 w-7 rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={product.stockReserved}
                        value={currentDraftStock}
                        onChange={(e) =>
                          setStocks((prev) => ({
                            ...prev,
                            [product.id]: Math.max(0, Number(e.target.value)),
                          }))
                        }
                        className="w-20 rounded border border-slate-300 px-2 py-1 text-center font-semibold text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setStocks((prev) => ({
                            ...prev,
                            [product.id]: currentDraftStock + 1,
                          }))
                        }
                        className="h-7 w-7 rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
                      >
                        +
                      </button>
                      {stockChanged && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleSaveStock(product)}
                          className="ml-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Guardar
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-amber-700 font-medium">
                    {product.stockReserved}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
  {available > 0 ? (
    <span className="inline-flex rounded-full bg-salvia-700/10 px-2.5 py-0.5 font-semibold text-salvia-700">
      {available} en taller
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-ambar-600/10 px-2.5 py-0.5 font-semibold text-ambar-600">
      Corte bajo pedido
    </span>
  )}
</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSaveMeta(product, !product.isActive)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        product.isActive
                          ? 'bg-slate-900 text-white hover:bg-slate-700'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      {product.isActive ? 'Activo' : 'Oculto'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}