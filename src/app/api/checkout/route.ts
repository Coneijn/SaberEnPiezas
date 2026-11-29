// src/app/api/checkout/route.ts
import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { mpPreference, type ShippingAddressPayload } from '@/lib/gateways';

type CartCheckoutItem = {
  productId: string;
  quantity: number;
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      sessionId,
      items,
      shippingAddress,
    }: {
      sessionId: string;
      items: CartCheckoutItem[];
      shippingAddress: ShippingAddressPayload;
    } = body;

    if (!sessionId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'El carrito está vacío.' }, { status: 400 });
    }

    if (!shippingAddress?.email || !shippingAddress?.selectedRate?.rateId) {
      return NextResponse.json(
        { error: 'Completa tus datos de envío y selecciona una paquetería.' },
        { status: 400 }
      );
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000); // 30 min de apartado

    const orderResult = await prisma.$transaction(async (tx) => {
      // 1. Limpiar reservas expiradas para liberar inventario bloqueado
      const expired = await tx.stockReservation.findMany({
        where: { status: 'held', expiresAt: { lt: now } },
      });

      for (const res of expired) {
        await tx.stockReservation.update({
          where: { id: res.id },
          data: { status: 'released', releaseReason: 'expired', releasedAt: now },
        });
        await tx.productInventory.updateMany({
          where: { productId: res.productId, stockReserved: { gte: res.quantity } },
          data: { stockReserved: { decrement: res.quantity } },
        });
      }

      // 2. Validar productos y stock disponible
      const productIds = items.map((i) => i.productId);
      const dbProducts = await tx.product.findMany({
        where: { id: { in: productIds }, isActive: true },
        include: { inventory: true },
      });

      if (dbProducts.length !== items.length) {
        throw new Error('Uno o más productos ya no están disponibles.');
      }

      let subtotal = 0;
      const lineItems = items.map((item) => {
        const product = dbProducts.find((p) => p.id === item.productId)!;
        const onHand = product.inventory?.stockOnHand ?? 0;
        const reserved = product.inventory?.stockReserved ?? 0;
        const available = onHand - reserved;

        if (item.quantity <= 0 || available < item.quantity) {
          throw new Error(`Stock insuficiente para "${product.title}" (disponibles: ${available}).`);
        }

        const unitPrice = Number(product.basePrice);
        const totalPrice = unitPrice * item.quantity;
        subtotal += totalPrice;

        return { product, quantity: item.quantity, unitPrice, totalPrice };
      });

      // 3. Upsert de Cliente e Identidades
      const normalizedEmail = shippingAddress.email.trim().toLowerCase();
      const customer = await tx.customer.upsert({
        where: { email: normalizedEmail },
        update: { fullName: shippingAddress.fullName },
        create: {
          email: normalizedEmail,
          fullName: shippingAddress.fullName,
          identities: {
            create: [
              { identityType: 'email', identityValue: normalizedEmail, isPrimary: true },
              ...(shippingAddress.phone
                ? [{ identityType: 'whatsapp' as const, identityValue: shippingAddress.phone.trim() }]
                : []),
            ],
          },
        },
      });

      const shippingCost = Number(shippingAddress.selectedRate.totalPrice);
      const total = subtotal + shippingCost;

      // 4. Crear Orden y sus OrderItems
      const order = await tx.order.create({
        data: {
          customerId: customer.id,
          status: 'pending',
          subtotal,
          shippingCost,
          total,
          shippingAddress: shippingAddress as unknown as Prisma.InputJsonValue,
          items: {
            create: lineItems.map((li) => ({
              productId: li.product.id,
              quantity: li.quantity,
              unitPrice: li.unitPrice,
              totalPrice: li.totalPrice,
            })),
          },
        },
        include: { items: true },
      });

      // 5. Reservar stock y crear StockReservations
      for (const li of lineItems) {
        const createdItem = order.items.find((oi) => oi.productId === li.product.id)!;

        await tx.productInventory.update({
          where: { productId: li.product.id },
          data: { stockReserved: { increment: li.quantity } },
        });

        await tx.stockReservation.create({
          data: {
            sessionId,
            customerId: customer.id,
            orderId: order.id,
            orderItemId: createdItem.id,
            productId: li.product.id,
            quantity: li.quantity,
            externalReference: order.id,
            status: 'held',
            expiresAt,
          },
        });
      }

      return { order, lineItems, shippingCost };
    });

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

    // 6. Crear preferencia en MercadoPago
    const preference = await mpPreference.create({
      body: {
        items: [
          ...orderResult.lineItems.map((li) => ({
            id: li.product.sku,
            title: li.product.title,
            quantity: li.quantity,
            unit_price: li.unitPrice,
            currency_id: 'MXN',
          })),
          {
            id: 'SHIPPING-SKYDROPX',
            title: `Envío ${shippingAddress.selectedRate.carrier} (${shippingAddress.selectedRate.service})`,
            quantity: 1,
            unit_price: orderResult.shippingCost,
            currency_id: 'MXN',
          },
        ],
        payer: {
          name: shippingAddress.fullName,
          email: shippingAddress.email,
        },
        external_reference: orderResult.order.id,
        back_urls: {
          success: `${baseUrl}/checkout/success?order=${orderResult.order.orderNumber}`,
          pending: `${baseUrl}/checkout/pending?order=${orderResult.order.orderNumber}`,
          failure: `${baseUrl}/checkout/failure?order=${orderResult.order.orderNumber}`,
        },
        auto_return: 'approved',
        notification_url: `${baseUrl}/api/webhooks/mercadopago`,
      },
    });

    if (preference.id) {
      await prisma.stockReservation.updateMany({
        where: { orderId: orderResult.order.id },
        data: { preferenceId: preference.id },
      });
    }

    return NextResponse.json({
      orderId: orderResult.order.id,
      orderNumber: orderResult.order.orderNumber,
      initPoint: preference.init_point,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error al procesar el checkout.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}