import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Respaldo para la subida de imágenes: el límite por defecto de las
    // server actions es 1 MB. La compresión en el cliente ya deja las
    // imágenes por debajo de eso; este límite solo cubre el caso en que
    // la compresión falle y se suba el archivo original (máx. 5 MB,
    // igual que la validación en uploadProductImageAction).
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
