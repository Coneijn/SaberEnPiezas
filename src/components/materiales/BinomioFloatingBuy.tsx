"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/config/site";

/**
 * Botón flotante de compra de la página temática del Cubo del Binomio.
 *
 * Acompaña al lector mientras hace scroll (fijo abajo a la derecha) y usa
 * el mismo carrito que la tarjeta de producto (`useCart().addItem`, con
 * productId, sku, title, price y maxStock). No inventa ningún carrito
 * nuevo ni guarda precio o id fijos: todo llega por props desde la página.
 *
 * Comportamiento según el stock disponible, igual que ProductCard:
 * - Producto con stock disponible > 0: "Agregar al carrito" (abre el
 *   carrito al agregar, como en la tarjeta).
 * - Producto con stock disponible = 0: "Solicitar corte" por WhatsApp,
 *   el único caso en el que se conserva el enlace a WhatsApp.
 * - Producto sin registro de inventario (stock desconocido): "Pedir
 *   pieza" por WhatsApp, igual que la tarjeta cuando no hay inventario.
 * - Producto no encontrado: no se renderiza nada, para no mostrar un
 *   botón roto.
 */
export type BinomioFloatingBuyProduct = {
  id: string | null;
  sku: string;
  title: string;
  price: number;
  /** Stock disponible (en taller menos reservado) o null si no hay registro. */
  availableStock: number | null;
};

export function BinomioFloatingBuy({
  product,
}: {
  product: BinomioFloatingBuyProduct | null;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const orderUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `Hola, me interesa solicitar el material "${product.title}" (${product.sku}) de Saber En Piezas.`,
  )}`;

  const canAddToCart = Boolean(
    product.id && product.availableStock !== null && product.availableStock > 0,
  );

  const handleAdd = () => {
    if (!canAddToCart || !product.id) return;
    addItem({
      productId: product.id,
      sku: product.sku,
      title: product.title,
      price: product.price,
      maxStock: product.availableStock!,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl bg-indigo-950 py-2 pr-2 pl-4 text-white shadow-lg shadow-indigo-950/30">
      <div className="min-w-0">
        <p className="truncate font-mono text-[10px] uppercase tracking-wider text-indigo-200">
          Cubo del Binomio
        </p>
        <p className="font-mono text-base leading-tight font-bold">
          ${product.price.toFixed(2)} MXN
        </p>
      </div>

      {canAddToCart ? (
        <button
          type="button"
          onClick={handleAdd}
          className="shrink-0 cursor-pointer rounded-lg bg-salvia-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-salvia-700"
        >
          {added ? "Agregado ✓" : "Agregar al carrito"}
        </button>
      ) : (
        <a
          href={orderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg bg-ambar-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ambar-700"
        >
          {product.availableStock === 0 ? "Solicitar corte" : "Pedir pieza"}
        </a>
      )}
    </div>
  );
}
