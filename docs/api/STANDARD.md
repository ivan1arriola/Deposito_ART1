# Estándar de API HTTP

## Diseño

Conservar rutas /api existentes y sus consumidores. Nuevos recursos usan nombres consistentes en español, identificadores explícitos y métodos HTTP semánticos: GET lectura, POST creación o comando, PATCH actualización parcial, DELETE según la política de anulación/borrado. No ejecutar mutaciones en GET. Acciones de dominio como devolución o restauración pueden tener subrutas.

Cada endpoint documenta método, ruta, permisos y propiedad del recurso, esquema de entrada, respuesta, errores, paginación y efectos. El catálogo no equivale a una especificación OpenAPI completa. Mantener un contrato por endpoint a medida que se modifica.

## Validación y seguridad

Validar JSON, parámetros y filtros en servidor con esquemas o parsers tipados; rechazar valores inválidos sin coerciones ambiguas. Autorizar por acción y recurso, no solo por rol. No usar DTO del cliente como escritura Prisma directa. Seleccionar campos permitidos. No exponer errores internos, SQL, stack traces, credenciales ni datos personales innecesarios.

## Respuestas

Preservar las formas actuales y alias hasta migrar todos los consumidores. Para contratos nuevos, usar JSON tipado y un error estable con code, error (mensaje legible), detalles seguros de campos cuando corresponda y requestId. No romper el helper api existente que espera error como cadena. Los PDF y planillas usan tipo MIME y Content-Disposition adecuados; no pasan por el helper JSON.

Estados orientativos: 200 lectura/actualización, 201 creación, 204 sin cuerpo solo si el consumidor lo admite, 400 entrada inválida, 401 sin sesión, 403 sin permisos, 404 recurso ausente, 409 conflicto, 429 límite de solicitudes, 500 inesperado, 503 dependencia no disponible. No convertir errores en respuestas exitosas vacías.

## Listados y mutaciones

Paginación acotada, orden determinista con desempate por identificador; cursor para historiales grandes si está justificado. No cambiar los valores por defecto existentes sin migración. Aplicar filtros en base de datos. Una escritura crítica tiene una transacción y, cuando haya reintentos o doble envío, idempotencia persistente vinculada al actor y al comando. No reintentar escrituras ambiguas sin verificar resultado.

## Verificación

Pruebas de contrato cubren éxito, datos inválidos, autorización, propiedad, recurso ausente, conflicto, fallos de persistencia y serialización. Cambios incompatibles requieren ADR, migración de consumidores y estrategia de retirada; no crear /v2 sin necesidad demostrada.
