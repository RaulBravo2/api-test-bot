// Test de integración con una Mongo FALSA en memoria (sin DB real ni descargas).
// Siembra, levanta la app Express y pega a los endpoints como lo haría el front.
// Correr: node test/integration.test.mjs
import assert from "node:assert";
import { setDb } from "../src/db.js";
import { seedIfEmpty } from "../src/seed.js";
import { buildApp } from "../src/app.js";

// ── Colección falsa: implementa solo lo que usa el código ──
function makeCollection() {
  const docs = [];
  const match = (filter) => (doc) =>
    Object.entries(filter).every(([k, v]) =>
      v && typeof v === "object" && Array.isArray(v.$in) ? v.$in.includes(doc[k]) : doc[k] === v
    );
  const project = (doc, p) => {
    if (!doc) return doc;
    if (!p) return { ...doc };
    const inc = Object.keys(p).filter((k) => p[k] === 1);
    if (inc.length) { const o = {}; for (const k of inc) o[k] = doc[k]; return o; }
    const o = { ...doc }; for (const k of Object.keys(p)) if (p[k] === 0) delete o[k]; return o;
  };
  return {
    async countDocuments() { return docs.length; },
    async insertMany(arr) { arr.forEach((d, i) => docs.push({ ...d, _id: "m" + i })); return { insertedCount: arr.length }; },
    async insertOne(d) { docs.push({ ...d, _id: "x" + docs.length }); return { acknowledged: true }; },
    find(filter = {}, opts = {}) {
      const res = docs.filter(match(filter)).map((d) => project(d, opts.projection));
      return { toArray: async () => res, sort() { return this; }, limit() { return this; } };
    },
    async findOne(filter, opts = {}) { const d = docs.find(match(filter)); return d ? project(d, opts.projection) : null; },
    async replaceOne(filter, doc) { const i = docs.findIndex(match(filter)); if (i >= 0) docs[i] = { ...doc, _id: docs[i]._id }; return { modifiedCount: i >= 0 ? 1 : 0 }; },
    async deleteOne(filter) { const i = docs.findIndex(match(filter)); if (i >= 0) docs.splice(i, 1); return { deletedCount: i >= 0 ? 1 : 0 }; },
  };
}
const cols = {};
setDb({ collection: (n) => (cols[n] ||= makeCollection()) });

let passed = 0;
const ok = (c, m) => { assert.ok(c, m); passed++; };

// 1) Seed idempotente.
const report = await seedIfEmpty();
ok(String(report.users).startsWith("seeded"), "seed corrió en users");
const report2 = await seedIfEmpty();
ok(String(report2.users).startsWith("skip"), "seed no duplica (idempotente)");

// 2) Levantar la app en puerto efímero.
const server = buildApp().listen(0);
await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}`;
const get = async (p) => { const r = await fetch(base + p); return { status: r.status, body: await r.json() }; };

try {
  { const { body } = await get("/healthz"); ok(body.status === "ok", "healthz"); }

  // LIST users: paginado, meta, sin _id.
  { const { body } = await get("/api/users");
    ok(Array.isArray(body.users) && body.users.length <= 10, "users: lista <=10");
    ok(body.meta && body.meta.total > 0, "users: meta.total > 0");
    ok(body.users[0]._id === undefined, "users: no se filtra _id");
  }
  // GET by id.
  { const first = (await get("/api/users")).body.users[0];
    const { body } = await get("/api/users?id=" + first.id);
    ok(body && body.id === first.id && body._id === undefined, "users: by-id ok");
  }
  // by id inexistente → false (como el mock de orders/products).
  { const { body } = await get("/api/products?id=99999999"); ok(body === false, "products: by-id inexistente => false"); }
  // search.
  { const term = String((await get("/api/users")).body.users[0].name).split(" ")[0];
    const { body } = await get("/api/users?search=" + encodeURIComponent(term));
    ok(Array.isArray(body.users), "users: search responde lista");
  }
  // Catálogos.
  { const { body } = await get("/api/users/status"); ok(Array.isArray(body) && body.length > 0, "catálogo users/status"); }
  { const { body } = await get("/api/orders/payment-methods"); ok(Array.isArray(body) && body.length > 0, "catálogo orders/payment-methods"); }
  { const { body } = await get("/api/products/categories"); ok(Array.isArray(body) && body.length > 0, "catálogo products/categories"); }
  { const { body } = await get("/api/reviews"); ok(Array.isArray(body) && body.length > 0, "catálogo /api/reviews"); }
  // Los otros recursos listan.
  { const { body } = await get("/api/orders"); ok(Array.isArray(body.orders), "orders: lista"); }
  { const { body } = await get("/api/products"); ok(Array.isArray(body.products), "products: lista"); }
  // products: shape completo de la respuesta de listado ({ products, meta } con sus 5 campos).
  { const { body } = await get("/api/products");
    ok(Array.isArray(body.products) && body.products.length <= 10, "products: lista <=10");
    ok(body.products.every((p) => p._id === undefined), "products: no se filtra _id");
    ok(body.meta && typeof body.meta.page === "number", "products: meta.page");
    ok(typeof body.meta.total === "number", "products: meta.total");
    ok(typeof body.meta.totalPages === "number", "products: meta.totalPages");
    ok(typeof body.meta.firstIndex === "number", "products: meta.firstIndex");
    ok(typeof body.meta.lastIndex === "number", "products: meta.lastIndex");
  }
  { const { body } = await get("/api/invoices"); ok(Array.isArray(body.invoices), "invoices: lista"); }
  // POST users crea con id autoincremental.
  { const r = await fetch(base + "/api/users", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test Neo", email: "t@n.co", status: "Verified" }) });
    const body = await r.json();
    ok(body.user && typeof body.user.id === "number" && body.user.createAt, "users: POST crea con id+createAt");
  }
} finally {
  server.close();
}

console.log(`OK integration.test: ${passed} asserts pasaron`);
