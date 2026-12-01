"use client";

import {
  SOMA_PIECES,
  SOMA_PIECE_CELLS,
  solutionLayers,
  type SomaPieceId,
} from "@/lib/soma";

const LAYER_NAMES = ["Capa inferior", "Capa media", "Capa superior"];

/** Las tres cuadrículas Somap de una solución (inferior, media, superior). */
export function SomapLayers({
  solution,
  size = "md",
}: {
  solution: string;
  size?: "sm" | "md";
}) {
  const layers = solutionLayers(solution);
  const cell = size === "sm" ? "h-7 w-7 text-xs" : "h-9 w-9 text-sm";
  return (
    <div className="flex flex-wrap gap-4">
      {layers.map((layer, li) => (
        <div key={li}>
          <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {LAYER_NAMES[li]}
          </p>
          <div className="grid grid-cols-3 gap-0.5">
            {layer.flat().map((letter, i) => {
              const info = SOMA_PIECES[letter as SomaPieceId];
              return (
                <span
                  key={i}
                  className={`flex ${cell} items-center justify-center rounded-sm font-mono font-bold`}
                  style={{ backgroundColor: info.color, color: info.textColor }}
                  title={`Pieza ${letter}`}
                >
                  {letter}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Diagrama de una pieza: sus capas como cuadrículas 3x3. */
export function PieceDiagram({ pieceId }: { pieceId: SomaPieceId }) {
  const info = SOMA_PIECES[pieceId];
  const cellsByLayer: Record<number, Set<string>> = { 0: new Set(), 1: new Set(), 2: new Set() };
  const layers = new Set<number>();
  for (const [x, y, z] of SOMA_PIECE_CELLS[pieceId]) {
    layers.add(y);
    cellsByLayer[y].add(`${z},${x}`);
  }
  const sortedLayers = [...layers].sort((a, b) => a - b);
  return (
    <div className="flex gap-2">
      {sortedLayers.map((y) => (
        <div key={y}>
          <p className="mb-1 font-mono text-[9px] uppercase tracking-wider text-slate-400">
            {y === 0 ? "base" : `nivel ${y + 1}`}
          </p>
          <div className="grid grid-cols-3 gap-0.5">
            {Array.from({ length: 9 }, (_, i) => {
              const z = Math.floor(i / 3);
              const x = i % 3;
              const filled = cellsByLayer[y].has(`${z},${x}`);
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
      ))}
    </div>
  );
}
