// src/components/checkout/CheckoutResultView.tsx
'use client';

import { Suspense, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { SITE_CONFIG } from '@/config/site';

type CheckoutResultStatus = 'success' | 'pending' | 'failure';

const CONTENT_BY_STATUS: Record<
  CheckoutResultStatus,
  {
    badge: string;
    badgeClass: string;
    iconBgClass: string;
    icon: string;
    title: string;
    description: string;
    subnote: string;
  }
> = {
  success: {
    badge: 'Pago acreditado',
    badgeClass: 'bg-salvia-700/10 text-salvia-700',
    iconBgClass: 'bg-salvia-700/15 text-salvia-700',
    icon: '✓',
    title: '¡Gracias por tu pedido!',
    description:
      'Tu pago fue confirmado correctamente. Nuestro taller en Tarímbaro ya recibió tu orden para preparar tus materiales didácticos.',
    subnote:
      'En breve recibirás un correo electrónico con tu guía de rastreo de Skydropx en cuanto el paquete quede documentado.',
  },
  pending: {
    badge: 'Pago en proceso',
    badgeClass: 'bg-ambar-600/10 text-ambar-600',
    iconBgClass: 'bg-ambar-600/15 text-ambar-600',
    icon: '⏳',
    title: 'Tu pago está pendiente de confirmación',
    description:
      'Si elegiste pago en efectivo (OXXO) o transferencia bancaria, la acreditación puede tardar unos minutos u horas.',
    subnote:
      'Tus piezas quedaron apartadas temporalmente. En cuanto MercadoPago nos notifique el cobro, generaremos automáticamente tu guía de envío Skydropx.',
  },
  failure: {
    badge: 'Pago no completado',
    badgeClass: 'bg-red-100 text-red-700',
    iconBgClass: 'bg-red-100 text-red-700',
    icon: '!',
    title: 'No pudimos procesar tu pago',
    description:
      'El cargo fue rechazado o cancelado antes de finalizar. No se realizó ningún cobro a tu cuenta.',
    subnote:
      'Conservamos los artículos en tu carrito para que puedas intentar de nuevo con otra tarjeta o método de pago.',
  },
};

function CheckoutResultInner({ status }: { status: CheckoutResultStatus }) {
  const searchParams = useSearchParams();
  const { clearCart, openCart } = useCart();
  const hasClearedRef = useRef(false);

  const orderNumber = searchParams.get('order');
  const paymentId = searchParams.get('payment_id') || searchParams.get('collection_id');
  const config = CONTENT_BY_STATUS[status];

  useEffect(() => {
    if ((status === 'success' || status === 'pending') && !hasClearedRef.current) {
      hasClearedRef.current = true;
      clearCart();
    }
  }, [status, clearCart]);

  const whatsappMessage = orderNumber
    ? `Hola, tengo una consulta sobre mi pedido #${orderNumber} en Saber En Piezas.`
    : 'Hola, tuve un detalle al finalizar mi compra en Saber En Piezas.';

  const whatsappUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  return (
    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-xs text-center">
      <div
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${config.iconBgClass}`}
      >
        {config.icon}
      </div>

      <div className="mt-5">
        <span
          className={`inline-flex rounded-full px-3 py-1 font-mono text-xs font-semibold ${config.badgeClass}`}
        >
          {config.badge}
        </span>
      </div>

      <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-indigo-950">
        {config.title}
      </h1>

      {(orderNumber || paymentId) && (
        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-mono text-xs text-slate-700">
          {orderNumber && (
            <span>
              Orden: <strong className="text-indigo-950">#{orderNumber}</strong>
            </span>
          )}
          {paymentId && paymentId !== 'null' && (
            <span>
              Ref. MP: <strong className="text-indigo-950">{paymentId}</strong>
            </span>
          )}
        </div>
      )}

      <p className="mt-4 text-sm leading-relaxed text-slate-600">{config.description}</p>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">{config.subnote}</p>

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
        {status === 'failure' && (
          <button
            type="button"
            onClick={openCart}
            className="w-full sm:w-auto rounded-xl bg-indigo-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-salvia-700 cursor-pointer"
          >
            Reintentar pago
          </button>
        )}

        <Link
          href="/"
          className={`w-full sm:w-auto rounded-xl px-5 py-2.5 text-xs font-semibold transition ${
            status === 'failure'
              ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              : 'bg-indigo-950 text-white hover:bg-salvia-700'
          }`}
        >
          Volver al catálogo
        </Link>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-salvia-600 hover:text-salvia-700"
        >
          Soporte por WhatsApp
        </a>
      </div>
    </div>
  );
}

export function CheckoutResultView({ status }: { status: CheckoutResultStatus }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <Suspense
        fallback={
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Verificando estado de tu orden...
          </div>
        }
      >
        <CheckoutResultInner status={status} />
      </Suspense>
    </main>
  );
}