# Persistencia del catálogo SIE

El caso de uso de publicación valida el documento, comprueba que puede interpretarse y delega al puerto `CatalogoSieRepository`. El adaptador Prisma mantiene la transacción de reemplazo, las comprobaciones de revisión y la auditoría; la composición conserva los nombres de las funciones utilizados por las rutas HTTP.

No se modifica el modelo SQL ni la gestión de existencias. Las pruebas con un puerto simulado comprueban que las cargas inválidas nunca llegan a persistencia y que se conservan los conflictos de revisión. Las pruebas de transacciones reales y concurrencia sobre PostgreSQL quedan pendientes de un entorno aislado.
