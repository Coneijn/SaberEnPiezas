/**
 * Páginas temáticas de materiales: la extensión educativa de cada
 * recurso físico. Cada entrada es el slug de la página temática bajo
 * /materiales/ -> la ruta de su página.
 *
 * La asignación de la página a un producto NO depende del slug del
 * producto en el catálogo: se guarda por producto en la base de datos
 * (campo `materialSlug`, editable desde el modal de edición del admin).
 * El botón "Ver más" de la tarjeta solo aparece cuando el producto
 * tiene una página asignada: el inventario se puede subir al catálogo
 * sin página temática, y el botón aparece solo cuando la página existe
 * y está asignada. La URL de cada página es estable: a ella apunta el
 * QR del empaque.
 *
 * Compatibilidad: si un producto aún no tiene `materialSlug` guardado,
 * se usa como respaldo el slug del producto cuando coincide con una
 * entrada de este registro (ver `materialPageForSlug`). El valor
 * guardado en la base de datos siempre tiene prioridad.
 */
export const MATERIAL_PAGES: Record<string, string> = {
  "cubo-soma": "/materiales/cubo-soma",
  "cubo-del-binomio": "/materiales/cubo-del-binomio",
};

/** Etiquetas legibles de cada página temática, para el admin. */
export const MATERIAL_PAGE_LABELS: Record<string, string> = {
  "cubo-soma": "Cubo Soma",
  "cubo-del-binomio": "Cubo del Binomio",
};

/** Páginas temáticas disponibles, para el desplegable del admin. */
export const MATERIAL_PAGE_OPTIONS: { slug: string; label: string; path: string }[] =
  Object.entries(MATERIAL_PAGES).map(([slug, path]) => ({
    slug,
    label: MATERIAL_PAGE_LABELS[slug] ?? slug,
    path,
  }));

/** true solo si el slug corresponde a una página temática existente. */
export function isValidMaterialSlug(slug: string): boolean {
  return slug in MATERIAL_PAGES;
}

/**
 * Ruta de la página temática de un producto por su slug de catálogo,
 * o null si no coincide con ninguna entrada. Solo es el respaldo para
 * productos sin `materialSlug` guardado; no es la asignación principal.
 */
export function materialPageForSlug(slug: string): string | null {
  return MATERIAL_PAGES[slug] ?? null;
}
