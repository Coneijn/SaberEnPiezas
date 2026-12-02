import type { Metadata } from "next";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { BinomioMaterialPage } from "@/components/materiales/BinomioMaterialPage";
import {
  BinomioFloatingBuy,
  type BinomioFloatingBuyProduct,
} from "@/components/materiales/BinomioFloatingBuy";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "El Cubo del Binomio · Saber En Piezas",
  description:
    "La extensión educativa del Cubo del Binomio: su historia Montessori, la identidad (a+b)³ como volúmenes, las 8 piezas, retos para descubrir, notación para registrar tu expansión y el verificador para comprobarla.",
  keywords: [
    "cubo del binomio",
    "binomio al cubo",
    "(a+b)³",
    "Montessori",
    "álgebra",
    "material didáctico",
    "Saber En Piezas",
  ],
};

/**
 * Página temática del Cubo del Binomio: la extensión educativa del juego físico.
 * URL estable: /materiales/cubo-del-binomio — a ella apunta el QR del empaque.
 *
 * El botón flotante de compra recibe el producto real del catálogo: se
 * busca por su `materialSlug` asignado ("cubo-del-binomio", campo editable
 * en el modal del admin), con respaldo al slug del producto solo si hace
 * falta. Precio, id y stock nunca van fijos en el código. Si el
 * producto no existe en el catálogo, el botón flotante no se muestra.
 */
export default async function CuboBinomioMaterialPage() {
  const products = await getProducts();
  const item =
    products.find((p) => p.materialSlug === "cubo-del-binomio") ??
    products.find((p) => p.slug === "cubo-del-binomio") ??
    null;

  const product: BinomioFloatingBuyProduct | null = item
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
        <BinomioMaterialPage />
      </main>
      <Footer />
      <BinomioFloatingBuy product={product} />
    </div>
  );
}
