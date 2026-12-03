"use client";

import { useEffect, useState } from "react";
import {
  BINOMIO_EXPECTED_COUNTS,
  BINOMIO_TOTAL_VOLUME,
  BINOMIO_TYPES,
  BINOMIO_TYPES_INFO,
  binomioVolume,
  type BinomioPieceType,
} from "@/lib/binomio";
import { BinomioViewer } from "./BinomioViewer";
import {
  BinomioLayers,
  BinomioLegend,
  BinomioPieceDiagram,
} from "./binomio-diagrams";

const STORAGE_KEY = "sep-binomio-verificado-v1";

const RETOS = [
  {
    title: "Reto 1 · Solo los cubos",
    text: "Toma solo los dos cubos, el de a y el de b. ¿Pueden formar ellos solos un cubo? ¿Qué les falta? Anota qué forma queda si los juntas por una cara y qué huecos quedan.",
  },
  {
    title: "Reto 2 · Las esquinas",
    text: "El cubo armado tiene 8 esquinas y 8 piezas: cada pieza ocupa una esquina. El cubo de a y el de b están en esquinas opuestas, en la diagonal. Encuentra dónde va cada prisma sin mirar el dibujo: guíate solo por sus medidas.",
  },
  {
    title: "Reto 3 · Arma el cubo entero",
    text: "Arma el cubo de 5 × 5 × 5 con las 8 piezas. Si algo no cierra, no es que falte una pieza: es que un prisma está en el lugar de otro. Registra tu armado escribiendo la expansión término a término.",
  },
  {
    title: "Reto 4 · Comprueba con números",
    text: "Con a = 3 cm y b = 2 cm, calcula el volumen de cada pieza y súmalos. ¿Da 125 cm³? Si no da, revisa qué término contaste de más o de menos.",
  },
];

type Counts = Record<BinomioPieceType, string>;

const EMPTY_COUNTS: Counts = { a3: "", a2b: "", ab2: "", b3: "" };

export function BinomioMaterialPage() {
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [layer, setLayer] = useState<number | null>(null);
  const [isolated, setIsolated] = useState<BinomioPieceType | null>(null);
  const [assemblyStep, setAssemblyStep] = useState(8);
  const [counts, setCounts] = useState<Counts>(EMPTY_COUNTS);
  const [verificado, setVerificado] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") setVerificado(true);
    } catch {
      // Sin almacenamiento disponible, la comprobación dura solo la visita.
    }
  }, []);

  const comprobar = () => {
    const values: Record<BinomioPieceType, number | null> = {
      a3: counts.a3 === "" ? null : parseInt(counts.a3, 10),
      a2b: counts.a2b === "" ? null : parseInt(counts.a2b, 10),
      ab2: counts.ab2 === "" ? null : parseInt(counts.ab2, 10),
      b3: counts.b3 === "" ? null : parseInt(counts.b3, 10),
    };
    if (Object.values(values).some((v) => v === null || Number.isNaN(v))) {
      setMensaje("Te falta anotar algún tipo: escribe cuántas piezas hay de cada uno.");
      return;
    }
    const nums = values as Record<BinomioPieceType, number>;
    const total = binomioVolume(nums);
    const ok = BINOMIO_TYPES.every((t) => nums[t] === BINOMIO_EXPECTED_COUNTS[t]);
    if (!ok) {
      setMensaje(
        `Con esos conteos el volumen suma ${total} cm³ y el cubo armado mide ${BINOMIO_TOTAL_VOLUME} cm³. Revisa tus conteos: algún término está de más o de menos.`,
      );
      return;
    }
    setMensaje(
      "¡El cubo cierra! 27 + 54 + 36 + 8 = 125 cm³, exactamente 5³. Cada término es un sólido real que se puede discernir: la expresión sí tiene sentido geométrico.",
    );
    setVerificado(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Sin almacenamiento disponible, la comprobación dura solo la visita.
    }
  };

  return (
    <div>
      {/* ---------- Portada ---------- */}
      <section className="py-12 md:py-16">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          Material didáctico · Tarímbaro, Mich.
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-indigo-950 md:text-5xl">
          El Cubo del Binomio
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
          Demostración tangible de (a+b)³ en PLA: 8 piezas que se arman en un
          cubo de 5 cm por lado. Cada pieza es un término de la expansión — a³,
          b³, tres a²b y tres ab² — y armar el cubo es comprobar que la suma da
          (a+b)³.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 font-mono text-xs">
          <span className="rounded-full bg-indigo-950 px-3 py-1 text-white">8 piezas</span>
          <span className="rounded-full bg-salvia-50 px-3 py-1 text-salvia-700">Cubo de 5 × 5 × 5 cm</span>
          <span className="rounded-full bg-ambar-50 px-3 py-1 text-ambar-700">125 cm³</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">(a + b)³</span>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-500">
          Los colores de tu kit pueden variar por lote: lo que siempre se
          respeta es un color por tipo de pieza. En esta página cada tipo se
          muestra con un color ilustrativo para distinguirlo.
        </p>
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <BinomioViewer autoRotate={autoRotate} />
          <p className="border-t border-slate-100 px-4 py-2 text-center font-mono text-[11px] text-slate-500">
            El cubo armado. Arrastra para girarlo.
          </p>
        </div>
      </section>

      {/* ---------- Historia ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          01 · Historia
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Primero un rompecabezas, después álgebra
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-slate-600">
          <p>
            El cubo del binomio es un material sensorial de María Montessori.
            En el aula de 3 a 6 años no se presenta como matemáticas: el niño
            lo arma como un rompecabezas en tres dimensiones, discriminando
            por color, tamaño y forma, y el cubo se corrige solo, porque las
            piezas solo encajan de una manera.
          </p>
          <p>
            Esa es la preparación indirecta: sin saberlo, el niño ya está
            tocando la expansión de (a+b)³. Años después, en primaria, el
            mismo cubo que armó de pequeño vuelve como álgebra: cada pieza
            tiene un nombre, cada nombre es un término y el cubo entero es
            la identidad. Lo sensorial se vuelve simbólico sin cambiar de
            material.
          </p>
          <p>
            La versión clásica de Montessori usa un cubo rojo, un cubo azul
            y prismas rojos y azules con negro. Este taller conserva la idea
            —un color por tipo de pieza— con sus propios colores, que varían
            por lote.
          </p>
        </div>
      </section>

      {/* ---------- La identidad ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          02 · La identidad
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          (a + b)³, pieza por pieza
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-slate-600">
          <p>
            El volumen de un cubo es lado × lado × lado. El cubo armado mide
            a + b por lado, así que su volumen es (a + b)³. Pero ese mismo
            volumen se puede contar pieza por pieza: cada término de la
            expansión es el volumen de un sólido real.
          </p>
          <p className="rounded-2xl bg-indigo-950 p-5 text-center font-display text-xl font-bold text-white md:text-2xl">
            (a + b)³ = a³ + 3a²b + 3ab² + b³
          </p>
          <p>
            La identidad se enseña aquí, no se esconde: es el contenido. Con
            a = 3 cm y b = 2 cm, los números cierran exacto: 27 + 3 × 18 +
            3 × 12 + 8 = 125, y 5³ también es 125. Armar el cubo es comprobar
            esa igualdad con las manos.
          </p>
        </div>
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Término</th>
                <th className="px-4 py-3">Sólido</th>
                <th className="px-4 py-3">Medidas</th>
                <th className="px-4 py-3">Cantidad</th>
                <th className="px-4 py-3">Volumen</th>
              </tr>
            </thead>
            <tbody className="text-slate-700">
              {BINOMIO_TYPES.map((type) => {
                const info = BINOMIO_TYPES_INFO[type];
                return (
                  <tr key={type} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-950">
                      <span
                        className="mr-2 inline-block h-3 w-3 rounded-sm align-middle"
                        style={{ backgroundColor: info.color }}
                      />
                      {info.term}
                    </td>
                    <td className="px-4 py-3">{info.solid}</td>
                    <td className="px-4 py-3 font-mono text-xs">{info.measures}</td>
                    <td className="px-4 py-3 font-mono">× {info.count}</td>
                    <td className="px-4 py-3 font-mono">
                      {info.count} × {info.volume} = {info.count * info.volume} cm³
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-slate-50 font-bold text-indigo-950">
                <td className="px-4 py-3">(a + b)³</td>
                <td className="px-4 py-3">El cubo armado</td>
                <td className="px-4 py-3 font-mono text-xs">5 × 5 × 5 cm</td>
                <td className="px-4 py-3 font-mono">8 piezas</td>
                <td className="px-4 py-3 font-mono">125 cm³ = 5³</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Las 4 piezas ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          03 · Las protagonistas
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Las 8 piezas, en 4 tipos
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Un cubo de a, un cubo de b y seis prismas. Tómalas en la mano antes
          de seguir leyendo: fíjate en que cada tipo tiene su propio color y
          sus propias medidas, y en que dentro de cada tipo las piezas son
          iguales entre sí.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {BINOMIO_TYPES.map((type) => {
            const info = BINOMIO_TYPES_INFO[type];
            return (
              <article
                key={type}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-lg font-mono text-lg font-bold"
                    style={{ backgroundColor: info.color, color: info.textColor }}
                  >
                    {info.term}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-indigo-950">
                      {info.solid}
                    </h3>
                    <p className="font-mono text-[11px] text-slate-500">
                      {info.count} {info.count === 1 ? "pieza" : "piezas"} · {info.measures}
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <BinomioPieceDiagram type={type} />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {info.description}
                </p>
              </article>
            );
          })}
          <article className="flex flex-col justify-center rounded-2xl border border-dashed border-salvia-600/50 bg-salvia-50 p-5 sm:col-span-2">
            <h3 className="font-display text-base font-bold text-indigo-950">
              1 + 3 + 3 + 1 = 8
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Un cubo de a, tres prismas a²b, tres prismas ab² y un cubo de b.
              Juntas suman los 125 cm³ del cubo de 5 × 5 × 5. Ninguna sobra,
              ninguna falta.
            </p>
          </article>
        </div>
      </section>

      {/* ---------- Retos ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          04 · Retos para descubrir
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Antes de comprobar nada, juega
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Trabaja en este orden: primero intenta sin pantalla, con las piezas
          en la mano; luego registra lo que hiciste; al final, comprueba. Los
          retos van de menos a más.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {RETOS.map((reto) => (
            <article
              key={reto.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <h3 className="font-display text-base font-bold text-indigo-950">
                {reto.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{reto.text}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 rounded-2xl bg-indigo-950 p-6 text-white">
          <h3 className="font-display text-base font-bold">Método de trabajo en 3 pasos</h3>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-indigo-50">
            <li>Intenta sin pantalla, con las piezas en la mano.</li>
            <li>Registra tu armado escribiendo la expansión término a término.</li>
            <li>Comprueba tu expansión en el verificador del final de la página.</li>
          </ol>
        </div>
      </section>

      {/* ---------- Notación ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          05 · Notación
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Un lenguaje para escribir tu expansión
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-slate-600">
          <p>
            Para registrar tu armado no basta una foto: hace falta escribir la
            expansión. Cada pieza que colocas es un término: a³, a²b, ab² o b³.
            Escríbelos en el orden en que armaste, uno por pieza, y agrúpalos
            al final: a³ + 3a²b + 3ab² + b³.
          </p>
          <p>
            El dibujo de abajo es el registro del cubo armado, capa por capa:
            primero la inferior y luego la superior. Cada pieza se dibuja
            como el sólido que es — cubo o prisma — con su color, sus
            proporciones reales y su término sobre la cara superior. Con ese
            dibujo, cualquiera puede reconstruir tu cubo exacto.
          </p>
        </div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Registro del cubo armado · 2 capas
          </p>
          <div className="mt-3">
            <BinomioLayers />
          </div>
          <div className="mt-4">
            <BinomioLegend />
          </div>
          <p className="mt-4 font-mono text-sm break-words text-indigo-950">
            a³ + a²b + a²b + a²b + ab² + ab² + ab² + b³ = a³ + 3a²b + 3ab² + b³
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Léelo por capas: primero la inferior, luego la superior.
          </p>
        </div>
      </section>

      {/* ---------- Cierre ---------- */}
      <section className="border-t border-slate-200 py-12">
        <h2 className="font-display text-3xl font-bold tracking-tight text-indigo-950">
          Ya tienes todo para empezar
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Tienes las piezas en la mano, los retos, un lenguaje para registrar
          y la identidad para comprobar. Arma el cubo, anota tu expansión y
          sigue leyendo: al final de la página hay algo para comprobar lo que
          lograste.
        </p>
      </section>

      {/* ---------- Easter egg: el verificador ---------- */}
      <section className="border-t-2 border-indigo-950 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          Lo encontraste · Al final del camino
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          El verificador del cubo
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Si llegaste hasta aquí, ya leíste la historia, conociste las piezas
          e intentaste armarlo. Este verificador no es para copiar respuestas:
          es para comprobar la expansión que tú ya escribiste. Anota cuántas
          piezas hay de cada tipo y comprueba si tu cubo cierra.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <BinomioViewer
              assemblyStep={assemblyStep}
              exploded={exploded}
              autoRotate={autoRotate}
              layer={layer}
              isolated={isolated}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              aria-pressed={exploded}
              className="cursor-pointer rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              {exploded ? "Armar piezas" : "Separar piezas"}
            </button>
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              aria-pressed={autoRotate}
              className="cursor-pointer rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              {autoRotate ? "Pausar giro" : "Giro automático"}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Ver capa:
            </span>
            {[
              { label: "Todas", value: null as number | null },
              { label: "Inferior", value: 0 },
              { label: "Superior", value: 1 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setLayer(opt.value)}
                aria-pressed={layer === opt.value}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                  layer === opt.value
                    ? "bg-indigo-950 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
            <span className="ml-2 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Aislar tipo:
            </span>
            <select
              value={isolated ?? ""}
              onChange={(e) =>
                setIsolated((e.target.value as BinomioPieceType) || null)
              }
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-indigo-950 focus:border-salvia-600 focus:outline-none"
            >
              <option value="">Todos</option>
              {BINOMIO_TYPES.map((type) => (
                <option key={type} value={type}>
                  {BINOMIO_TYPES_INFO[type].term} · {BINOMIO_TYPES_INFO[type].solid}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label
              htmlFor="armado"
              className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500"
            >
              Armado pieza por pieza: {assemblyStep} de 8
            </label>
            <input
              id="armado"
              type="range"
              min={0}
              max={8}
              value={assemblyStep}
              onChange={(e) => setAssemblyStep(parseInt(e.target.value, 10))}
              className="mt-1 w-full accent-[#0D9488]"
            />
            <p className="font-mono text-[11px] text-slate-500">
              {assemblyStep === 0
                ? "Ninguna pieza todavía"
                : `Colocadas: ${assemblyStep} de 8`}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="font-display text-lg font-bold text-indigo-950">
            Tu expansión: ¿cuántas piezas hay de cada tipo?
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            Cada término va junto a su sólido: el cubo de a para a³, el cubo
            de b para b³ y los prismas para los demás. Anota cuántas piezas
            de cada tipo tiene tu kit y comprueba si el cubo cierra.
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {BINOMIO_TYPES.map((type) => {
              const info = BINOMIO_TYPES_INFO[type];
              return (
                <article
                  key={type}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-lg font-mono text-lg font-bold"
                      style={{ backgroundColor: info.color, color: info.textColor }}
                    >
                      {info.term}
                    </span>
                    <div>
                      <h4 className="font-display text-base font-bold text-indigo-950">
                        {info.solid}
                      </h4>
                      <p className="font-mono text-[11px] text-slate-500">
                        {info.measures} · {info.volume} cm³ cada una
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <BinomioPieceDiagram type={type} />
                  </div>
                  <label className="mt-4 block text-sm font-semibold text-slate-700">
                    ¿Cuántas piezas de este tipo?
                    <input
                      type="number"
                      min={0}
                      max={8}
                      inputMode="numeric"
                      value={counts[type]}
                      onChange={(e) =>
                        setCounts((prev) => ({ ...prev, [type]: e.target.value }))
                      }
                      placeholder="Anota el número"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-indigo-950 focus:border-salvia-600 focus:outline-none"
                    />
                  </label>
                </article>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={comprobar}
              className="cursor-pointer rounded-lg bg-indigo-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-salvia-700"
            >
              Comprobar mi expansión
            </button>
            {verificado && (
              <span className="rounded-lg bg-salvia-50 px-3 py-2 font-mono text-xs font-semibold text-salvia-700">
                ✓ Verificado · guardado en tu navegador
              </span>
            )}
          </div>
          {mensaje && (
            <p
              className={`mt-4 max-w-3xl rounded-2xl p-5 text-sm leading-relaxed ${
                mensaje.startsWith("¡El cubo cierra!")
                  ? "bg-salvia-50 text-salvia-800"
                  : "bg-ambar-50 text-amber-800"
              }`}
            >
              {mensaje}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
