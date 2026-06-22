import express from "express";
import cors from "cors";
import { resourceRouter, RESOURCES } from "./resources.js";
import { catalogsRouter } from "./catalogs.js";

// Construye la app Express (sin conectar a Mongo ni escuchar): separado de server.js
// para poder testear los endpoints con una DB falsa.
export function buildApp() {
  const app = express();
  app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
  app.use(express.json());

  app.get("/healthz", (_req, res) => res.json({ status: "ok", service: "api-test-bot" }));

  // Catálogos primero (rutas específicas), luego cada recurso en /api/<recurso>.
  app.use("/api", catalogsRouter());
  for (const [name, cfg] of Object.entries(RESOURCES)) {
    app.use(`/api/${name}`, resourceRouter(name, cfg));
  }
  return app;
}
