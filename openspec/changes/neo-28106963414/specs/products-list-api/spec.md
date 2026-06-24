## ADDED Requirements

### Requirement: Paginated Product Listing
El sistema SHALL exponer `GET /api/products` devolviendo los productos en páginas de 10 items,
junto con un objeto `meta` que describe el estado de la paginación.

#### Scenario: Primera página por defecto
- **WHEN** un cliente pide `GET /api/products` sin parámetro `page`
- **THEN** la respuesta contiene como máximo 10 items en `products`, `meta.page` es `1` y
  `meta.firstIndex` es `0`

#### Scenario: Página posterior respeta el offset
- **WHEN** un cliente pide `GET /api/products?page=2`
- **THEN** `meta.page` es `2` y `meta.firstIndex` es `10`

### Requirement: Product Search Filter
El sistema SHALL filtrar el listado de `products` por coincidencia parcial, case-insensitive,
contra los campos `title` o `category` cuando se provee el parámetro `search`.

#### Scenario: Search matchea por título
- **WHEN** un cliente pide `GET /api/products?search=<texto>` donde `<texto>` es una subcadena
  del `title` de al menos un producto, sin importar mayúsculas/minúsculas
- **THEN** la respuesta `products` incluye únicamente productos cuyo `title` o `category`
  contienen `<texto>` (case-insensitive)

#### Scenario: Search sin coincidencias devuelve lista vacía
- **WHEN** un cliente pide `GET /api/products?search=<texto>` y ningún producto tiene `<texto>`
  en `title` ni en `category`
- **THEN** `products` es un arreglo vacío y `meta.total` es `0`

### Requirement: Product Status Filter
El sistema SHALL filtrar el listado de `products` a los items cuyo campo `status` coincide,
de forma case-insensitive, con el parámetro `status` cuando se provee.

#### Scenario: Filtro de status devuelve solo coincidencias
- **WHEN** un cliente pide `GET /api/products?status=<valor>` donde `<valor>` es un status real
  de algún producto, en cualquier combinación de mayúsculas/minúsculas
- **THEN** todos los items de `products` tienen `status` igual a `<valor>` (case-insensitive)

### Requirement: Default Sort Order
El sistema SHALL ordenar el listado de `products` por `createdAt` descendente cuando no se
especifica otro criterio de orden.

#### Scenario: Orden descendente por fecha de creación
- **WHEN** un cliente pide `GET /api/products` sin filtros adicionales
- **THEN** para cada par de items consecutivos en `products`, el `createdAt` del item anterior es
  mayor o igual al `createdAt` del item siguiente

### Requirement: List Response Shape
El sistema SHALL responder a `GET /api/products` con un objeto JSON con la forma
`{ products: [...], meta: {...} }`, donde cada item de `products` no incluye el campo interno
`_id`, y `meta` incluye `page`, `total`, `totalPages`, `firstIndex` y `lastIndex`.

#### Scenario: Shape de la respuesta de listado
- **WHEN** un cliente pide `GET /api/products` (con o sin filtros)
- **THEN** la respuesta es un objeto con una clave `products` (arreglo, sin `_id` en sus items) y
  una clave `meta` con los campos `page`, `total`, `totalPages`, `firstIndex` y `lastIndex`

### Requirement: Single Product Lookup
El sistema SHALL soportar la consulta de un producto individual vía
`GET /api/products?id=<id>`, devolviendo el objeto del producto (sin `_id`) si existe, o el
valor literal `false` si ningún producto coincide con `<id>`.

#### Scenario: Lookup de un id existente
- **WHEN** un cliente pide `GET /api/products?id=<id>` con un `<id>` de un producto existente
- **THEN** la respuesta es el objeto de ese producto, sin el campo `_id`

#### Scenario: Lookup de un id inexistente
- **WHEN** un cliente pide `GET /api/products?id=<id>` con un `<id>` que no corresponde a ningún
  producto
- **THEN** la respuesta es el valor literal `false`
