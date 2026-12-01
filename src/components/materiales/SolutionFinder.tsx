"use client";

import { useMemo, useState } from "react";
import {
  SOMA_PIECES,
  SOMA_PIECE_IDS,
  findSolution,
  parseSomapNotation,
  pieceCounts,
  type SomaPieceId,
} from "@/lib/soma";

const LAYER_NAMES = ["Capa inferior", "Capa media", "Capa superior"];

/**
 * Buscador de soluciones. Dos formas de buscar la solución que el alumno
 * ya escribió a mano en su plantilla:
 *  1. Escribir la notación Somap (27 letras, por capas).
 *  2. Rellenar las tres cuadrículas 3x3 celda por celda.
 * Reconoce la solución aunque venga girada o en espejo. No muestra
 * soluciones sin que el alumno escriba primero la suya.
 */
export function SolutionFinder({
  onFound,
}: {
  /** Se llama con el número de solución (1..240) cuando se encuentra. */
  onFound: (solutionNumber: number) => void;
}) {
  const [tab, setTab] = useState<"texto" | "cuadricula">("texto");
  const [text, setText] = useState("");
  const [grid, setGrid] = useState<(SomaPieceId | null)[]>(
    () => Array(27).fill(null),
  );
  const [palette, setPalette] = useState<SomaPieceId>("V");
  const [message, setMessage] = useState<string | null>(null);
  const [foundNumber, setFoundNumber] = useState<number | null>(null);

  const counts = useMemo(() => pieceCounts(grid), [grid]);
  const filled = grid.filter(Boolean).length;

  const reportFound = (n: number) => {
    setFoundNumber(n);
    setMessage(`Tu solución es la número ${n} del catálogo.`);
    onFound(n);
  };

  const searchText = () => {
    const parsed = parseSomapNotation(text);
    if (!parsed) {
      setFoundNumber(null);
      setMessage(
        "Escribe las 27 letras de tu solución (V, L, T, Z, A, B, P), en el orden de las capas: inferior, media y superior.",
      );
      return;
    }
    const n = findSolution(parsed);
    if (n === null) {
      setFoundNumber(null);
      setMessage(
        "Esa combinación no forma un cubo completo. Revisa tu plantilla: cada pieza debe encajar sin huecos ni solapes.",
      );
      return;
    }
    reportFound(n);
  };

  const searchGrid = () => {
    if (filled !== 27) {
      setFoundNumber(null);
      setMessage(`Te faltan ${27 - filled} celdas por rellenar.`);
      return;
    }
    const expected: Record<SomaPieceId, number> = {
      V: 3,
      L: 4,
      T: 4,
      Z: 4,
      A: 4,
      B: 4,
      P: 4,
    };
    for (const id of SOMA_PIECE_IDS) {
      if (counts[id] !== expected[id]) {
        setFoundNumber(null);
        setMessage(
          `La pieza ${id} debe ocupar ${expected[id]} cubitos y lleva ${counts[id]}. Revisa tu plantilla.`,
        );
        return;
      }
    }
    const n = findSolution(grid.map((c) => c ?? "V").join(""));
    if (n === null) {
      setFoundNumber(null);
      setMessage(
        "Esa combinación no forma un cubo completo. Revisa tu plantilla: cada pieza debe encajar sin huecos ni solapes.",
      );
      return;
    }
    reportFound(n);
  };

  const toggleCell = (i: number) => {
    setGrid((g) => {
      const next = [...g];
      next[i] = next[i] === palette ? null : palette;
      return next;
    });
    setMessage(null);
    setFoundNumber(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <h3 className="font-display text-lg font-bold text-indigo-950">
        Buscador de soluciones
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        Escribe aquí la solución que ya armaste y registraste en tu plantilla.
        El buscador te dice qué número es en el catálogo.
      </p>

      <div className="mt-4 flex gap-2" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "texto"}
          onClick={() => setTab("texto")}
          className={`rounded-lg px-3 py-2 text-xs font-semibold ${
            tab === "texto"
              ? "bg-indigo-950 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Escribir la notación
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "cuadricula"}
          onClick={() => setTab("cuadricula")}
          className={`rounded-lg px-3 py-2 text-xs font-semibold ${
            tab === "cuadricula"
              ? "bg-indigo-950 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Rellenar las cuadrículas
        </button>
      </div>

      {tab === "texto" ? (
        <div className="mt-4">
          <label
            htmlFor="somap-texto"
            className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500"
          >
            Tu notación Somap (27 letras)
          </label>
          <textarea
            id="somap-texto"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setMessage(null);
              setFoundNumber(null);
            }}
            rows={3}
            placeholder={"Ejemplo (solución 001):\nAABABBLLL PVVABVLZZ PPTPTTZZT"}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-sm text-indigo-950 focus:border-salvia-600 focus:outline-none"
          />
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            En el orden de lectura: capa inferior, media y superior; en cada
            capa, de izquierda a derecha y de atrás hacia adelante.
          </p>
          <button
            type="button"
            onClick={searchText}
            className="mt-3 cursor-pointer rounded-lg bg-salvia-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-salvia-700"
          >
            Buscar mi solución
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
            1. Elige una pieza y 2. toca las celdas
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SOMA_PIECE_IDS.map((id) => {
              const info = SOMA_PIECES[id];
              const done = counts[id] === info.cubes;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPalette(id)}
                  aria-pressed={palette === id}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold ${
                    palette === id
                      ? "border-indigo-950 ring-2 ring-indigo-950/30"
                      : "border-slate-200"
                  }`}
                  style={{ backgroundColor: info.color, color: info.textColor }}
                >
                  {id} · {counts[id]}/{info.cubes}
                  {done ? " ✓" : ""}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-4">
            {LAYER_NAMES.map((name, li) => (
              <div key={li}>
                <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {name}
                </p>
                <div className="grid grid-cols-3 gap-0.5">
                  {Array.from({ length: 9 }, (_, i) => {
                    const idx = li * 9 + i;
                    const letter = grid[idx];
                    const info = letter ? SOMA_PIECES[letter] : null;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleCell(idx)}
                        aria-label={`${name}, celda ${i + 1}`}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-slate-300 font-mono text-sm font-bold transition hover:border-indigo-950"
                        style={
                          info
                            ? { backgroundColor: info.color, color: info.textColor }
                            : { backgroundColor: "#F8FAFC", color: "#94A3B8" }
                        }
                      >
                        {letter ?? "·"}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-500">
            {filled} de 27 celdas rellenadas.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={searchGrid}
              className="cursor-pointer rounded-lg bg-salvia-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-salvia-700"
            >
              Buscar mi solución
            </button>
            <button
              type="button"
              onClick={() => {
                setGrid(Array(27).fill(null));
                setMessage(null);
                setFoundNumber(null);
              }}
              className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-200"
            >
              Limpiar
            </button>
          </div>
        </div>
      )}

      {message && (
        <p
          role="status"
          className={`mt-4 rounded-lg px-3 py-2 text-sm font-medium ${
            foundNumber !== null
              ? "bg-salvia-50 text-salvia-700"
              : "bg-ambar-50 text-ambar-700"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
