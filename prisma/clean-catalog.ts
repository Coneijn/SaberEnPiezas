/**
 * Limpieza del catálogo en PRODUCCIÓN — Saber En Piezas.
 *
 * Borra TODOS los productos y TODOS los pedidos (incluidas sus filas
 * dependientes: items, pagos, guías, reservas, garantías, tickets y
 * encuestas ligadas a esos pedidos). NO carga ningún catálogo nuevo
 * y NO borra clientes.
 *
 * Es destructivo e irreversible. Haz un respaldo de la base de
 * producción antes de correrlo.
 *
 * Uso (desde la raíz del repo, con el .env de producción):
 *   npx tsx prisma/clean-catalog.ts --confirm
 *
 * Sin --confirm solo muestra los conteos y no borra nada.
 * NO corras `npx prisma db seed` después: seed.ts recrea los
 * 5 productos del catálogo anterior.
 */
import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function counts() {
  const [products, orders, orderItems, reservations] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.orderItem.count(),
    prisma.stockReservation.count(),
  ]);
  return { products, orders, orderItems, reservations };
}

async function main() {
  const confirmed = process.argv.includes("--confirm");
  const before = await counts();
  console.log("Antes de la limpieza:", before);

  if (before.products === 0 && before.orders === 0) {
    console.log("No hay productos ni pedidos que borrar. Nada que hacer.");
    return;
  }

  if (!confirmed) {
    console.log(
      "Modo simulación: no se borró nada. Para ejecutar la limpieza, corre:\n  npx tsx prisma/clean-catalog.ts --confirm"
    );
    return;
  }

  await prisma.$transaction(async (tx) => {
    // 1. Dependientes de los pedidos (primero los que apuntan a tickets/pedidos).
    await tx.warrantyClaim.deleteMany({});
    await tx.ticketNote.deleteMany({
      where: { ticket: { orderId: { not: null } } },
    });
    await tx.supportTicket.deleteMany({ where: { orderId: { not: null } } });
    await tx.cxSurvey.deleteMany({});
    await tx.paymentTransaction.deleteMany({});
    await tx.orderShipment.deleteMany({});
    await tx.stockReservation.deleteMany({ where: { orderId: { not: null } } });
    await tx.orderItem.deleteMany({});
    await tx.order.deleteMany({});

    // 2. Dependientes de los productos.
    await tx.stockReservation.deleteMany({});
    await tx.productInventory.deleteMany({});
    await tx.product.deleteMany({});
  });

  const after = await counts();
  console.log("Después de la limpieza:", after);
  console.log("Limpieza completada. Catálogo y pedidos en cero.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
