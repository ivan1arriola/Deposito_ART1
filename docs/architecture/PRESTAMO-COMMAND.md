# Command para devolución de préstamos

El controlador HTTP prepara un comando tipado con el préstamo, la fecha, las condiciones de devolución y el actor autenticado. `executeRegistrarDevolucion` ejecuta la escritura con el cliente transaccional que recibe.

La secuencia conserva el comportamiento anterior:

1. Actualizar las condiciones de los equipos.
2. Crear el registro histórico.
3. Eliminar el registro activo.

El controlador conserva autorización, validación de fechas y estado, apertura de la transacción, auditoría, notificaciones y respuesta HTTP. El comando no inicia una segunda transacción ni captura errores de persistencia.

Los contratos se encuentran en archivos independientes. Las pruebas unitarias verifican el orden, los datos del historial, el caso sin equipos y la propagación de errores. La atomicidad depende de la transacción Prisma que abre el controlador; las pruebas con dobles no sustituyen una prueba de integración de la base de datos.

No se modifica el esquema, la política de concurrencia ni el cálculo de existencias.
