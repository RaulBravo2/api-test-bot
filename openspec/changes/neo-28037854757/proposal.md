## Why

`api-test-bot` expone hoy cuatro recursos (`users`, `orders`, `products`, `invoices`) bajo `/api/*`
siguiendo el patrón genérico de `src/resources.js` (config declarativa en `RESOURCES` +
`resourceRouter`). No existe ningún endpoint para recibir mensajes de contacto, pero los previews
full-stack de Neo necesitan poder simular el formulario de contacto del front contra una API real
(en vez de mockearlo), igual que ya se hace con los demás recursos.

## What Changes

- Se agrega una nueva entrada `contact` a `RESOURCES` (`src/resources.js`) que describe la
  colección de mensajes de contacto: campos buscables (`name`, `email`, `subject`), orden por
  fecha de creación, y `writable: { post: true }` (solo creación, sin edición/borrado/listado de
  estado, igual de minimalista que el resto de recursos del mock).
- El `onCreate` del recurso `contact` asigna automáticamente `id` (autoincremental, igual que
  `users`/`invoices`) y `createdAt` (timestamp ISO) al mensaje recibido, para que el cliente no
  tenga que mandarlos.
- `src/app.js` monta el recurso igual que los demás, vía el loop genérico
  `for (const [name, cfg] of Object.entries(RESOURCES)) app.use(\`/api/${name}\`, resourceRouter(name, cfg))`,
  por lo que `contact` queda servido automáticamente en `/api/contact` sin tocar `app.js` (el
  mount ya es genérico para cualquier clave nueva de `RESOURCES`).
- Queda expuesto, por la naturaleza genérica de `resourceRouter`:
  - `POST /api/contact` para crear un mensaje de contacto.
  - `GET /api/contact` (lista paginada) y `GET /api/contact?id=<id>` (item por id), igual que en
    el resto de recursos, ya que `resourceRouter` siempre registra el `GET` sin importar `writable`.

## Capabilities

### New Capabilities
- `contact`: recurso `/api/contact` para crear y listar mensajes de contacto, siguiendo el patrón
  declarativo de `RESOURCES` en `src/resources.js`.

### Modified Capabilities
(ninguna; no se modifica el comportamiento de `users`/`orders`/`products`/`invoices`)

## Impact

- **Código afectado:** `src/resources.js` (nueva entrada en `RESOURCES`); ningún cambio de código
  en `src/app.js` (el loop genérico ya monta cualquier recurso nuevo).
- **Colección Mongo:** nueva colección `contact`, creada on-demand por el driver al primer
  `insertOne` (no requiere seed, arranca vacía).
- **APIs:** nuevo endpoint público `/api/contact` (`POST`, `GET`, `GET ?id=`).
- **Sin impacto** en `users`, `orders`, `products`, `invoices` ni en los catálogos estáticos.
