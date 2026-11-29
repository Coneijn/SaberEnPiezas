// src/components/admin/OrdersManager.tsx
'use client';

import { useState, useTransition } from 'react';
import type { OrderStatus } from '@prisma/client';
import {
  updateOrderStatusAction,
  generateOrderShipmentAction,
  registerManualShipmentAction,
} from '@/app/admin/actions';

export type AdminOrderItemRow = {
  id: string;
  sku: string;
  title: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type AdminShipmentRow = {
  id: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string | null;
  shippedAt: string;
  deliveredAt: string | null;
};

export type AdminOrderRow = {
  id: string;
  orderNumber: number;
  status: OrderStatus;
  subtotal: number;
  shippingCost: number;
  total: number;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: {
    phone?: string;
    zip?: string;
    street?: string;
    exteriorNumber?: string;
    neighborhood?: string;
    city?: string;
    province?: string;
    references?: string;
    selectedRate?: {
      carrier?: string;
      service?: string;
      days?: number;
    };
  };
  payment: {
    externalPaymentId: string | null;
    status: string;
    paymentMethod: string | null;
  } | null;
  items: AdminOrderItemRow[];
  shipments: AdminShipmentRow[];
};

const STATUS_META: Record<OrderStatus, { label: string; badgeClass: string }> = {
  pending: { label: 'Pendiente pago', badgeClass: 'bg-slate-100 text-slate-700' },
  paid: { label: 'Pagado', badgeClass: 'bg-emerald-100 text-emerald-800' },
  preparing: { label: 'En taller', badgeClass: 'bg-amber-100 text-amber-800' },
  shipped: { label: 'Enviado', badgeClass: 'bg-sky-100 text-sky-800' },
  delivered: { label: 'Entregado', badgeClass: 'bg-salvia-700/15 text-salvia-700' },
  cancelled: { label: 'Cancelado', badgeClass: 'bg-red-100 text-red-700' },
};

export function OrdersManager({ orders }: { orders: AdminOrderRow[] }) {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [manualFormOrderId, setManualFormOrderId] = useState<string | null>(null);
  const [manualCarrier, setManualCarrier] = useState('Entrega Local');
  const [manualTracking, setManualTracking] = useState('');
  const [manualUrl, setManualUrl] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.trim().toLowerCase();
    if (!q) return matchesStatus;

    const matchesQuery =
      `#${o.orderNumber}`.includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q) ||
      o.shipments.some((s) => s.trackingNumber.toLowerCase().includes(q));

    return matchesStatus && matchesQuery;
  });

  function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, nextStatus);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'No se pudo actualizar el estatus.' });
      } else {
        setFeedback({ type: 'ok', text: 'Estatus de la orden actualizado.' });
      }
    });
  }

  function handleGenerateSkydropx(order: AdminOrderRow) {
    setFeedback(null);
    startTransition(async () => {
      const res = await generateOrderShipmentAction(order.id);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'Error al generar guía Skydropx.' });
      } else {
        setFeedback({
          type: 'ok',
          text: `Guía de Skydropx generada para la orden #${order.orderNumber}.`,
        });
      }
    });
  }

  function handleSaveManualShipment(e: React.FormEvent, order: AdminOrderRow) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await registerManualShipmentAction(order.id, {
        carrier: manualCarrier,
        trackingNumber: manualTracking,
        trackingUrl: manualUrl,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'Error al registrar envío.' });
      } else {
        setFeedback({
          type: 'ok',
          text: `Envío registrado para la orden #${order.orderNumber}.`,
        });
        setManualFormOrderId(null);
        setManualTracking('');
        setManualUrl('');
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'Todas'],
              ['paid', 'Pagadas'],
              ['preparing', 'En taller'],
              ['shipped', 'Enviadas'],
              ['delivered', 'Entregadas'],
              ['pending', 'Pendientes'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === key
                  ? 'bg-indigo-950 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          type="search"
          placeholder="Buscar #orden, cliente o guía..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-950 focus:outline-none"
        />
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

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No hay órdenes que coincidan con el filtro seleccionado.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const isExpanded = expandedId === order.id;
            const meta = STATUS_META[order.status];
            const primaryShipment = order.shipments[0] || null;
            const addr = order.shippingAddress;

            return (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-indigo-950">
                          #{order.orderNumber}
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {order.customerName}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          ({order.customerEmail})
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold text-indigo-950">
                        ${order.total.toFixed(2)} MXN
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString('es-MX', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>

                    <select
                      aria-label={`Cambiar estatus de orden #${order.orderNumber}`}
                      disabled={isPending}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-indigo-950 focus:outline-none"
                    >
                      <option value="pending">Pendiente pago</option>
                      <option value="paid">Pagado</option>
                      <option value="preparing">En taller</option>
                      <option value="shipped">Enviado</option>
                      <option value="delivered">Entregado</option>
                      <option value="cancelled">Cancelado</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : order.id)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {isExpanded ? 'Ocultar' : 'Detalle y Guía'}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-5 grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
                    {/* Columna 1: Piezas */}
                    <div className="space-y-2">
                      <p className="font-mono font-semibold uppercase tracking-wider text-slate-500">
                        Materiales ({order.items.reduce((a, i) => a + i.quantity, 0)} uds.)
                      </p>
                      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                        {order.items.map((item) => (
                          <li key={item.id} className="flex justify-between px-3 py-2">
                            <div>
                              <p className="font-semibold text-slate-900">{item.title}</p>
                              <p className="font-mono text-[11px] text-slate-500">
                                {item.sku} · {item.quantity} x ${item.unitPrice.toFixed(2)}
                              </p>
                            </div>
                            <span className="font-mono font-semibold text-indigo-950">
                              ${item.totalPrice.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex justify-between pt-1 text-slate-600">
                        <span>Envío cotizado:</span>
                        <span className="font-mono font-semibold">
                          ${order.shippingCost.toFixed(2)} MXN
                        </span>
                      </div>
                    </div>

                    {/* Columna 2: Dirección de entrega */}
                    <div className="space-y-2">
                      <p className="font-mono font-semibold uppercase tracking-wider text-slate-500">
                        Destino de Envío
                      </p>
                      <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-1 text-slate-700">
                        <p className="font-semibold text-slate-900">{order.customerName}</p>
                        {addr.phone && <p className="font-mono">Tel: {addr.phone}</p>}
                        <p>
                          {addr.street} {addr.exteriorNumber}, Col. {addr.neighborhood}
                        </p>
                        <p>
                          CP <strong className="font-mono">{addr.zip}</strong> · {addr.city},{' '}
                          {addr.province}
                        </p>
                        {addr.references && (
                          <p className="text-slate-500 italic">Ref: {addr.references}</p>
                        )}
                        {addr.selectedRate?.carrier && (
                          <p className="pt-1.5 font-mono text-[11px] text-salvia-700 font-semibold">
                            Cotizado: {addr.selectedRate.carrier} · {addr.selectedRate.service}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Columna 3: Guía Skydropx y Pago */}
                    <div className="space-y-2">
                      <p className="font-mono font-semibold uppercase tracking-wider text-slate-500">
                        Guía de Envío y Pago
                      </p>
                      <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
                        {order.payment && (
                          <div className="border-b border-slate-100 pb-2 text-slate-600">
                            <p>
                              Pago MP:{' '}
                              <strong className="font-mono text-slate-900">
                                {order.payment.externalPaymentId || 'N/A'}
                              </strong>
                            </p>
                            <p>
                              Estado: <strong>{order.payment.status}</strong>{' '}
                              {order.payment.paymentMethod ? `(${order.payment.paymentMethod})` : ''}
                            </p>
                          </div>
                        )}

                        {primaryShipment ? (
                          <div className="space-y-2">
                            <p className="font-semibold text-salvia-700">
                              ✓ Guía generada ({primaryShipment.carrier})
                            </p>
                            <p className="font-mono text-slate-800">
                              Rastreo: <strong>{primaryShipment.trackingNumber}</strong>
                            </p>
                            {primaryShipment.trackingUrl && (
                              <a
                                href={primaryShipment.trackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex rounded-lg bg-indigo-950 px-3 py-2 text-xs font-semibold text-white hover:bg-salvia-700 transition"
                              >
                                Descargar etiqueta PDF
                              </a>
                            )}
                          </div>
                        ) : order.status === 'paid' || order.status === 'preparing' ? (
                          <div className="space-y-2.5">
                            <p className="text-amber-700 font-medium">
                              Sin guía asignada todavía.
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => handleGenerateSkydropx(order)}
                                className="rounded-lg bg-salvia-700 px-3 py-2 text-xs font-semibold text-white hover:bg-salvia-800 disabled:opacity-50 cursor-pointer"
                              >
                                {isPending ? 'Generando...' : 'Generar guía Skydropx'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setManualFormOrderId(
                                    manualFormOrderId === order.id ? null : order.id
                                  )
                                }
                                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                Guía manual / Local
                              </button>
                            </div>

                            {manualFormOrderId === order.id && (
                              <form
                                onSubmit={(e) => handleSaveManualShipment(e, order)}
                                className="mt-2 space-y-2 border-t border-slate-100 pt-2"
                              >
                                <input
                                  required
                                  placeholder="Paquetería (ej. Estafeta / Entrega Morelia)"
                                  value={manualCarrier}
                                  onChange={(e) => setManualCarrier(e.target.value)}
                                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                                />
                                <input
                                  required
                                  placeholder="Número de rastreo o folio"
                                  value={manualTracking}
                                  onChange={(e) => setManualTracking(e.target.value)}
                                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                                />
                                <input
                                  placeholder="URL de etiqueta / rastreo (opcional)"
                                  value={manualUrl}
                                  onChange={(e) => setManualUrl(e.target.value)}
                                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                                />
                                <button
                                  type="submit"
                                  disabled={isPending}
                                  className="w-full rounded bg-indigo-950 py-1.5 font-semibold text-white hover:bg-salvia-700"
                                >
                                  Guardar guía y marcar enviado
                                </button>
                              </form>
                            )}
                          </div>
                        ) : (
                          <p className="text-slate-500">
                            Disponible una vez acreditado el pago.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}