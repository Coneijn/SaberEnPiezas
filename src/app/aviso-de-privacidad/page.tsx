import type { Metadata } from "next";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Aviso de privacidad · Saber En Piezas",
  description:
    "Aviso de privacidad de Saber En Piezas: qué datos se recaban, para qué se usan y cómo ejercer tus derechos.",
};

/**
 * BORRADOR, pendiente de revisión por Alexis antes de publicar.
 * Los datos de esta página (con quién se comparten los datos,
 * procedimiento ARCO y fecha de última actualización) fueron
 * confirmados por Alexis el 2 de diciembre de 2026.
 */
export default function AvisoDePrivacidadPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          Saber En Piezas
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Aviso de privacidad
        </h1>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-slate-700">
          <strong>Documento en revisión.</strong> Este texto es un borrador
          pendiente de revisión por el taller. Última actualización: 2 de
          diciembre de 2026.
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600">
          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Responsable
            </h2>
            <p className="mt-2">
              Saber En Piezas, taller de diseño didáctico en Tarímbaro,
              Michoacán, es responsable de los datos personales que se
              recaban a través de este sitio. Contacto:{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-semibold text-salvia-700 hover:underline"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Datos que se recaban
            </h2>
            <p className="mt-2">
              Nombre, correo electrónico y mensaje, cuando escribes por el
              formulario de contacto, por correo o por WhatsApp; y los datos
              necesarios para procesar y enviar tu pedido cuando compras en
              el sitio (nombre, dirección de envío y datos de contacto).
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Para qué se usan
            </h2>
            <p className="mt-2">
              Para responder tus mensajes, preparar cotizaciones, procesar y
              enviar tus pedidos, emitir facturas cuando las solicites y
              darte seguimiento de entrega.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Con quién se comparten
            </h2>
            <p className="mt-2">
              Tus datos no se venden ni se comparten con fines publicitarios.
              Solo se comparten con quienes intervienen en tu pedido: la
              pasarela de pago (MercadoPago) y la paquetería (Skydropx).
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Tus derechos
            </h2>
            <p className="mt-2">
              Puedes solicitar el acceso, la rectificación, la cancelación o
              la oposición al uso de tus datos (derechos ARCO) escribiendo
              a {SITE_CONFIG.contactEmail}. Para solicitar la rectificación
              o la eliminación de tus datos personales, hazlo mediante los
              canales de soporte establecidos.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Cambios a este aviso
            </h2>
            <p className="mt-2">
              Cualquier cambio a este aviso se publicará en esta misma
              página. Última actualización: 2 de diciembre de 2026.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
