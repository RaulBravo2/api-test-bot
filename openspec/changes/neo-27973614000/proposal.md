## Why

El recurso `users` no tiene un campo `age` (edad). El front/preview necesita poder mostrar y
editar la edad de cada usuario, y el contrato REST de `/api/users` (servido por el router
genérico de `src/resources.js`) debe reflejar ese campo igual que cualquier otro atributo de
usuario, sin lógica especial ni afectar a los demás recursos (`orders`, `products`, `invoices`).

## What Changes

- Agregar un campo numérico `age` a cada usuario semilla en `seed/users.js`.
- Garantizar que el router genérico de recursos (`src/resources.js`) persista y devuelva el campo
  `age` tal cual en `GET /api/users` (lista e ítem por `id`), `POST /api/users` y `PUT /api/users`,
  sin agregar casos especiales para este campo (debe viajar igual que el resto de los atributos
  del documento).
- No se modifica el comportamiento de `orders`, `products` ni `invoices`.

## Capabilities

### New Capabilities
- `users-api`: contrato REST de `/api/users` (seed, `GET` lista/ítem, `POST`, `PUT`) incluyendo el
  campo `age`.

### Modified Capabilities
(ninguna; no existen specs previos registrados en `openspec/specs/`)

## Impact

- `seed/users.js`: cada objeto de `users` agrega `age` (número).
- `src/resources.js`: sin cambios de comportamiento esperados (el router ya persiste/devuelve
  documentos completos); se verifica que el campo `age` no quede excluido por proyección,
  `onCreate` u otra lógica de `RESOURCES.users`.
- `test/`: cobertura para confirmar que `age` se sembró, persiste y se devuelve igual en
  `GET`/`POST`/`PUT` de `/api/users`.
- Recursos `orders`, `products`, `invoices`: sin impacto.
