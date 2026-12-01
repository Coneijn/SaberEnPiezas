export interface ProductItem {
    id?: string;
    sku: string;
    title: string;
    slug: string;
    material: string;
    stage: string;
    description: string;
    price: number;
    imageUrl?: string | null;
    /**
     * Slug de la página temática del producto bajo /materiales/
     * (por ejemplo "cubo-soma"). null cuando el producto aún no
     * tiene página temática: la tarjeta no muestra "Ver más".
     */
    materialSlug?: string | null;
    inventory?: {
      stockOnHand: number;
      stockReserved: number;
    } | null;
  }