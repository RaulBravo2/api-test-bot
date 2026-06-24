## 1. Auditoría contra el spec

- [x] 1.1 Revisar `RESOURCES.products` en `src/resources.js` contra cada requirement de
      `specs/products-list-api/spec.md` (paginación, search, status, orden, shape, lookup por id)
- [x] 1.2 Confirmar que `src/app.js` monta `GET /api/products` en `/api/products` con el mismo
      router genérico `resourceRouter` usado por `users`/`orders`/`invoices`

## 2. Cobertura de tests

- [x] 2.1 Agregar casos en `test/query.test.mjs` para `products` con `queryList`: filtro `search`
      matcheando por `title` y por `category`, y caso sin coincidencias (lista vacía, `meta.total === 0`)
- [x] 2.2 Agregar caso en `test/query.test.mjs` para `products` con filtro `status`
- [x] 2.3 Agregar caso en `test/integration.test.mjs` que verifique el shape completo de
      `GET /api/products` (`products` + `meta` con sus 5 campos) end-to-end contra la Mongo falsa

## 3. Corrección de desvíos (si los hubiera)

- [x] 3.1 Si la auditoría del punto 1 detecta algún desvío entre `RESOURCES.products` y el spec,
      corregir la config en `src/resources.js` para cumplirlo (sin desvíos: `RESOURCES.products`
      ya cumple paginación, search title/category, status, orden por createdAt desc, shape
      `{ products, meta }` y lookup por id)
- [x] 3.2 Re-correr `node test/query.test.mjs` y `node test/integration.test.mjs` hasta que pasen
      (25 y 24 asserts respectivamente, OK)
