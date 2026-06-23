## ADDED Requirements

### Requirement: Crear mensaje de contacto
El sistema SHALL exponer `POST /api/contact` para crear un mensaje de contacto a partir del body
JSON recibido, persistiéndolo en la colección Mongo `contact` y devolviendo el documento creado
bajo la clave `contact`, igual que el resto de recursos escribibles de `RESOURCES`.

#### Scenario: Crear un mensaje de contacto válido
- **WHEN** se hace `POST /api/contact` con body `{ "name": "Jane Doe", "email": "jane@example.com", "subject": "Consulta", "message": "Hola, tengo una duda" }`
- **THEN** la respuesta es `200` con body `{ "contact": { ...campos enviados, "id": <number>, "createdAt": <string> } }`

#### Scenario: El servidor asigna id y createdAt automáticamente
- **WHEN** se hace `POST /api/contact` sin enviar `id` ni `createdAt` en el body
- **THEN** el documento creado en la respuesta incluye un `id` numérico autoincremental (mayor que
  el de cualquier mensaje de contacto existente) y un `createdAt` con la fecha/hora de creación,
  sin que el cliente los haya provisto

### Requirement: Listar y consultar mensajes de contacto
El sistema SHALL exponer `GET /api/contact` para listar mensajes de contacto de forma paginada
(con soporte de `search` sobre `name`/`email`/`subject` y de `page`) y `GET /api/contact?id=<id>`
para obtener un mensaje puntual, con la misma semántica genérica que `resourceRouter` aplica a
`users`/`orders`/`products`/`invoices`.

#### Scenario: Listar mensajes de contacto paginados
- **WHEN** se hace `GET /api/contact`
- **THEN** la respuesta es `200` con body `{ "contact": [...hasta 10 mensajes...], "meta": { "page": 1, "total": <number>, "totalPages": <number>, "firstIndex": <number>, "lastIndex": <number> } }`

#### Scenario: Buscar mensajes de contacto por término
- **WHEN** se hace `GET /api/contact?search=<term>` donde `<term>` coincide con el `name`, `email`
  o `subject` de al menos un mensaje existente
- **THEN** la respuesta incluye únicamente los mensajes cuyo `name`, `email` o `subject` contiene
  `<term>` (case-insensitive)

#### Scenario: Consultar un mensaje de contacto por id existente
- **WHEN** se hace `GET /api/contact?id=<id>` con un `<id>` de un mensaje de contacto existente
- **THEN** la respuesta es `200` con el documento del mensaje (sin el campo `_id` de Mongo)

#### Scenario: Consultar un mensaje de contacto por id inexistente
- **WHEN** se hace `GET /api/contact?id=<id>` con un `<id>` que no corresponde a ningún mensaje
- **THEN** la respuesta es `200` con body `false`

### Requirement: Mensajes de contacto sin edición ni borrado
El sistema SHALL restringir la escritura del recurso `contact` solo a creación (`writable: { post: true }`
en `RESOURCES`), de modo que no exponga `PUT`, `PATCH` ni `DELETE` para este recurso.

#### Scenario: No existe endpoint de edición ni borrado
- **WHEN** se hace `PUT /api/contact`, `PATCH /api/contact` o `DELETE /api/contact`
- **THEN** la respuesta es `404` (la ruta no está registrada por `resourceRouter`, ya que `cfg.writable`
  del recurso `contact` solo habilita `post`)
