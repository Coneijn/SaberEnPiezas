import type { Metadata } from "next";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { SomaMaterialPage } from "@/components/materiales/SomaMaterialPage";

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
 */
export default function CuboSomaMaterialPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header />
      <main className="mx-auto max-w-6xl px-6">
        <SomaMaterialPage />
      </main>
      <Footer />
    </div>
  );
}
