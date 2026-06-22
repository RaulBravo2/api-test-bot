## ADDED Requirements

### Requirement: Seed users include age
Cada usuario semilla definido en `seed/users.js` SHALL incluir un campo numérico `age`.

#### Scenario: Todos los usuarios semilla tienen age
- **WHEN** se carga el arreglo `users` exportado por `seed/users.js`
- **THEN** cada objeto del arreglo tiene un campo `age` cuyo valor es de tipo número

### Requirement: GET /api/users devuelve age
El router genérico de recursos SHALL incluir el campo `age` en los documentos de usuario
devueltos por `GET /api/users` (listado paginado) y por `GET /api/users?id=<id>` (ítem
individual), con el mismo valor que está persistido en Mongo.

#### Scenario: El listado incluye age
- **WHEN** un cliente hace `GET /api/users`
- **THEN** cada usuario dentro de `data.users` en la respuesta incluye el campo `age` con el
  valor almacenado

#### Scenario: El ítem por id incluye age
- **WHEN** un cliente hace `GET /api/users?id=<id>` para un usuario existente
- **THEN** el objeto de usuario devuelto incluye el campo `age` con el valor almacenado

### Requirement: POST /api/users persiste y devuelve age
El router genérico de recursos SHALL persistir el campo `age` recibido en el cuerpo de
`POST /api/users` exactamente como fue enviado, y SHALL devolverlo sin modificar en la
respuesta.

#### Scenario: Crear usuario con age
- **WHEN** un cliente hace `POST /api/users` con un cuerpo que incluye `age`
- **THEN** el usuario insertado en la colección `users` tiene ese mismo valor de `age`
- **AND** la respuesta del endpoint incluye `age` con el mismo valor enviado

### Requirement: PUT /api/users persiste y devuelve age
El router genérico de recursos SHALL persistir el campo `age` recibido en el cuerpo de
`PUT /api/users` exactamente como fue enviado, y SHALL devolverlo sin modificar en la
respuesta.

#### Scenario: Actualizar usuario con age
- **WHEN** un cliente hace `PUT /api/users` con un cuerpo que incluye `id` de un usuario
  existente y un nuevo valor de `age`
- **THEN** el documento del usuario en la colección `users` queda con ese nuevo valor de `age`
- **AND** la respuesta del endpoint incluye `age` con el mismo valor enviado

### Requirement: Otros recursos no se ven afectados
El soporte del campo `age` SHALL aplicar únicamente al recurso `users`; el comportamiento de
`orders`, `products` e `invoices` SHALL permanecer sin cambios.

#### Scenario: orders, products e invoices no exponen age
- **WHEN** un cliente hace `GET` sobre `/api/orders`, `/api/products` o `/api/invoices`
- **THEN** las respuestas no incluyen ningún campo `age` agregado por este cambio
