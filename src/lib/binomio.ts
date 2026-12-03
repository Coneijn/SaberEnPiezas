/**
 * Lógica del Cubo del Binomio compartida por la página de material.
 *
 * El cubo armado mide 5 cm por lado, con a = 3 cm y b = 2 cm (a + b = 5).
 * Esta interpretación de "5 cm por lado" está pendiente de confirmación
 * por Alexis; si cambia, cambian a y b en un solo lugar: aquí.
 *
 * Coordenadas (x, y, z) en cm, con el origen en el centro del cubo
 * armado: x izquierda -> derecha, y abajo -> arriba, z fondo -> frente.
 * El cubo armado ocupa x, y, z en [-2.5, 2.5].
 *
 * Descomposición de (a + b)³ en 8 bloques:
 * - a³: 1 cubo de 3 x 3 x 3 (x, y, z en [0, 3))
 * - a²b: 3 prismas de 3 x 3 x 2 (dos ejes miden a, uno mide b)
 * - ab²: 3 prismas de 3 x 2 x 2 (un eje mide a, dos miden b)
 * - b³: 1 cubo de 2 x 2 x 2 (x, y, z en [3, 5))
 */

export const BINOMIO_A = 3; // cm
export const BINOMIO_B = 2; // cm
export const BINOMIO_LADO = BINOMIO_A + BINOMIO_B; // 5 cm

export type BinomioPieceType = "a3" | "a2b" | "ab2" | "b3";

export const BINOMIO_TYPES: readonly BinomioPieceType[] = [
  "a3",
  "a2b",
  "ab2",
  "b3",
];

export interface BinomioTypeInfo {
  type: BinomioPieceType;
  /** Término de la expansión. */
  term: string;
  /** Nombre del sólido. */
  solid: string;
  /** Medidas en cm, como "3 × 3 × 3". */
  measures: string;
  /** Cuántas piezas de este tipo trae el kit. */
  count: number;
  /** Volumen de una pieza en cm³. */
  volume: number;
  /** Color ilustrativo por tipo (los colores físicos varían por lote). */
  color: string;
  /** Color de texto legible sobre el color del tipo. */
  textColor: string;
  description: string;
}

/**
 * Colores ilustrativos por tipo, como en el mockup aprobado: a³ rojo,
 * a²b naranja, ab² verde, b³ azul. NO son los colores fijos del producto
 * físico: los colores varían por lote y lo que siempre se respeta es un
 * color por tipo de pieza.
 */
export const BINOMIO_TYPES_INFO: Record<BinomioPieceType, BinomioTypeInfo> = {
  a3: {
    type: "a3",
    term: "a³",
    solid: "Cubo de lado a",
    measures: "3 × 3 × 3 cm",
    count: 1,
    volume: 27,
    color: "#DC2626",
    textColor: "#FFFFFF",
    description:
      "El cubo grande: 3 cm por lado. Es el término a³, el cubo de a. Ocupa una esquina del cubo armado y es la pieza que manda en su capa.",
  },
  a2b: {
    type: "a2b",
    term: "a²b",
    solid: "Prisma de a × a × b",
    measures: "3 × 3 × 2 cm",
    count: 3,
    volume: 18,
    description:
      "Prisma de 3 × 3 × 2 cm. Cada uno es un término a²b: dos lados miden a y uno mide b. Hay tres iguales entre sí.",
    color: "#EA580C",
    textColor: "#FFFFFF",
  },
  ab2: {
    type: "ab2",
    term: "ab²",
    solid: "Prisma de a × b × b",
    measures: "3 × 2 × 2 cm",
    count: 3,
    volume: 12,
    color: "#16A34A",
    textColor: "#FFFFFF",
    description:
      "Prisma de 3 × 2 × 2 cm. Cada uno es un término ab²: un lado mide a y dos miden b. Hay tres iguales entre sí.",
  },
  b3: {
    type: "b3",
    term: "b³",
    solid: "Cubo de lado b",
    measures: "2 × 2 × 2 cm",
    count: 1,
    volume: 8,
    color: "#0284C7",
    textColor: "#FFFFFF",
    description:
      "El cubo pequeño: 2 cm por lado. Es el término b³, el cubo de b. Ocupa la esquina opuesta a la del cubo grande, en la diagonal.",
  },
};

/** Un bloque del cubo armado: intervalo [min, max) en cada eje, en cm. */
export interface BinomioBlock {
  /** Índice de la pieza dentro del armado (0..7). */
  index: number;
  type: BinomioPieceType;
  /** [xMin, yMin, zMin] en cm, con el origen en la esquina del cubo. */
  min: readonly [number, number, number];
  /** [xMax, yMax, zMax] en cm. */
  max: readonly [number, number, number];
}

/** Los 8 bloques del cubo armado, en orden de armado. */
export const BINOMIO_BLOCKS: readonly BinomioBlock[] = [
  { index: 0, type: "a3", min: [0, 0, 0], max: [3, 3, 3] },
  { index: 1, type: "a2b", min: [3, 0, 0], max: [5, 3, 3] },
  { index: 2, type: "a2b", min: [0, 3, 0], max: [3, 5, 3] },
  { index: 3, type: "a2b", min: [0, 0, 3], max: [3, 3, 5] },
  { index: 4, type: "ab2", min: [0, 3, 3], max: [3, 5, 5] },
  { index: 5, type: "ab2", min: [3, 0, 3], max: [5, 3, 5] },
  { index: 6, type: "ab2", min: [3, 3, 0], max: [5, 5, 3] },
  { index: 7, type: "b3", min: [3, 3, 3], max: [5, 5, 5] },
];

/** Capa de un bloque: 0 inferior (y en [0, 3)), 1 superior (y en [3, 5)). */
export function blockLayer(block: BinomioBlock): 0 | 1 {
  return block.min[1] >= BINOMIO_A ? 1 : 0;
}

/** Un bloque de una capa, listo para dibujarlo como sólido isométrico. */
export interface BinomioLayerBlock {
  type: BinomioPieceType;
  /** Huella en planta: [x0, z0, x1, z1] en cm. */
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** Altura de la capa en cm: a (3) en la inferior, b (2) en la superior. */
  height: number;
}

/**
 * Los bloques de una capa del cubo armado, en el orden en que se dibujan
 * (de atrás hacia adelante). La capa inferior (altura a) trae a³ + 2× a²b
 * + 1× ab²; la superior (altura b) trae 1× a²b + 2× ab² + b³. Es la
 * notación de registro de la página: cada bloque se dibuja como el sólido
 * que es — cubo o prisma.
 */
export function binomioLayerBlocks(layer: 0 | 1): BinomioLayerBlock[] {
  return BINOMIO_BLOCKS.filter((b) => blockLayer(b) === layer)
    .map((b) => ({
      type: b.type,
      x0: b.min[0],
      z0: b.min[2],
      x1: b.max[0],
      z1: b.max[2],
      height: b.max[1] - b.min[1],
    }))
    .sort((p, q) => p.x0 + p.z0 - (q.x0 + q.z0));
}

/** Volumen total del cubo armado con unos conteos dados por tipo. */
export function binomioVolume(counts: Record<BinomioPieceType, number>): number {
  return (
    counts.a3 * BINOMIO_TYPES_INFO.a3.volume +
    counts.a2b * BINOMIO_TYPES_INFO.a2b.volume +
    counts.ab2 * BINOMIO_TYPES_INFO.ab2.volume +
    counts.b3 * BINOMIO_TYPES_INFO.b3.volume
  );
}

/** Volumen del cubo armado: (a + b)³ = 5³ = 125 cm³. */
export const BINOMIO_TOTAL_VOLUME = BINOMIO_LADO ** 3; // 125

/** Conteos correctos: 1 cubo a³, 3 prismas a²b, 3 prismas ab², 1 cubo b³. */
export const BINOMIO_EXPECTED_COUNTS: Record<BinomioPieceType, number> = {
  a3: 1,
  a2b: 3,
  ab2: 3,
  b3: 1,
};
