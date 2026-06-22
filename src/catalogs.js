import express from "express";
import { catalogs } from "../seed/index.js";

// Sub-endpoints de catálogos estáticos (sin Mongo): replican los del mock de vue-test-bot.
// Se monta en "/api" ANTES de los routers de recursos para que "/users/status" no caiga
// en el router de "users".
export function catalogsRouter() {
  const r = express.Router();
  r.get("/users/status", (_req, res) => res.json(catalogs.userStatus));
  r.get("/orders/statues", (_req, res) => res.json(catalogs.orderStatuses)); // "statues" (sic, como el mock)
  r.get("/orders/payment-methods", (_req, res) => res.json(catalogs.paymentMethods));
  r.get("/orders/histories", (_req, res) => res.json(catalogs.orderHistories));
  r.get("/orders/analytics", (_req, res) => res.json(catalogs.orderAnalytics));
  r.get("/products/categories", (_req, res) => res.json(catalogs.categories));
  r.get("/products/colors", (_req, res) => res.json(catalogs.colors));
  r.get("/products/sizes", (_req, res) => res.json(catalogs.sizes));
  r.get("/reviews", (_req, res) => res.json(catalogs.reviews));
  return r;
}
