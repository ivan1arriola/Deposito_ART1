# Catálogo de familias API

Inventario de rutas existentes en la referencia indicada en el índice. Los patrones siguientes agrupan rutas; no afirman que todos los métodos estén implementados ni sustituyen la autorización efectiva del handler.

- /api/auth: sesión, cambio y recuperación de contraseña, verificación de correo y NextAuth.
- /api/usuarios: administración de cuentas.
- /api/personal: altas, fichas, bajas, reactivación, ascensos, observaciones, devoluciones y perfil propio.
- /api/oficiales-suboficiales: registros correspondientes.
- /api/rangos, /api/baterias, /api/entidades-beneficiarias: catálogos y destinatarios.
- /api/equipos: catálogo, tipos, movimientos y PDF.
- /api/stock: resumen, operaciones y trazabilidad por equipo.
- /api/registros: movimientos y recibos.
- /api/movimientos/recintos: consulta de recintos.
- /api/prestamos: préstamos, devoluciones y recibos.
- /api/articulos: catálogo, ingresos, entregas y constancias.
- /api/etiquetado: cajas, estanterías, códigos SIE y panel.
- /api/hoja-de-entrega, /api/hojas-de-entrega, /api/hoja-matrix: documentos, planillas y trabajos de correo.
- /api/pdf-hoja-de-entrega, /api/pdf-matriz, /api/resumen-equipos: rutas documentales existentes.
- /api/auditoria, /api/papelera: trazabilidad y restauración.
- /api/tareas, /api/notifications, /api/firma-config: funciones auxiliares.
- /api/db-status, /api/db-init: infraestructura; revisar y restringir cualquier inicialización o exposición de diagnóstico.

Para modificar una ruta, registrar el contrato exacto en su documentación: método, ruta, actor, permiso, entrada, respuesta, errores, efectos, consumidor y pruebas. No asumir que la existencia de una ruta autoriza su uso.
