// src/components/cart/CartDrawer.tsx
'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import type { ShippingRateOption } from '@/lib/gateways';

export function CartDrawer() {
  const { items, sessionId, isOpen, closeCart, updateQuantity, removeItem, totalItems, subtotal } =
    useCart();

  const [step, setStep] = useState<'cart' | 'shipping'>('cart');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [zip, setZip] = useState('');
  const [street, setStreet] = useState('');
  const [exteriorNumber, setExteriorNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [references, setReferences] = useState('');

  const [rates, setRates] = useState<ShippingRateOption[]>([]);
  const [selectedRateId, setSelectedRateId] = useState('');
  const [loadingRates, setLoadingRates] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedRate = rates.find((r) => r.rateId === selectedRateId) || null;
  const grandTotal = subtotal + (selectedRate?.totalPrice ?? 0);

  async function handleQuoteShipping() {    
    setError(null);
    if (!/^\d{5}$/.test(zip)) {
      setError('Ingresa un código postal válido de 5 dígitos.');
      return;
    }

    setLoadingRates(true);
    try {
        const res = await fetch('/api/shipping/quote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              zip,
              totalUnits: totalItems,
              province,
              city,
              neighborhood,
            }),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al cotizar');
      setRates(data.rates || []);
      if (data.rates?.[0]) setSelectedRateId(data.rates[0].rateId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cotizar el envío.');
    } finally {
      setLoadingRates(false);
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!selectedRate) {
      setError('Cotiza y selecciona una opción de envío antes de pagar.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress: {
            fullName,
            email,
            phone,
            zip,
            street,
            exteriorNumber,
            neighborhood,
            city,
            province,
            references,
            selectedRate,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo iniciar el pago.');

      if (data.initPoint) {
        window.location.href = data.initPoint;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado al procesar pago.');
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-lg font-bold text-indigo-950">
            {step === 'cart' ? `Tu Carrito (${totalItems})` : 'Envío y Pago'}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Aún no has agregado materiales didácticos a tu carrito.
            </p>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5"
                >
                  <div>
                    <p className="font-semibold text-sm text-indigo-950">{item.title}</p>
                    <p className="font-mono text-xs text-slate-500">
                      ${item.price.toFixed(2)} MXN c/u
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="h-7 w-7 rounded border border-slate-300 text-xs font-bold"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.maxStock}
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="h-7 w-7 rounded border border-slate-300 text-xs font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="ml-1 text-xs text-red-600 hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-3 text-sm">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-semibold text-salvia-700 hover:underline"
              >
                ← Volver al carrito
              </button>

              <input
                required
                placeholder="Nombre completo"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="email"
                  placeholder="Correo electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
                <input
                  required
                  type="tel"
                  placeholder="Teléfono / WhatsApp"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex gap-2">
                <input
                  required
                  maxLength={5}
                  placeholder="Código Postal (5 dígitos)"
                  value={zip}
                  onChange={(e) => setZip(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
                <button
                  type="button"
                  disabled={loadingRates}
                  onClick={handleQuoteShipping}
                  className="shrink-0 rounded-lg bg-salvia-700 px-3 py-2 text-xs font-semibold text-white hover:bg-salvia-800 disabled:opacity-50"
                >
                  {loadingRates ? 'Cotizando...' : 'Cotizar envío'}
                </button>
              </div>

              {rates.length > 0 && (
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-700">Selecciona paquetería:</p>
                  {rates.map((rate) => (
                    <label
                      key={rate.rateId}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="shippingRate"
                          checked={selectedRateId === rate.rateId}
                          onChange={() => setSelectedRateId(rate.rateId)}
                        />
                        <span>
                          <strong>{rate.carrier}</strong> · {rate.service} ({rate.days} días)
                        </span>
                      </span>
                      <span className="font-mono font-bold text-indigo-950">
                        ${rate.totalPrice.toFixed(2)}
                      </span>
                    </label>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  placeholder="Calle"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="col-span-2 rounded-lg border border-slate-300 px-3 py-2"
                />
                <input
                  required
                  placeholder="Núm. Ext"
                  value={exteriorNumber}
                  onChange={(e) => setExteriorNumber(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <input
                required
                placeholder="Colonia"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Ciudad / Municipio"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
                <input
                  required
                  placeholder="Estado"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <input
                placeholder="Referencias del domicilio (opcional)"
                value={references}
                onChange={(e) => setReferences(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </form>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-6 space-y-3">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Subtotal piezas</span>
              <span className="font-mono">${subtotal.toFixed(2)} MXN</span>
            </div>
            {selectedRate && (
              <div className="flex justify-between text-xs text-slate-600">
                <span>Envío ({selectedRate.carrier})</span>
                <span className="font-mono">${selectedRate.totalPrice.toFixed(2)} MXN</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-indigo-950">
              <span>Total</span>
              <span className="font-mono">${grandTotal.toFixed(2)} MXN</span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('shipping')}
                className="w-full rounded-xl bg-indigo-950 py-3 text-sm font-semibold text-white hover:bg-salvia-700 transition"
              >
                Continuar al envío
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting || !selectedRate}
                className="w-full rounded-xl bg-[#009EE3] py-3 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 transition"
              >
                {submitting ? 'Redirigiendo a MercadoPago...' : 'Pagar con MercadoPago'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}