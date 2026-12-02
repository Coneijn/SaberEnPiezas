import Link from "next/link";

/**
 * Cómo comprar / Cotizar.
 *
 * Los pasos describen el flujo real del sitio, verificado en el código:
 * carrito → cotización de envío por código postal → pago con MercadoPago.
 * Todo dato que aún no está confirmado va marcado con un chip visible
 * «Por confirmar». No se publicó ninguna cifra, tiempo, método ni
 * condición inventada.
 */
const STEPS = [
  {
    number: "01",
    title: "Elige tu kit",
    text: "Explora el catálogo y agrega el kit al carrito.",
  },
  {
    number: "02",
    title: "Cotiza tu envío",
    text: "En el carrito, escribe tu código postal y elige la opción de envío disponible.",
  },
  {
    number: "03",
    title: "Paga en línea",
    text: "Completa el pago con MercadoPago desde el carrito.",
  },
  {
    number: "04",
    title: "Recibe tu pedido",
    text: "Recibe tu pedido. El tiempo de entrega depende de la paquetería que elijas al cotizar: servicio estándar de 3 a 7 días hábiles, exprés de 1 a 3 días hábiles y zonas extendidas de 1 a 3 semanas, según la guía de tiempos de Skydropx. [POR CONFIRMAR: cómo se entrega la guía de rastreo].",
  },
];

function PorConfirmar() {
  return (
    <span className="ml-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-800">
      Por confirmar
    </span>
  );
}

export function HowToBuySection() {
  return (
    <section id="como-comprar" className="scroll-mt-24 border-t border-slate-200 py-16">
      <div className="max-w-xl">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          Cómo comprar
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Cómo comprar / Cotizar
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Comprar en Saber En Piezas es directo: eliges tu kit, cotizas el
          envío y pagas en línea. Para escuelas y compras por volumen,
          también puedes pedir una cotización por WhatsApp o correo.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => (
          <div
            key={step.number}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <p className="font-mono text-sm font-bold text-salvia-700">{step.number}</p>
            <h3 className="mt-2 font-display text-lg font-bold text-indigo-950">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h3 className="font-display text-lg font-bold text-indigo-950">
          Antes de comprar
        </h3>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
          <li>
            <strong>Precios e IVA:</strong> [POR CONFIRMAR: ¿los precios
            publicados incluyen IVA?]
            <PorConfirmar />
          </li>
          <li>
            <strong>Envío:</strong> se cotiza por código postal en el
            carrito, con las paqueterías disponibles a través de
            Skydropx. Tiempos estimados de entrega según la paquetería
            elegida: estándar de 3 a 7 días hábiles, exprés de 1 a 3
            días hábiles y zonas extendidas de 1 a 3 semanas. El tiempo
            exacto se muestra al cotizar por tu código postal.
          </li>
          <li>
            <strong>Producción:</strong> [POR CONFIRMAR: tiempo de
            producción antes del envío].
            <PorConfirmar />
          </li>
          <li>
            <strong>Pago:</strong> pago en línea con MercadoPago. [POR
            CONFIRMAR: otros métodos aceptados].
            <PorConfirmar />
          </li>
          <li>
            <strong>Devoluciones:</strong> consulta la{" "}
            <Link href="/devoluciones" className="font-semibold text-salvia-700 hover:underline">
              política de devoluciones
            </Link>
            .
          </li>
          <li>
            <strong>Escuelas:</strong> para compras por volumen, pide una
            cotización por{" "}
            <Link href="#contacto" className="font-semibold text-salvia-700 hover:underline">
              WhatsApp o correo
            </Link>
            .
          </li>
        </ul>
      </div>
    </section>
  );
}
