// src/app/admin/actions.ts
'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { prisma } from '@/lib/prisma';
import { isValidMaterialSlug } from '@/lib/materiales';
import { verifyAdminSession, destroyAdminSession } from '@/lib/auth';
import { OrderStatus } from '@prisma/client';
import { createSkydropxShipment, type ShippingAddressPayload } from '@/lib/gateways';

function refreshCatalogCache() {
    updateTag('products'); 
    revalidatePath('/admin');
  }

async function requireAdmin() {
  const session = await verifyAdminSession();
  if (!session) {
    throw new Error('No autorizado');
  }
  return session;
}

export async function logoutAdminAction() {
  await destroyAdminSession();
  redirect('/admin/login');
}

export async function updateStockAction(productId: string, newStockOnHand: number) {
  await requireAdmin();

  if (!Number.isInteger(newStockOnHand) || newStockOnHand < 0) {
    return { ok: false, error: 'El stock físico debe ser un número entero mayor o igual a 0.' };
  }

  const currentInventory = await prisma.productInventory.findUnique({
    where: { productId },
  });

  const reserved = currentInventory?.stockReserved ?? 0;
  if (newStockOnHand < reserved) {
    return {
      ok: false,
      error: `No puedes fijar el stock en ${newStockOnHand} porque hay ${reserved} unidades reservadas.`,
    };
  }

  await prisma.productInventory.upsert({
    where: { productId },
    update: { stockOnHand: newStockOnHand },
    create: {
      productId,
      stockOnHand: newStockOnHand,
      stockReserved: 0,
    },
  });

  refreshCatalogCache()
  return { ok: true };
}

export async function updateProductMetaAction(
  productId: string,
  data: { basePrice: number; isActive: boolean }
) {
  await requireAdmin();

  if (Number.isNaN(data.basePrice) || data.basePrice < 0) {
    return { ok: false, error: 'El precio debe ser válido y mayor o igual a 0.' };
  }

  await prisma.product.update({
    where: { id: productId },
    data: {
      basePrice: data.basePrice,
      isActive: data.isActive,
    },
  });

  refreshCatalogCache()
  return { ok: true };
}

export async function updateProductAction(
  productId: string,
  data: {
    title: string;
    description: string | null;
    basePrice: number;
    stockOnHand: number;
    isActive: boolean;
    materialSlug?: string | null;
  }
) {
  await requireAdmin();

  const title = data.title.trim();
  const description = data.description?.trim() || null;
  // Página temática asignada desde el modal (null = ninguna). Solo se
  // aceptan slugs del registro de páginas existentes en @/lib/materiales.
  // Si el campo no viene en `data`, no se toca el valor guardado.
  const materialSlug =
    'materialSlug' in data ? data.materialSlug?.trim() || null : undefined;
  if (materialSlug !== undefined && materialSlug !== null && !isValidMaterialSlug(materialSlug)) {
    return { ok: false, error: 'La página temática seleccionada no existe.' };
  }

  if (!title) {
    return { ok: false, error: 'El título no puede estar vacío.' };
  }
  if (Number.isNaN(data.basePrice) || data.basePrice < 0) {
    return { ok: false, error: 'El precio debe ser válido y mayor o igual a 0.' };
  }
  if (!Number.isInteger(data.stockOnHand) || data.stockOnHand < 0) {
    return { ok: false, error: 'El stock físico debe ser un número entero mayor o igual a 0.' };
  }

  const currentInventory = await prisma.productInventory.findUnique({
    where: { productId },
  });
  const reserved = currentInventory?.stockReserved ?? 0;
  if (data.stockOnHand < reserved) {
    return {
      ok: false,
      error: `No puedes fijar el stock en ${data.stockOnHand} porque hay ${reserved} unidades reservadas.`,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id: productId },
      data: {
        title,
        description,
        basePrice: data.basePrice,
        isActive: data.isActive,
        ...(materialSlug !== undefined ? { materialSlug } : {}),
      },
    });
    await tx.productInventory.upsert({
      where: { productId },
      update: { stockOnHand: data.stockOnHand },
      create: { productId, stockOnHand: data.stockOnHand, stockReserved: 0 },
    });
  });

  refreshCatalogCache();
  return { ok: true };
}

const PRODUCT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const PRODUCT_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function uploadProductImageAction(productId: string, formData: FormData) {
  await requireAdmin();

  const file = formData.get('image');
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Elige una imagen para subir.' };
  }

  const extension = PRODUCT_IMAGE_TYPES[file.type];
  if (!extension) {
    return { ok: false, error: 'La imagen debe ser JPG, PNG o WebP.' };
  }
  if (file.size > PRODUCT_IMAGE_MAX_BYTES) {
    return { ok: false, error: 'La imagen debe pesar 5 MB o menos.' };
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return { ok: false, error: 'Producto no encontrado.' };
  }

  const fileName = `${product.slug}-${Date.now()}.${extension}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'products');
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));

  const previousImageUrl = product.imageUrl;
  await prisma.product.update({
    where: { id: productId },
    data: { imageUrl: `/uploads/products/${fileName}` },
  });

  // Borra la imagen anterior para no acumular archivos huérfanos en el servidor.
  if (previousImageUrl?.startsWith('/uploads/products/')) {
    await unlink(path.join(process.cwd(), 'public', previousImageUrl)).catch(() => {});
  }

  refreshCatalogCache();
  return { ok: true };
}

export async function removeProductImageAction(productId: string) {
  await requireAdmin();

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return { ok: false, error: 'Producto no encontrado.' };
  }

  await prisma.product.update({ where: { id: productId }, data: { imageUrl: null } });

  if (product.imageUrl?.startsWith('/uploads/products/')) {
    await unlink(path.join(process.cwd(), 'public', product.imageUrl)).catch(() => {});
  }

  refreshCatalogCache();
  return { ok: true };
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();

  const sku = String(formData.get('sku') || '').trim().toUpperCase();
  const title = String(formData.get('title') || '').trim();
  const description = String(formData.get('description') || '').trim() || null;
  const basePrice = Number(formData.get('basePrice'));
  const initialStock = Number(formData.get('initialStock') || 0);

  if (!sku || !title || Number.isNaN(basePrice) || basePrice < 0) {
    return { ok: false, error: 'Completa SKU, título y un precio válido.' };
  }

  const slug = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  try {
    await prisma.product.create({
      data: {
        sku,
        title,
        slug: `${slug}-${sku.toLowerCase()}`,
        description,
        basePrice,
        isActive: true,
        inventory: {
          create: {
            stockOnHand: Math.max(0, Math.floor(initialStock)),
            stockReserved: 0,
          },
        },
      },
    });
  } catch {
    return { ok: false, error: 'El SKU ya existe o hubo un error al crear el producto.' };
  }

  refreshCatalogCache()
  return { ok: true };
}
const VALID_ORDER_STATUSES: OrderStatus[] = [
    'pending',
    'paid',
    'preparing',
    'shipped',
    'delivered',
    'cancelled',
  ];
  
  export async function updateOrderStatusAction(orderId: string, newStatus: OrderStatus) {
    await requireAdmin();
  
    if (!VALID_ORDER_STATUSES.includes(newStatus)) {
      return { ok: false, error: 'Estatus de orden no válido.' };
    }
  
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: { status: newStatus },
      });
  
      if (newStatus === 'delivered') {
        await tx.orderShipment.updateMany({
          where: { orderId, deliveredAt: null },
          data: { deliveredAt: new Date() },
        });
      }
    });
  
    revalidatePath('/admin');
    return { ok: true };
  }
  
  export async function generateOrderShipmentAction(orderId: string) {
    await requireAdmin();
  
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, shipments: true },
    });
  
    if (!order) {
      return { ok: false, error: 'Orden no encontrada.' };
    }
  
    if (order.shipments.length > 0) {
      return { ok: false, error: 'Esta orden ya cuenta con una guía registrada.' };
    }
  
    if (order.status === 'cancelled' || order.status === 'pending') {
      return {
        ok: false,
        error: 'Solo se pueden generar guías para órdenes con pago acreditado.',
      };
    }
  
    try {
      const address = order.shippingAddress as unknown as ShippingAddressPayload;
      const totalUnits = order.items.reduce((acc, item) => acc + item.quantity, 0);
      const shipment = await createSkydropxShipment(address, totalUnits);
  
      await prisma.$transaction(async (tx) => {
        await tx.orderShipment.create({
          data: {
            orderId: order.id,
            carrier: shipment.carrier,
            trackingNumber: shipment.trackingNumber,
            trackingUrl: shipment.trackingUrl,
          },
        });
  
        if (order.status === 'paid') {
          await tx.order.update({
            where: { id: order.id },
            data: { status: 'preparing' },
          });
        }
      });
  
      revalidatePath('/admin');
      return { ok: true };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No se pudo generar la guía en Skydropx.';
      return { ok: false, error: message };
    }
  }
  
  export async function registerManualShipmentAction(
    orderId: string,
    data: { carrier: string; trackingNumber: string; trackingUrl?: string }
  ) {
    await requireAdmin();
  
    const carrier = data.carrier.trim();
    const trackingNumber = data.trackingNumber.trim();
    const trackingUrl = data.trackingUrl?.trim() || null;
  
    if (!carrier || !trackingNumber) {
      return { ok: false, error: 'Ingresa paquetería y número de rastreo.' };
    }
  
    await prisma.$transaction(async (tx) => {
      await tx.orderShipment.create({
        data: {
          orderId,
          carrier,
          trackingNumber,
          trackingUrl,
        },
      });
  
      await tx.order.update({
        where: { id: orderId },
        data: { status: 'shipped' },
      });
    });
  
    revalidatePath('/admin');
    return { ok: true };
  }