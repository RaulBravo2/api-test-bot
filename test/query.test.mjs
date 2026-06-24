// Test offline de la lógica de listado (queryList) contra los arrays de seed.
// No necesita Mongo. Correr: node test/query.test.mjs
import assert from "node:assert";
import { queryList, RESOURCES } from "../src/resources.js";
import { users, statues } from "../seed/users.js";
import { orders } from "../seed/orders.js";
import products from "../seed/products.js";
import invoices from "../seed/invoices.js";

let passed = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); passed++; };

// Paginado: 10 por página + meta coherente.
{
  const { data, meta } = queryList(users, RESOURCES.users, {});
  ok(data.length <= 10, "users: página <= 10");
  ok(meta.page === 1 && meta.firstIndex === 0, "users: meta page/firstIndex");
  ok(meta.total === users.length, "users: meta.total = total");
  ok(meta.totalPages === Math.ceil(users.length / 10), "users: totalPages");
}
// Página 2 respeta offset.
{
  const { meta } = queryList(orders, RESOURCES.orders, { page: "2" });
  ok(meta.page === 2 && meta.firstIndex === 10, "orders: page 2 offset 10");
}
// Search filtra por los campos del recurso.
{
  const term = String(users[0].name).split(" ")[0].toLowerCase();
  const { data } = queryList(users, RESOURCES.users, { search: term });
  ok(
    data.every((u) =>
      [u.name, u.email, u.address, u.phone].some((v) => String(v).toLowerCase().includes(term))
    ),
    "users: search matchea campos"
  );
}
// Status filter (usando un status real del catálogo).
{
  const st = statues[0].value;
  const { data } = queryList(users, RESOURCES.users, { status: st });
  ok(data.every((u) => u.status.toLowerCase() === st.toLowerCase()), "users: filtro status");
}
// Sort desc por la fecha del recurso (products usa createdAt).
{
  const { data } = queryList(products, RESOURCES.products, {});
  for (let i = 1; i < data.length; i++) {
    ok(
      new Date(data[i - 1].createdAt) >= new Date(data[i].createdAt),
      "products: orden desc por createdAt"
    );
  }
}
// products: search matchea por title.
{
  const term = String(products[0].title).split(" ")[0].toLowerCase();
  const { data } = queryList(products, RESOURCES.products, { search: term });
  ok(data.length > 0, "products: search por title encuentra resultados");
  ok(
    data.every((p) =>
      [p.title, p.category].some((v) => String(v).toLowerCase().includes(term))
    ),
    "products: search matchea title/category"
  );
}
// products: search matchea por category.
{
  const cat = String(products[0].category).toLowerCase();
  const { data } = queryList(products, RESOURCES.products, { search: cat });
  ok(data.length > 0, "products: search por category encuentra resultados");
  ok(
    data.every((p) =>
      [p.title, p.category].some((v) => String(v).toLowerCase().includes(cat))
    ),
    "products: search matchea title/category"
  );
}
// products: search sin coincidencias devuelve lista vacía.
{
  const { data, meta } = queryList(products, RESOURCES.products, {
    search: "zzz-no-existe-zzz",
  });
  ok(data.length === 0, "products: search sin match => lista vacía");
  ok(meta.total === 0, "products: search sin match => meta.total 0");
}
// products: filtro status.
{
  const st = products[0].status;
  const { data } = queryList(products, RESOURCES.products, { status: st });
  ok(data.length > 0, "products: filtro status encuentra resultados");
  ok(
    data.every((p) => p.status.toLowerCase() === st.toLowerCase()),
    "products: filtro status matchea"
  );
}
// invoices: no rompe y devuelve shape esperado.
{
  const { data, meta } = queryList(invoices, RESOURCES.invoices, {});
  ok(Array.isArray(data) && typeof meta.total === "number", "invoices: shape ok");
}

console.log(`OK query.test: ${passed} asserts pasaron`);
