import type { Metadata } from "next";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Devoluciones · Saber En Piezas",
  description:
    "Política de devoluciones de Saber En Piezas: plazos, condiciones y cómo solicitar una devolución o un cambio.",
};

/**
 * BORRADOR GENÉRICO, pendiente de revisión por Alexis antes de publicar.
 * Ninguna condición de esta página es definitiva: los puntos marcados
 * [POR CONFIRMAR] necesitan sus datos reales.
 */
export default function DevolucionesPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          Saber En Piezas
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Devoluciones
        </h1>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-slate-700">
          <strong>Documento en revisión.</strong> Este texto es un borrador
          genérico pendiente de revisión. [POR CONFIRMAR: plazos,
          condiciones y quién cubre el envío de regreso].
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600">
          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Plazo
            </h2>
            <p className="mt-2">
              [POR CONFIRMAR: días a partir de la entrega para solicitar una
              devolución o un cambio].
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Condiciones
            </h2>
            <p className="mt-2">
              [POR CONFIRMAR: estado en que debe estar el producto, empaque
              original, piezas completas y demás condiciones].
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Cómo solicitarla
            </h2>
            <p className="mt-2">
              Escríbenos por WhatsApp al +52 (558) 204-5284 o por correo a{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-semibold text-salvia-700 hover:underline"
              >
                {SITE_CONFIG.contactEmail}
              </a>{" "}
              con [POR CONFIRMAR: datos del pedido que hay que incluir].
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Reembolso o reposición
            </h2>
            <p className="mt-2">
              [POR CONFIRMAR: si se devuelve el dinero o se repone el
              producto, y en qué tiempos].
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Envío de regreso
            </h2>
            <p className="mt-2">
              [POR CONFIRMAR: quién cubre el costo del envío de regreso].
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Excepciones
            </h2>
            <p className="mt-2">
              [POR CONFIRMAR: productos personalizados o fabricados bajo
              pedido y demás excepciones].
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
