"use client";

import { useEffect, useMemo, useState } from "react";
import { SOMA_SOLUTIONS } from "@/data/soma-solutions";
import {
  SOMA_PIECES,
  SOMA_PIECE_IDS,
  type SomaPieceId,
} from "@/lib/soma";
import { SomaViewer } from "./SomaViewer";
import { SolutionFinder } from "./SolutionFinder";
import { PieceDiagram, SomapLayers } from "./soma-diagrams";
import { SITE_CONFIG } from "@/config/site";

const STORAGE_KEY = "sep-soma-completadas-v1";
const EXAMPLE_SOLUTION = 1; // La solución 001 es el ejemplo guiado de Somap.

function loadCompleted(): Set<number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return new Set();
    return new Set(arr.filter((n) => typeof n === "number" && n >= 1 && n <= 240));
  } catch {
    return new Set();
  }
}

const RETOS = [
  {
    title: "Reto 1 · La capa inferior",
    text: "Arma solo la capa de abajo del cubo, un cuadrado de 3x3, con las piezas que quieras. ¿Cuántas piezas necesitas como mínimo? Anota en tu plantilla qué piezas usaste y en qué orden.",
  },
  {
    title: "Reto 2 · Las esquinas primero",
    text: "Un cubo tiene 8 esquinas y solo 7 piezas. La pieza T siempre ocupa dos esquinas opuestas de la base. Empieza colocando la T y luego la L: ¿qué esquinas quedan libres y qué pieza puede ocupar cada una?",
  },
  {
    title: "Reto 3 · Tu primera solución completa",
    text: "Arma el cubo entero de 3x3x3. No hay prisa: registra cada intento en tu plantilla con la notación Somap. Cuando lo logres, busca tu solución en el catálogo del final y márcala como completada.",
  },
];

export function SomaMaterialPage() {
  const [selected, setSelected] = useState(EXAMPLE_SOLUTION);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [layer, setLayer] = useState<number | null>(null);
  const [isolated, setIsolated] = useState<SomaPieceId | null>(null);
  const [assemblyStep, setAssemblyStep] = useState(7);
  const [goToNumber, setGoToNumber] = useState("");

  useEffect(() => {
    setCompleted(loadCompleted());
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
    } catch {
      // Sin almacenamiento disponible, el avance dura solo la visita.
    }
  }, [completed]);

  const solution = SOMA_SOLUTIONS[selected - 1];
  const isCompleted = completed.has(selected);

  const toggleCompleted = () => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(selected)) next.delete(selected);
      else next.add(selected);
      return next;
    });
  };

  const goTo = (n: number) => {
    const clamped = Math.min(240, Math.max(1, n));
    setSelected(clamped);
    setAssemblyStep(7);
  };

  const orderUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    'Hola, me interesa el Cubo Soma de Saber En Piezas.',
  )}`;

  const progress = useMemo(() => completed.size, [completed]);

  return (
    <div>
      {/* ---------- Portada ---------- */}
      <section className="py-12 md:py-16">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          Material didáctico · Tarímbaro, Mich.
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-indigo-950 md:text-5xl">
          El Cubo Soma
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
          Siete piezas, veintisiete cubitos y un solo cubo por armar. Este es
          el material que acompaña a tu Cubo Soma: la historia, el problema
          que esconde, sus siete piezas protagonistas y un lenguaje para
          registrar tus propias soluciones.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 font-mono text-xs">
          <span className="rounded-full bg-indigo-950 px-3 py-1 text-white">7 piezas</span>
          <span className="rounded-full bg-salvia-50 px-3 py-1 text-salvia-700">27 cubitos</span>
          <span className="rounded-full bg-ambar-50 px-3 py-1 text-ambar-700">Cubo de 3 × 3 × 3</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">240 soluciones</span>
        </div>
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <SomaViewer solution={SOMA_SOLUTIONS[0]} autoRotate={autoRotate} />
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
          Una idea en una clase de física
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-slate-600">
          <p>
            El Cubo Soma lo inventó en 1933 el danés Piet Hein, matemático,
            inventor y poeta, durante una conferencia de mecánica cuántica de
            Werner Heisenberg. Mientras escuchaba hablar de cómo el espacio se
            divide en cubitos, Hein se preguntó qué formas se podían construir
            pegando tres o cuatro cubitos por las caras, siempre que la forma
            tuviera al menos una esquina interior.
          </p>
          <p>
            La respuesta fue un conjunto cerrado de siete piezas. No las eligió
            por gusto: son todas las que cumplen esa regla, ni una más ni una
            menos. El rompecabezas se popularizó cuando Martin Gardner lo
            presentó en su columna de <em>Scientific American</em> en
            septiembre de 1958.
          </p>
          <p>
            En 1961, John Horton Conway y Michael Guy encontraron a mano las
            240 formas distintas de armar el cubo, sin computadora. Dibujaron
            además un mapa con esas 240 soluciones, el Somap, donde dos
            soluciones vecinas se distinguen en solo dos o tres piezas. Ese
            mapa es el origen de la notación que aprenderás aquí.
          </p>
        </div>
      </section>

      {/* ---------- Cobertura exacta ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          02 · El problema
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Cobertura exacta: 27 celdas, ni una más
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-slate-600">
          <p>
            Armar el cubo es un problema de cobertura exacta: hay que llenar
            las 27 celdas del cubo de 3 × 3 × 3 con las siete piezas, sin
            huecos y sin que dos piezas ocupen la misma celda. Las cuentas
            cierran exacto: una pieza de 3 cubitos y seis de 4 cubitos suman
            3 + 6 × 4 = 27.
          </p>
          <p>
            Que las cuentas cierren no garantiza que se pueda armar: hay que
            encontrar cómo encajan. Por eso el cubo tiene 240 soluciones
            distintas, y no una sola.
          </p>
        </div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Un cubo completo: las 27 celdas cubiertas, capa por capa
          </p>
          <div className="mt-3">
            <SomapLayers solution={SOMA_SOLUTIONS[0]} />
          </div>
        </div>
      </section>

      {/* ---------- Las 7 piezas ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          03 · Las protagonistas
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Las 7 piezas
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Una de tres cubitos y seis de cuatro. Tómalas en la mano antes de
          seguir leyendo: fíjate en cuáles son planas y cuáles suben en el
          tercer eje. Las piezas A y B son imágenes especulares, como la mano
          izquierda y la derecha: por más que las gires, una no se convierte
          en la otra.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SOMA_PIECE_IDS.map((id) => {
            const info = SOMA_PIECES[id];
            return (
              <article
                key={id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-lg font-mono text-lg font-bold"
                    style={{ backgroundColor: info.color, color: info.textColor }}
                  >
                    {id}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-indigo-950">
                      Pieza {id}
                    </h3>
                    <p className="font-mono text-[11px] text-slate-500">
                      {info.cubes} cubitos
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <PieceDiagram pieceId={id} />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {info.description}
                </p>
              </article>
            );
          })}
          <article className="flex flex-col justify-center rounded-2xl border border-dashed border-salvia-600/50 bg-salvia-50 p-5">
            <h3 className="font-display text-base font-bold text-indigo-950">
              3 + 6 × 4 = 27
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Una pieza de tres cubitos y seis de cuatro. Juntas suman los 27
              cubitos del cubo de 3 × 3 × 3. Ninguna sobra, ninguna falta.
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
          Antes de buscar respuestas, juega
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Trabaja en este orden: primero intenta sin pantalla, con las piezas
          en la mano; luego registra lo que hiciste; al final, comprueba. Los
          retos van de menos a más.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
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
            <li>Registra tu armado en la plantilla, con la notación Somap.</li>
            <li>Comprueba tu solución en el catálogo del final de la página.</li>
          </ol>
        </div>
      </section>

      {/* ---------- Notación Somap ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          05 · Notación Somap
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Un lenguaje para escribir tu solución
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-slate-600">
          <p>
            Para registrar una solución no basta una foto: hace falta un
            lenguaje. La notación Somap escribe el cubo en tres cuadrículas,
            una por capa: inferior, media y superior. En cada cuadrícula, cada
            celda lleva la letra de la pieza que la ocupa.
          </p>
          <p>
            Se lee en orden: primero la capa inferior, luego la media y luego
            la superior; dentro de cada capa, de izquierda a derecha y de
            atrás hacia adelante. Con esas 27 letras, cualquiera puede
            reconstruir tu cubo exacto.
          </p>
        </div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Ejemplo guiado · Solución 001
          </p>
          <div className="mt-3">
            <SomapLayers solution={SOMA_SOLUTIONS[0]} />
          </div>
          <p className="mt-4 font-mono text-sm break-words text-indigo-950">
            AABABBLLL · PVVABVLZZ · PPTPTTZZT
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Léelo por capas: la primera fila de letras es la capa inferior, la
            segunda la media y la tercera la superior.
          </p>
        </div>
      </section>

      {/* ---------- Plantilla ---------- */}
      <section className="border-t border-slate-200 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          06 · Tu registro
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          Escribe tu solución a mano
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Descarga la plantilla, imprímela y registra cada intento con la
          notación Somap. Cuando logres armar el cubo, anota el número de
          solución que encontraste en el catálogo. La plantilla trae 5
          registros, en 2 páginas.
        </p>
        <a
          href="/materiales/cubo-soma/plantilla-somap.pdf"
          className="mt-6 inline-block cursor-pointer rounded-lg bg-indigo-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-salvia-700"
        >
          Descargar plantilla imprimible (PDF)
        </a>
      </section>

      {/* ---------- Cierre ---------- */}
      <section className="border-t border-slate-200 py-12">
        <h2 className="font-display text-3xl font-bold tracking-tight text-indigo-950">
          Ya tienes todo para empezar
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Tienes las piezas en la mano, los retos, un lenguaje para registrar
          y una plantilla para escribir. Arma el cubo, anota tu solución y
          sigue leyendo: al final de la página hay algo para comprobar lo que
          lograste.
        </p>
      </section>

      {/* ---------- Easter egg: el catálogo ---------- */}
      <section className="border-t-2 border-indigo-950 py-12">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-salvia-700">
          Lo encontraste · Al final del camino
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-indigo-950">
          El catálogo de las 240 soluciones
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          Si llegaste hasta aquí, ya leíste la historia, conociste las piezas
          e intentaste armarlo. Este catálogo no es para copiar respuestas:
          es para comprobar la solución que tú ya escribiste en tu plantilla.
          Búscala con el buscador, o recorre las 240 y encuentra la tuya.
        </p>

        <div className="mt-6">
          <SolutionFinder onFound={(n) => goTo(n)} />
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-indigo-950">
              Solución {String(selected).padStart(3, "0")} de 240
            </h3>
            <button
              type="button"
              onClick={toggleCompleted}
              aria-pressed={isCompleted}
              className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold text-white transition ${
                isCompleted ? "bg-salvia-600 hover:bg-salvia-700" : "bg-indigo-950 hover:bg-salvia-700"
              }`}
            >
              {isCompleted ? "✓ Completada" : "Marcar como completada"}
            </button>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-500">
              <span>Tu avance</span>
              <span>
                {progress} de 240 completadas
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-salvia-600 transition-all"
                style={{ width: `${(progress / 240) * 100}%` }}
              />
            </div>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              Tu avance se guarda en tu navegador.
            </p>
          </div>

          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
            <SomaViewer
              solution={solution}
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
              onClick={() => goTo(selected - 1)}
              className="cursor-pointer rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              ← Anterior
            </button>
            <button
              type="button"
              onClick={() => goTo(selected + 1)}
              className="cursor-pointer rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              Siguiente →
            </button>
            <button
              type="button"
              onClick={() => goTo(Math.floor(Math.random() * 240) + 1)}
              className="cursor-pointer rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              Aleatoria
            </button>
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
            <label className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
              Ir a la n.º
              <input
                type="number"
                min={1}
                max={240}
                value={goToNumber}
                onChange={(e) => setGoToNumber(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const n = parseInt(goToNumber, 10);
                    if (!Number.isNaN(n)) goTo(n);
                  }
                }}
                className="w-16 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-indigo-950 focus:border-salvia-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const n = parseInt(goToNumber, 10);
                  if (!Number.isNaN(n)) goTo(n);
                }}
                className="cursor-pointer text-salvia-700 hover:text-salvia-600"
              >
                Ir
              </button>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Ver capa:
            </span>
            {[
              { label: "Todas", value: null as number | null },
              { label: "Inferior", value: 0 },
              { label: "Media", value: 1 },
              { label: "Superior", value: 2 },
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
              Aislar pieza:
            </span>
            <select
              value={isolated ?? ""}
              onChange={(e) =>
                setIsolated((e.target.value as SomaPieceId) || null)
              }
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-indigo-950 focus:border-salvia-600 focus:outline-none"
            >
              <option value="">Todas</option>
              {SOMA_PIECE_IDS.map((id) => (
                <option key={id} value={id}>
                  Pieza {id}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label
              htmlFor="armado"
              className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500"
            >
              Armado pieza por pieza: {assemblyStep} de 7
            </label>
            <input
              id="armado"
              type="range"
              min={0}
              max={7}
              value={assemblyStep}
              onChange={(e) => setAssemblyStep(parseInt(e.target.value, 10))}
              className="mt-1 w-full accent-[#0D9488]"
            />
            <p className="font-mono text-[11px] text-slate-500">
              {SOMA_PIECE_IDS.slice(0, assemblyStep).join(" · ") || "Ninguna pieza todavía"}
            </p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Notación Somap de esta solución
            </p>
            <div className="mt-3">
              <SomapLayers solution={solution} />
            </div>
            <p className="mt-3 font-mono text-sm break-words text-indigo-950">
              {solution.slice(0, 9)} · {solution.slice(9, 18)} · {solution.slice(18, 27)}
            </p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Las 240 soluciones
            </p>
            <div className="mt-2 grid max-h-48 grid-cols-8 gap-1 overflow-y-auto sm:grid-cols-10 md:grid-cols-12">
              {SOMA_SOLUTIONS.map((_, i) => {
                const n = i + 1;
                const done = completed.has(n);
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => goTo(n)}
                    aria-pressed={selected === n}
                    className={`cursor-pointer rounded px-1 py-1 font-mono text-[11px] font-semibold ${
                      selected === n
                        ? "bg-indigo-950 text-white"
                        : done
                          ? "bg-salvia-50 text-salvia-700"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-indigo-950 p-6 text-white">
          <h3 className="font-display text-lg font-bold">
            ¿Quieres el Cubo Soma en tu aula?
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-indigo-50">
            Fabricado en Tarímbaro, Michoacán, en PLA con tolerancia de
            ±0.15 mm. Escríbenos y lo cotizamos para tu institución.
          </p>
          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block cursor-pointer rounded-lg bg-salvia-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-salvia-700"
          >
            Pedir pieza por WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
