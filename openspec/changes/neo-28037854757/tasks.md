## 1. Recurso `contact` en `src/resources.js`

- [x] 1.1 Agregar entrada `contact` a `RESOURCES` con `searchFields: ["name", "email", "subject"]`, `sortKey: "createdAt"`, `writable: { post: true }`.
- [x] 1.2 Implementar `onCreate` del recurso `contact` que asigne `id` autoincremental (vía `nextNumericId`, igual que `users`/`invoices`) y `createdAt` (timestamp ISO) si no vienen en el body.

## 2. Montaje del endpoint

- [x] 2.1 Verificar que `src/app.js` monta `contact` en `/api/contact` automáticamente vía el loop genérico sobre `RESOURCES` (no requiere cambios de código).

## 3. Tests

- [x] 3.1 Agregar caso en `test/integration.test.mjs`: `POST /api/contact` crea un mensaje con `id` y `createdAt` autogenerados.
- [x] 3.2 Agregar caso en `test/integration.test.mjs`: `GET /api/contact` lista los mensajes creados y `GET /api/contact?id=<id>` devuelve el mensaje puntual.

## 4. Documentación

- [x] 4.1 Actualizar `README.md` para listar `contact` entre los recursos expuestos bajo `/api/*` y aclarar que solo soporta `POST`/`GET` (sin `PUT`/`PATCH`/`DELETE`).
