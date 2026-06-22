## 1. Seed

- [x] 1.1 Agregar un campo numérico `age` a cada usuario en `seed/users.js`.

## 2. Router genérico (`src/resources.js`)

- [x] 2.1 Confirmar que `RESOURCES.users` (incluyendo `onCreate`) no filtra ni excluye el campo
  `age` al crear (`POST`) un usuario.
- [x] 2.2 Confirmar que el `GET` de lista y el `GET` por `id` devuelven el documento completo
  (sin proyección que excluya `age`).
- [x] 2.3 Confirmar que el `PUT` persiste el documento completo recibido (incluyendo `age`) vía
  `replaceOne`.
- [x] 2.4 Si algún paso anterior detecta que `age` queda excluido, ajustar `src/resources.js`
  para que viaje igual que el resto de los campos, sin tocar la config de `orders`, `products`
  ni `invoices`.

## 3. Tests

- [x] 3.1 Actualizar/agregar test en `test/query.test.mjs` o `test/integration.test.mjs` que
  verifique que los usuarios semilla tienen `age` numérico.
- [x] 3.2 Agregar test de integración que haga `POST /api/users` con `age` y verifique que la
  respuesta y el documento en Mongo lo incluyen igual.
- [x] 3.3 Agregar test de integración que haga `PUT /api/users` cambiando `age` y verifique que
  la respuesta y el documento en Mongo quedan actualizados.
- [x] 3.4 Agregar test que haga `GET /api/users` (lista) y `GET /api/users?id=<id>` y verifique
  que `age` está presente en ambas respuestas.
- [x] 3.5 Confirmar que los tests existentes de `orders`, `products` e `invoices` siguen
  pasando sin cambios.
