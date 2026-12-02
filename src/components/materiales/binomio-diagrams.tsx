"use client";

import {
  BINOMIO_TYPES,
  BINOMIO_TYPES_INFO,
  binomioLayerGrids,
  type BinomioPieceType,
} from "@/lib/binomio";

const LAYER_NAMES = ["Capa inferior · y de 0 a 3 cm", "Capa superior · y de 3 a 5 cm"];

/**
 * Las dos capas del cubo armado en vista de planta: cuadrículas de 5 × 5
 * con el tipo de pieza que ocupa cada celda. Es la notación de registro
 * de la página: se lee primero la capa inferior y luego la superior.
 */
export function BinomioLayers() {
  const grids = binomioLayerGrids();
  return (
    <div className="flex flex-wrap gap-6">
      {grids.map((grid, li) => (
        <div key={li}>
          <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {LAYER_NAMES[li]}
          </p>
          <div className="grid grid-cols-5 gap-0.5">
            {grid.flat().map((type, i) => {
              const info = BINOMIO_TYPES_INFO[type];
              return (
                <span
                  key={i}
                  className="flex h-8 w-8 items-center justify-center rounded-sm font-mono text-xs font-bold"
                  style={{ backgroundColor: info.color, color: info.textColor }}
                  title={`${info.term} · ${info.solid}`}
                >
                  {info.term}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Diagrama de un tipo de pieza: su vista de planta (x, z) y su vista
 * frontal (x, y), con las medidas en cm.
 */
export function BinomioPieceDiagram({ type }: { type: BinomioPieceType }) {
  const info = BINOMIO_TYPES_INFO[type];
  // Medidas del sólido: [x, y, z] en cm.
  const dims: Record<BinomioPieceType, [number, number, number]> = {
    a3: [3, 3, 3],
    a2b: [3, 3, 2],
    ab2: [3, 2, 2],
    b3: [2, 2, 2],
  };
  const [sx, sy, sz] = dims[type];
  const planCells: string[] = [];
  for (let z = 0; z < sz; z++)
    for (let x = 0; x < sx; x++) planCells.push(`${z},${x}`);
  const frontCells: string[] = [];
  for (let y = 0; y < sy; y++)
    for (let x = 0; x < sx; x++) frontCells.push(`${y},${x}`);

  const renderGrid = (cells: string[], cols: number, rows: number, label: string) => (
    <div>
      <p className="mb-1 font-mono text-[9px] uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <div
        className="grid gap-0.5"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: cols * rows }, (_, i) => {
          const filled = cells.includes(
            `${Math.floor(i / cols)},${i % cols}`,
          );
          return (
            <span
              key={i}
              className="flex h-5 w-5 items-center justify-center rounded-[3px] border border-slate-200"
              style={filled ? { backgroundColor: info.color } : { backgroundColor: "#F8FAFC" }}
            />
          );
        })}
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex gap-4">
        {renderGrid(planCells, sx, sz, "Planta · x, z")}
        {renderGrid(frontCells, sx, sy, "Frente · x, y")}
      </div>
      <p className="mt-2 font-mono text-[11px] text-slate-500">{info.measures}</p>
    </div>
  );
}

/** Leyenda de los 4 tipos de pieza, con su color ilustrativo. */
export function BinomioLegend() {
  return (
    <div className="flex flex-wrap gap-2">
      {BINOMIO_TYPES.map((type) => {
        const info = BINOMIO_TYPES_INFO[type];
        return (
          <span
            key={type}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs font-semibold text-slate-700"
          >
            <span
              className="h-3 w-3 rounded-sm"
              style={{ backgroundColor: info.color }}
            />
            {info.term} · {info.solid}
          </span>
        );
      })}
    </div>
  );
}
