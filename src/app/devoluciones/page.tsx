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
 * BORRADOR, pendiente de revisión por Alexis antes de publicar.
 * Todos los datos de esta página fueron confirmados por Alexis el
 * 2 de diciembre de 2026.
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
          pendiente de revisión por el taller.
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600">
          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Plazo
            </h2>
            <p className="mt-2">
              Tienes 3 días a partir de la entrega para solicitar una
              devolución o un cambio.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Condiciones
            </h2>
            <p className="mt-2">
              El paquete debe devolverse con los productos completos en
              sus empaques originales.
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
              con la fecha y la hora del pedido.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Reembolso o reposición
            </h2>
            <p className="mt-2">
              La devolución se procesa mediante MercadoPago, por lo que
              está sujeta a sus tiempos y políticas.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Política de reposición
            </h2>
            <p className="mt-2">
              Todos los kits incluyen hasta 3 reposiciones sin costo de
              fabricación: el cliente solamente paga el envío y puede
              incluir su siguiente pedido en el mismo envío si lo desea.
              Para solicitar una reposición, contacta mediante los canales
              oficiales de soporte y envía evidencia fotográfica para que
              el equipo determine la pieza faltante y genere el ticket
              correspondiente.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Envío de regreso
            </h2>
            <p className="mt-2">
              El envío de regreso corre a cargo del cliente.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Excepciones
            </h2>
            <p className="mt-2">
              Las excepciones para productos personalizados o fabricados
              bajo pedido se revisan por WhatsApp.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
