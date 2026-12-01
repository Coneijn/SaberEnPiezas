// src/components/admin/InventoryManager.tsx
'use client';

import { useState, useTransition } from 'react';
import { Pencil } from 'lucide-react';
import {
  createProductAction,
  updateProductAction,
  uploadProductImageAction,
  removeProductImageAction,
} from '@/app/admin/actions';
import { MATERIAL_PAGE_OPTIONS } from '@/lib/materiales';

export type AdminProductRow = {
  id: string;
  sku: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  materialSlug: string | null;
  basePrice: number;
  isActive: boolean;
  stockOnHand: number;
  stockReserved: number;
  updatedAt: string | null;
};

const COMPRESSED_MAX_BYTES = 800 * 1024; // 800 KB: por debajo del límite de 1 MB de las server actions.
const COMPRESSED_MAX_DIMENSION = 1600; // Lado más largo, en píxeles.

/**
 * Comprime una imagen en el navegador antes de subirla: la redimensiona
 * a 1600 px como máximo y la convierte a WebP. Si ya pesa poco, la
 * devuelve tal cual. Si la compresión falla, devuelve el archivo original.
 */
async function compressImageFile(file: File): Promise<File> {
  if (file.size <= 500 * 1024) return file;
  if (typeof window === 'undefined' || !window.HTMLCanvasElement) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(
      1,
      COMPRESSED_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const toBlob = (quality: number) =>
      new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', quality)
      );

    let blob = await toBlob(0.82);
    for (const quality of [0.7, 0.55]) {
      if (!blob || blob.size <= COMPRESSED_MAX_BYTES) break;
      blob = await toBlob(quality);
    }
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'imagen';
    return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
  } catch {
    return file;
  }
}

export function InventoryManager({ products }: { products: AdminProductRow[] }) {
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Producto que se está editando en el modal (null = modal cerrado).
  const [editing, setEditing] = useState<AdminProductRow | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState(0);
  const [editActive, setEditActive] = useState(true);
  const [editMaterialSlug, setEditMaterialSlug] = useState('');

  const filtered = products.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  function openEditModal(product: AdminProductRow) {
    setEditing(product);
    setEditTitle(product.title);
    setEditDescription(product.description ?? '');
    setEditPrice(product.basePrice.toFixed(2));
    setEditStock(product.stockOnHand);
    setEditActive(product.isActive);
    setEditMaterialSlug(product.materialSlug ?? '');
    setFeedback(null);
  }

  function closeEditModal() {
    setEditing(null);
  }

  function handleSaveEdit() {
    if (!editing) return;
    const product = editing;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateProductAction(product.id, {
        title: editTitle,
        description: editDescription,
        basePrice: Number(editPrice),
        stockOnHand: editStock,
        isActive: editActive,
        materialSlug: editMaterialSlug || null,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'Error al actualizar producto.' });
      } else {
        setFeedback({ type: 'ok', text: `Producto ${product.sku} actualizado.` });
        setEditing(null);
      }
    });
  }

  function handleUploadImage(product: AdminProductRow, file: File | undefined) {
    if (!file) return;
    setFeedback(null);
    startTransition(async () => {
      const compressed = await compressImageFile(file);
      const formData = new FormData();
      formData.append('image', compressed);
      const res = await uploadProductImageAction(product.id, formData);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'No se pudo subir la imagen.' });
      } else {
        const before = (file.size / 1024 / 1024).toFixed(1);
        const after = (compressed.size / 1024 / 1024).toFixed(1);
        setFeedback({
          type: 'ok',
          text:
            compressed.size < file.size
              ? `Imagen actualizada para ${product.sku} (${before} MB → ${after} MB).`
              : `Imagen actualizada para ${product.sku}.`,
        });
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
            <input
              name="initialStock"
              type="number"
              min="0"
              defaultValue={0}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-xs font-medium text-slate-600 mb-1">Descripción</label>
            <textarea
              name="description"
              rows={2}
              placeholder="Descripción del producto..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Crear
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Descripción</th>
              <th className="px-4 py-3">Imagen</th>
              <th className="px-4 py-3">Precio Base</th>
              <th className="px-4 py-3">Stock Físico</th>
              <th className="px-4 py-3">Reservado</th>
              <th className="px-4 py-3">Disponible</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">
                <span className="sr-only">Editar</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((product) => {
              const available = product.stockOnHand - product.stockReserved;
              return (
                <tr key={product.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                    {product.sku}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{product.title}</td>
                  <td
                    className="max-w-xs px-4 py-3 text-slate-600"
                    title={product.description ?? ''}
                  >
                    <span className="line-clamp-2 block">
                      {product.description ?? 'Sin descripción'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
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
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-900">
                    ${product.basePrice.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {product.stockOnHand}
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
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        product.isActive
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {product.isActive ? 'Activo' : 'Oculto'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      aria-label={`Editar ${product.title}`}
                      title="Editar producto"
                      className="rounded-lg border border-slate-300 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={closeEditModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Editar ${editing.title}`}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-indigo-950">
                  Editar producto
                </h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500">{editing.sku}</p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Cerrar"
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-slate-600 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Título</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Descripción
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  placeholder="Descripción del producto..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Página temática
                </label>
                <select
                  value={editMaterialSlug}
                  onChange={(e) => setEditMaterialSlug(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="">Ninguna (sin botón “Ver más”)</option>
                  {MATERIAL_PAGE_OPTIONS.map((page) => (
                    <option key={page.slug} value={page.slug}>
                      {page.label} — /materiales/{page.slug}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-500">
                  Al elegir una página, la tarjeta del producto muestra el botón
                  “Ver más” hacia su página temática. No depende del slug del
                  producto.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Precio Base ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Stock Físico
                  </label>
                  <input
                    type="number"
                    min={editing.stockReserved}
                    value={editStock}
                    onChange={(e) => setEditStock(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Reservado: {editing.stockReserved} · Disponible:{' '}
                    {Math.max(0, editStock - editing.stockReserved)}
                  </p>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-600 mb-1">Imagen</span>
                <div className="flex items-center gap-3">
                  {editing.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={editing.imageUrl}
                      alt={editing.title}
                      className="h-16 w-24 rounded-md border border-slate-200 object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-24 items-center justify-center rounded-md border border-dashed border-slate-300 text-[10px] text-slate-400">
                      Sin imagen
                    </span>
                  )}
                  <div className="flex flex-col gap-1.5">
                    <label className="cursor-pointer rounded bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700">
                      Subir imagen
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          handleUploadImage(editing, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {editing.imageUrl && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleRemoveImage(editing)}
                        className="rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                      >
                        Quitar imagen
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={editActive}
                  onChange={(e) => setEditActive(e.target.checked)}
                  className="h-4 w-4"
                />
                Producto activo (visible en el catálogo)
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveEdit}
                className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-semibold text-white hover:bg-salvia-700 disabled:opacity-50"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
