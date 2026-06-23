# api-test-bot

API de prueba (Express + MongoDB) para los **previews full-stack de Neo**. Implementa el contrato
REST que `vue-test-bot` mockea en `src/__mock__`, para que cada PR levante front + API + Mongo
efímera + datos sembrados y se pueda revisar como app real.

## Qué expone

Bajo `/api/*`, cinco recursos (`users`, `orders`, `products`, `invoices`, `contact`) con la misma
semántica que el mock del front (el front usa **query params**, no path params):

- `GET /api/<recurso>` — lista paginada (`limit=10`; filtros `page`, `search`, `status`; orders
  además `payment`). Respuesta: `{ <recurso>: [...], meta:{page,total,totalPages,firstIndex,lastIndex} }`.
- `GET /api/<recurso>?id=<id>` — un item (objeto pelado) o `false` si no existe.
- Escrituras: `users`/`products`/`invoices` → `POST`/`PUT`/`DELETE`; `orders` → `PATCH`; `contact` →
  solo `POST` (sin `PUT`/`PATCH`/`DELETE`). Respuesta `{ <singular>: {...} }`.
- Catálogos estáticos: `/api/users/status`, `/api/orders/statues|payment-methods|histories|analytics`,
  `/api/products/categories|colors|sizes`, `/api/reviews`.
- `GET /healthz` — healthcheck.

## Datos / seed

Los datos viven en `seed/*.js`, **copiados tal cual** del mock de `vue-test-bot` (paridad de shapes).
Al arrancar, `seedIfEmpty()` llena cada colección de Mongo **solo si está vacía** (idempotente; la
Mongo de cada preview arranca vacía → se siembra sola).

## Correr local

```bash
npm install
# necesita una Mongo local en mongodb://127.0.0.1:27017 (o seteá MONGO_URL)
npm start            # http://localhost:4000
node test/query.test.mjs   # test offline de la lógica de listado (sin Mongo)
```

## Variables

Ver `.env.example`. En Railway: `MONGO_URL = ${{ Mongo.MONGO_URL }}`, `PORT` lo inyecta Railway,
`CORS_ORIGIN` = dominio del front (o `*`).
