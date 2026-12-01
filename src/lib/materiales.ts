/**
 * Páginas temáticas de materiales: la extensión educativa de cada
 * recurso físico. Cada entrada es el slug del producto en el catálogo
 * -> la ruta de su página temática bajo /materiales/.
 *
 * El botón "Ver más" de la tarjeta solo aparece cuando el producto
 * tiene entrada aquí: el inventario se puede subir al catálogo sin
 * página temática, y el botón aparece solo cuando la página existe.
 * La URL de cada página es estable: a ella apunta el QR del empaque.
 */
export const MATERIAL_PAGES: Record<string, string> = {
  "cubo-soma": "/materiales/cubo-soma",
};

/** Ruta de la página temática de un producto, o null si aún no tiene. */
export function materialPageForSlug(slug: string): string | null {
  return MATERIAL_PAGES[slug] ?? null;
}
