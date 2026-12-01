import type { Metadata } from "next";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { SomaMaterialPage } from "@/components/materiales/SomaMaterialPage";
import {
  SomaFloatingBuy,
  type SomaFloatingBuyProduct,
} from "@/components/materiales/SomaFloatingBuy";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "El Cubo Soma · Saber En Piezas",
  description:
    "La extensión educativa del Cubo Soma: su historia, el problema de cobertura exacta, las 7 piezas, la notación Somap, retos para descubrir y el catálogo de las 240 soluciones para comprobar la tuya.",
  keywords: [
    "cubo soma",
    "policubos",
    "cobertura exacta",
    "notación Somap",
    "material didáctico",
    "Saber En Piezas",
  ],
};

/**
 * Página temática del Cubo Soma: la extensión educativa del juego físico.
 * URL estable: /materiales/cubo-soma — a ella apunta el QR del empaque.
 *
 * El botón flotante de compra recibe el producto real del catálogo: se
 * busca por su `materialSlug` asignado ("cubo-soma", campo editable en
 * el modal del admin), con respaldo al slug del producto solo si hace
 * falta. Precio, id y stock nunca van fijos en el código. Si el
 * producto no existe en el catálogo, el botón flotante no se muestra.
 */
export default async function CuboSomaMaterialPage() {
  const products = await getProducts();
  const item =
    products.find((p) => p.materialSlug === "cubo-soma") ??
    products.find((p) => p.slug === "cubo-soma") ??
    null;

  const product: SomaFloatingBuyProduct | null = item
    ? {
        id: item.id ?? null,
        sku: item.sku,
        title: item.title,
        price: item.price,
        availableStock: item.inventory
          ? item.inventory.stockOnHand - item.inventory.stockReserved
          : null,
      }
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header />
      {/* pb-28: aire inferior para que el botón flotante no tape el
          contenido al final de la página, sobre todo en móvil. */}
      <main className="mx-auto max-w-6xl px-6 pb-28">
        <SomaMaterialPage />
      </main>
      <Footer />
      <SomaFloatingBuy product={product} />
    </div>
  );
}
