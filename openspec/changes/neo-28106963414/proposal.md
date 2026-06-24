## Why

La vista Products del front (`vue-test-bot`) necesita un endpoint REST estable que entregue el
listado paginado/filtrado que alimenta su tabla. El recurso `products` ya está montado en
`src/resources.js` siguiendo el mismo patrón que `users`/`orders`/`invoices`, pero su contrato
(paginación, filtros de `search`/`status`, orden, shape de respuesta y lookup por `id`) no está
formalizado como spec ni tiene cobertura de test dedicada (a diferencia de `users`, que sí tiene
casos de `search`/`status` en `test/query.test.mjs`). Sin un spec y tests propios, una regresión en
el listado de `products` puede pasar desapercibida y romper la tabla del front.

## What Changes

- Formalizar como spec el contrato actual de `GET /api/products` (listado paginado de a 10,
  filtro `search` sobre `title`/`category`, filtro `status`, orden descendente por `createdAt`,
  shape de respuesta `{ products: [...], meta: {...} }`) y de `GET /api/products?id=<id>` (item
  pelado o `false`).
- Agregar cobertura de test para `products` en `test/query.test.mjs` (filtros `search` y `status`,
  hoy solo cubiertos para `users`) e integración en `test/integration.test.mjs` si se detectan
  huecos al auditar el código contra el spec.
- Si la auditoría contra el spec encuentra un desvío en `src/resources.js` (config de `RESOURCES.products`)
  respecto al contrato documentado, corregirlo para que el endpoint cumpla el spec.
- No se agregan rutas nuevas ni se cambia el shape de respuesta existente: este cambio asegura
  (audita, documenta y cubre con tests) el endpoint ya existente, no introduce un endpoint distinto.

## Capabilities

### New Capabilities
- `products-list-api`: contrato REST de listado/búsqueda/paginación/lookup-por-id de `products`
  consumido por la tabla de la vista Products del front.

### Modified Capabilities
(ninguna; no hay specs previos registrados en `openspec/specs/` para este proyecto)

## Impact

- Código: `src/resources.js` (config `RESOURCES.products`, solo si la auditoría detecta un desvío
  respecto al spec; no se anticipa una reescritura).
- Tests: `test/query.test.mjs`, `test/integration.test.mjs` (nuevos casos para `products`).
- Sin impacto en otros recursos (`users`, `orders`, `invoices`) ni en catálogos (`src/catalogs.js`).
- Sin cambios de breaking change: el shape `{ products: [...], meta: {...} }` y el comportamiento
  de `?id=` se mantienen tal cual están hoy.
