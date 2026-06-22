// Datos de seed = los MISMOS arrays que vue-test-bot usa en su mock (src/__mock__),
// copiados acá tal cual para garantizar paridad exacta de shapes con el front.
// Los *.js de esta carpeta son los archivos del mock vendoreados (ESM válido).
import { users, statues } from "./users.js";
import { orders, statuses, paymentMethods, orderHistories, orderAnalytics } from "./orders.js";
import products from "./products.js";
import { categories, colors, sizes } from "./product-attributes.js";
import reviews from "./reviews.js";
import invoices from "./invoices.js";

// Colecciones que viven en Mongo y se sirven con CRUD.
export const seedCollections = { users, orders, products, invoices };

// Catálogos estáticos: no van a Mongo, se sirven directo (replican los sub-endpoints del mock).
export const catalogs = {
  userStatus: statues, // el mock exporta "statues" (sic) y lo sirve en /api/users/status
  orderStatuses: statuses,
  paymentMethods,
  orderHistories,
  orderAnalytics,
  categories,
  colors,
  sizes,
  reviews,
};
