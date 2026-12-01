"use client";

import Image from "next/image";
import Link from "next/link";
import { ProductItem } from "@/types/product";
import { SITE_CONFIG } from "@/config/site";
import { useCart } from "@/context/CartContext";
import { CubeIcon } from "@/components/brand/CubeIcon";

export function ProductCard({ item }: { item: ProductItem }) {
  const { addItem } = useCart();

  const availableStock = item.inventory
    ? item.inventory.stockOnHand - item.inventory.stockReserved
    : null;

  const canAddToCart = Boolean(item.id && availableStock && availableStock > 0);

  const orderUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `Hola, me interesa solicitar el material "${item.title}" (${item.sku}) de Saber En Piezas.`
  )}`;

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-salvia-600/60 hover:shadow-md">
      <div>
        {item.imageUrl ? (
          <div className="relative -mx-6 -mt-6 mb-5 aspect-[4/3] overflow-hidden bg-slate-100">
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              className="object-cover transition group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
        ) : (
          <div className="-mx-6 -mt-6 mb-5 flex aspect-[4/3] items-center justify-center bg-slate-100">
            <CubeIcon className="h-12 w-12 opacity-40" />
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 font-medium">
            {item.material}
          </span>
          {availableStock !== null ? (
            availableStock > 0 ? (
              <span className="font-semibold text-salvia-700">
                {availableStock} en taller
              </span>
            ) : (
              <span className="font-semibold text-ambar-600">Corte bajo pedido</span>
            )
          ) : (
            <span className="text-slate-400">Tarímbaro, Mich.</span>
          )}
        </div>

        <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-indigo-950 group-hover:text-salvia-700 transition-colors">
          {item.title}
        </h3>
        <p className="mt-1 font-mono text-xs text-ambar-700 font-medium">{item.stage}</p>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {item.description}
        </p>

        {item.materialSlug && (
          <Link
            href={`/materiales/${item.materialSlug}`}
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-salvia-700 transition hover:text-salvia-600"
          >
            Ver más
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Inversión Unitaria
          </span>
          <p className="font-mono text-lg font-bold text-indigo-950">
            ${item.price.toFixed(2)} MXN
          </p>
        </div>

        {canAddToCart ? (
          <button
            type="button"
            onClick={() =>
              addItem({
                productId: item.id!,
                sku: item.sku,
                title: item.title,
                price: item.price,
                maxStock: availableStock!,
              })
            }
            className="rounded-lg bg-indigo-950 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-salvia-700 cursor-pointer"
          >
            Agregar al carrito
          </button>
        ) : (
          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition ${
              availableStock !== null
                ? "bg-ambar-600 hover:bg-ambar-700"
                : "bg-indigo-950 hover:bg-salvia-700"
            }`}
          >
            {availableStock !== null ? "Solicitar corte" : "Pedir pieza"}
          </a>
        )}
      </div>
    </div>
  );
}