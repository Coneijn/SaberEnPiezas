import { SOMA_SOLUTIONS } from "@/data/soma-solutions";

/**
 * Lógica del Cubo Soma compartida por la página de material.
 *
 * Coordenadas (x, y, z): x izquierda -> derecha, y abajo -> arriba (capa),
 * z fondo -> frente. Una solución es una cadena de 27 letras en orden de
 * lectura Somap: capa inferior, media y superior; dentro de cada capa,
 * fila z=0..2 y columna x=0..2.
 */

export type SomaPieceId = "V" | "L" | "T" | "Z" | "A" | "B" | "P";

export const SOMA_PIECE_IDS: readonly SomaPieceId[] = [
  "V",
  "L",
  "T",
  "Z",
  "A",
  "B",
  "P",
];

export interface SomaPieceInfo {
  id: SomaPieceId;
  name: string;
  cubes: number;
  color: string;
  /** Color de texto legible sobre el color de la pieza. */
  textColor: string;
  description: string;
}

/** Colores del producto físico: V roja, L naranja, T amarilla, Z verde, A azul, B morada, P rosa pastel. */
export const SOMA_PIECES: Record<SomaPieceId, SomaPieceInfo> = {
  V: {
    id: "V",
    name: "V",
    cubes: 3,
    color: "#DC2626",
    textColor: "#FFFFFF",
    description:
      "La única pieza de tres cubitos: una esquina en forma de V. Es la pieza que más esquinas puede ocupar y un buen punto de partida.",
  },
  L: {
    id: "L",
    name: "L",
    cubes: 4,
    color: "#EA580C",
    textColor: "#FFFFFF",
    description:
      "Una fila de tres cubitos con uno más debajo de un extremo. Plana, como una L.",
  },
  T: {
    id: "T",
    name: "T",
    cubes: 4,
    color: "#EAB308",
    textColor: "#334155",
    description:
      "Una fila de tres cubitos con uno más debajo del centro. Plana, como una T. En todas las soluciones ocupa siempre el mismo lugar relativo.",
  },
  Z: {
    id: "Z",
    name: "Z",
    cubes: 4,
    color: "#16A34A",
    textColor: "#FFFFFF",
    description:
      "Cuatro cubitos en zigzag, plana. Sube un escalón en el medio del recorrido.",
  },
  A: {
    id: "A",
    name: "A",
    cubes: 4,
    color: "#0284C7",
    textColor: "#FFFFFF",
    description:
      "Pieza torcida que no cabe en un plano: sube en el tercer eje. Es la imagen especular de la B; por rotación no se convierte en ella.",
  },
  B: {
    id: "B",
    name: "B",
    cubes: 4,
    color: "#7C3AED",
    textColor: "#FFFFFF",
    description:
      "Pieza torcida, imagen especular de la A. Por rotación no se convierte en ella: son quirales, como la mano izquierda y la derecha.",
  },
  P: {
    id: "P",
    name: "P",
    cubes: 4,
    color: "#F2A7BB",
    textColor: "#334155",
    description:
      "Una esquina con tres brazos, uno en cada dirección. Es la pieza rosa pastel del juego físico.",
  },
};

/** Cubitos de cada pieza en su orientación de referencia. */
export const SOMA_PIECE_CELLS: Record<SomaPieceId, readonly (readonly [number, number, number])[]> = {
  V: [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
  ],
  L: [
    [0, 0, 0],
    [1, 0, 0],
    [2, 0, 0],
    [2, 1, 0],
  ],
  T: [
    [0, 0, 0],
    [1, 0, 0],
    [2, 0, 0],
    [1, 1, 0],
  ],
  Z: [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [2, 1, 0],
  ],
  A: [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [1, 1, 1],
  ],
  B: [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [0, 1, 1],
  ],
  P: [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
};

export type Voxel = readonly [number, number, number];

/** Cubitos de cada pieza dentro de una solución (cadena de 27 letras). */
export function solutionVoxels(solution: string): Record<SomaPieceId, Voxel[]> {
  const out: Record<SomaPieceId, Voxel[]> = {
    V: [],
    L: [],
    T: [],
    Z: [],
    A: [],
    B: [],
    P: [],
  };
  for (let i = 0; i < 27; i++) {
    const letter = solution[i] as SomaPieceId;
    const y = Math.floor(i / 9);
    const rest = i % 9;
    const z = Math.floor(rest / 3);
    const x = rest % 3;
    out[letter].push([x, y, z]);
  }
  return out;
}

/** Las tres capas (inferior, media, superior) de una solución, cada una 3x3. */
export function solutionLayers(solution: string): string[][][] {
  const layers: string[][][] = [];
  for (let y = 0; y < 3; y++) {
    const layer: string[][] = [];
    for (let z = 0; z < 3; z++) {
      const row: string[] = [];
      for (let x = 0; x < 3; x++) {
        row.push(solution[y * 9 + z * 3 + x]);
      }
      layer.push(row);
    }
    layers.push(layer);
  }
  return layers;
}

const MIRROR_SWAP: Record<string, string> = {
  A: "B",
  B: "A",
  V: "V",
  L: "L",
  T: "T",
  Z: "Z",
  P: "P",
};

function permutations<T>(arr: readonly T[]): T[][] {
  if (arr.length === 0) return [[]];
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const p of permutations(rest)) out.push([arr[i], ...p]);
  }
  return out;
}

interface Symmetry {
  perm: number[];
  signs: number[];
  det: number;
}

function allSymmetries(): Symmetry[] {
  const syms: Symmetry[] = [];
  for (const perm of permutations([0, 1, 2])) {
    for (const signs of [
      [1, 1, 1],
      [1, 1, -1],
      [1, -1, 1],
      [1, -1, -1],
      [-1, 1, 1],
      [-1, 1, -1],
      [-1, -1, 1],
      [-1, -1, -1],
    ]) {
      let inversions = 0;
      for (let i = 0; i < 3; i++)
        for (let j = i + 1; j < 3; j++) if (perm[i] > perm[j]) inversions++;
      const det = (inversions % 2 === 0 ? 1 : -1) * signs[0] * signs[1] * signs[2];
      syms.push({ perm, signs, det });
    }
  }
  return syms;
}

const SYMMETRIES = allSymmetries();

/** Clave canónica de una rejilla de 27 letras: la menor bajo las 48 simetrías del cubo. */
export function canonicalKey(grid: string): string {
  let best: string | null = null;
  for (const { perm, signs, det } of SYMMETRIES) {
    const out: string[] = new Array(27);
    for (let i = 0; i < 27; i++) {
      const y = Math.floor(i / 9);
      const rest = i % 9;
      const z = Math.floor(rest / 3);
      const x = rest % 3;
      const cell = [x, y, z];
      const rel = cell.map((c) => c - 1);
      const moved = [0, 1, 2].map((k) => signs[k] * rel[perm[k]] + 1);
      const j = moved[1] * 9 + moved[2] * 3 + moved[0];
      let letter = grid[i];
      if (det === -1) letter = MIRROR_SWAP[letter];
      out[j] = letter;
    }
    const key = out.join("");
    if (best === null || key < best) best = key;
  }
  return best as string;
}

const CANONICAL_INDEX = new Map<string, number>(
  SOMA_SOLUTIONS.map((s, i) => [s, i]),
);

/**
 * Busca una rejilla de 27 letras en el catálogo. Reconoce la solución
 * aunque venga girada o en espejo respecto al catálogo.
 * Devuelve el número de solución (1..240) o null si no es una solución.
 */
export function findSolution(grid: string): number | null {
  if (grid.length !== 27) return null;
  const idx = CANONICAL_INDEX.get(canonicalKey(grid));
  return idx === undefined ? null : idx + 1;
}

/** Extrae las 27 letras de una notación Somap escrita (se ignoran espacios, saltos y guiones). */
export function parseSomapNotation(text: string): string | null {
  const letters = text
    .toUpperCase()
    .split("")
    .filter((c) => "VLTZABP".includes(c));
  if (letters.length !== 27) return null;
  return letters.join("");
}

/** Recuento de cubitos por pieza en una rejilla (para la validación en vivo del buscador). */
export function pieceCounts(grid: (string | null)[]): Record<SomaPieceId, number> {
  const counts: Record<SomaPieceId, number> = {
    V: 0,
    L: 0,
    T: 0,
    Z: 0,
    A: 0,
    B: 0,
    P: 0,
  };
  for (const c of grid) {
    if (c) counts[c as SomaPieceId]++;
  }
  return counts;
}
