"use client";

import {
  BINOMIO_TYPES,
  BINOMIO_TYPES_INFO,
  binomioLayerBlocks,
  type BinomioPieceType,
} from "@/lib/binomio";

const LAYER_NAMES = ["Capa inferior · y de 0 a 3 cm", "Capa superior · y de 3 a 5 cm"];

const COS30 = Math.cos(Math.PI / 6); // 0,866
const SIN30 = 0.5;

/** Proyección isométrica: (x, y, z) en cm -> (px, py) en la pantalla. */
function iso(x: number, y: number, z: number, s: number): [number, number] {
  return [(x - z) * COS30 * s, (x + z) * SIN30 * s - y * s];
}

function pts(points: [number, number][]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

/** Oscurece un color #RRGGBB multiplicando sus canales por f (0..1). */
function shade(hex: string, f: number): string {
  const r = Math.round(parseInt(hex.slice(1, 3), 16) * f);
  const g = Math.round(parseInt(hex.slice(3, 5), 16) * f);
  const b = Math.round(parseInt(hex.slice(5, 7), 16) * f);
  return `rgb(${r}, ${g}, ${b})`;
}

interface IsoSolidProps {
  /** Huella en planta: [x0, z0, x1, z1] en cm. */
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** Altura del sólido en cm. */
  h: number;
  /** px por cm. */
  s: number;
  color: string;
  /** Etiqueta sobre la cara superior (el término). */
  term: string;
  textColor: string;
  fontSize: number;
}

/**
 * Un sólido dibujado en isométrico: cara superior con el color del tipo,
 * cara izquierda oscurecida y cara derecha más oscura, con el término
 * sobre la cara superior. Es la misma presentación que usan las tarjetas
 * de piezas y el visor 3D: rectángulos, prismas y cubos.
 */
function IsoSolid({
  x0,
  z0,
  x1,
  z1,
  h,
  s,
  color,
  term,
  textColor,
  fontSize,
}: IsoSolidProps) {
  const top = pts([
    iso(x0, h, z0, s),
    iso(x1, h, z0, s),
    iso(x1, h, z1, s),
    iso(x0, h, z1, s),
  ]);
  const right = pts([
    iso(x1, 0, z0, s),
    iso(x1, 0, z1, s),
    iso(x1, h, z1, s),
    iso(x1, h, z0, s),
  ]);
  const left = pts([
    iso(x0, 0, z1, s),
    iso(x1, 0, z1, s),
    iso(x1, h, z1, s),
    iso(x0, h, z1, s),
  ]);
  const [lx, ly] = iso((x0 + x1) / 2, h, (z0 + z1) / 2, s);
  return (
    <g>
      <polygon points={right} fill={shade(color, 0.55)} />
      <polygon points={left} fill={shade(color, 0.75)} />
      <polygon points={top} fill={color} stroke="#FFFFFF" strokeWidth={1} />
      <text
        x={lx}
        y={ly}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fill={textColor}
        fontFamily="monospace"
      >
        {term}
      </text>
    </g>
  );
}

/**
 * Las dos capas del cubo armado en isométrico: cada capa completa, con sus
 * piezas dibujadas como los sólidos que son — cubo o prisma — con sus tres
 * caras sombreadas en el color de su tipo, sus proporciones reales de
 * planta y su término sobre la cara superior. Es la notación de registro
 * de la página: se lee primero la capa inferior y luego la superior, y con
 * ese dibujo cualquiera puede reconstruir el cubo exacto.
 */
export function BinomioLayers() {
  const s = 17; // px por cm
  return (
    <div className="flex flex-wrap gap-8">
      {([0, 1] as const).map((layer) => {
        const blocks = binomioLayerBlocks(layer);
        const h = blocks[0]?.height ?? 0;
        const w = 10 * COS30 * s + 16;
        const height = 5 * s + h * s + 16;
        const offsetX = 5 * COS30 * s + 8;
        const offsetY = h * s + 8;
        return (
          <div key={layer}>
            <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {LAYER_NAMES[layer]}
            </p>
            <svg
              viewBox={`0 0 ${w.toFixed(1)} ${height.toFixed(1)}`}
              className="h-auto w-full max-w-[260px]"
              role="img"
              aria-label={`${LAYER_NAMES[layer]}: ${blocks.map((b) => BINOMIO_TYPES_INFO[b.type].term).join(", ")}`}
            >
              <g transform={`translate(${offsetX.toFixed(1)}, ${offsetY.toFixed(1)})`}>
                {blocks.map((b, i) => {
                  const info = BINOMIO_TYPES_INFO[b.type];
                  return (
                    <IsoSolid
                      key={i}
                      x0={b.x0}
                      z0={b.z0}
                      x1={b.x1}
                      z1={b.z1}
                      h={b.height}
                      s={s}
                      color={info.color}
                      term={info.term}
                      textColor={info.textColor}
                      fontSize={13}
                    />
                  );
                })}
              </g>
            </svg>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Diagrama de un tipo de pieza: el sólido en isométrico, con sus tres
 * caras sombreadas en el color de su tipo, el término sobre la cara
 * superior y sus medidas en cm.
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
  const s = 22; // px por cm
  const w = (sx + sz) * COS30 * s + 16;
  const height = (sx + sz) * SIN30 * s + sy * s + 16;
  const offsetX = sz * COS30 * s + 8;
  const offsetY = sy * s + 8;
  return (
    <div>
      <svg
        viewBox={`0 0 ${w.toFixed(1)} ${height.toFixed(1)}`}
        className="h-auto w-full max-w-[220px]"
        role="img"
        aria-label={`${info.term} · ${info.solid} de ${info.measures}`}
      >
        <g transform={`translate(${offsetX.toFixed(1)}, ${offsetY.toFixed(1)})`}>
          <IsoSolid
            x0={0}
            z0={0}
            x1={sx}
            z1={sz}
            h={sy}
            s={s}
            color={info.color}
            term={info.term}
            textColor={info.textColor}
            fontSize={16}
          />
        </g>
      </svg>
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
