// src/app/admin/actions.ts
'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { verifyAdminSession, destroyAdminSession } from '@/lib/auth';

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