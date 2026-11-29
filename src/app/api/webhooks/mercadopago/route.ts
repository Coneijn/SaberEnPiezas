// src/app/api/webhooks/mercadopago/route.ts
import { NextResponse } from 'next/server';
import { updateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
import {
  mpPayment,
  createSkydropxShipment,
  type ShippingAddressPayload,
} from '@/lib/gateways';

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const body = await request.json().catch(() => ({}));

    const topic = url.searchParams.get('topic') || url.searchParams.get('type') || body.type;
    const paymentId =
      url.searchParams.get('data.id') ||
      url.searchParams.get('id') ||
      body?.data?.id;

    if (topic !== 'payment' || !paymentId) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const payment = await mpPayment.get({ id: String(paymentId) });
    const orderId = payment.external_reference;
    const status = payment.status || 'unknown';

    if (!orderId) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Idempotencia: evitar procesar dos veces el mismo pago
    const existingTx = await prisma.paymentTransaction.findUnique({
      where: { externalPaymentId: String(payment.id) },
    });
    if (existingTx && existingTx.status === status) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, reservations: true, shipments: true },
    });

    if (!order) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.upsert({
        where: { externalPaymentId: String(payment.id) },
        update: {
          status,
          paymentMethod: payment.payment_method_id || null,
          rawResponse: JSON.parse(JSON.stringify(payment)),
        },
        create: {
          orderId: order.id,
          gateway: 'mercadopago',
          externalPaymentId: String(payment.id),
          status,
          paymentMethod: payment.payment_method_id || null,
          rawResponse: JSON.parse(JSON.stringify(payment)),
        },
      });

      if (status === 'approved' && order.status !== 'paid') {
        await tx.order.update({
          where: { id: order.id },
          data: { status: 'paid' },
        });

        for (const res of order.reservations) {
          if (res.status === 'held') {
            await tx.stockReservation.update({
              where: { id: res.id },
              data: { status: 'converted', convertedAt: new Date() },
            });
            await tx.productInventory.update({
              where: { productId: res.productId },
              data: {
                stockOnHand: { decrement: res.quantity },
                stockReserved: { decrement: res.quantity },
              },
            });
          } else if (res.status === 'released') {
            // Pago aprobado después de expirar la reserva
            await tx.stockReservation.update({
              where: { id: res.id },
              data: { status: 'reconciled_late', convertedAt: new Date() },
            });
            await tx.productInventory.update({
              where: { productId: res.productId },
              data: { stockOnHand: { decrement: res.quantity } },
            });
          }
        }
      } else if ((status === 'rejected' || status === 'cancelled') && order.status === 'pending') {
        await tx.order.update({
          where: { id: order.id },
          data: { status: 'cancelled' },
        });

        for (const res of order.reservations) {
          if (res.status === 'held') {
            await tx.stockReservation.update({
              where: { id: res.id },
              data: { status: 'released', releaseReason: `mp_${status}`, releasedAt: new Date() },
            });
            await tx.productInventory.updateMany({
              where: { productId: res.productId, stockReserved: { gte: res.quantity } },
              data: { stockReserved: { decrement: res.quantity } },
            });
          }
        }
      }
    });

    // Generar guía en Skydropx automáticamente tras pago aprobado
    if (status === 'approved' && order.shipments.length === 0) {
      try {
        const address = order.shippingAddress as unknown as ShippingAddressPayload;
        const totalUnits = order.items.reduce((acc, item) => acc + item.quantity, 0);
        const shipment = await createSkydropxShipment(address, totalUnits);

        await prisma.orderShipment.create({
          data: {
            orderId: order.id,
            carrier: shipment.carrier,
            trackingNumber: shipment.trackingNumber,
            trackingUrl: shipment.trackingUrl,
          },
        });
      } catch (shipErr) {
        // El pago ya quedó conciliado; la guía puede reintentarse desde el panel admin
        console.error('Error generando guía Skydropx:', shipErr);
      }
    }

    updateTag('products');
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Error en webhook MercadoPago:', error);
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 });
  }
}