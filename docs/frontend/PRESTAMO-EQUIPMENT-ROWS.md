# Filas compartidas de equipos prestados

PrestamoEquipmentRows conserva el orden del catálogo recibido, la opción actualmente seleccionada y la exclusión de equipos seleccionados en otras filas. PrestamoEquipmentRow presenta equipo, cantidad, estado de entrega, comentario y quitar, con primitivas militares y etiquetas accesibles. Stock conserva la etiqueta del tipo de equipo; Formularios conserva nombres simples. Se usan dos columnas intermedias y cinco en pantallas amplias para evitar comprimir controles.

Los propietarios conservan la adición de filas, los callbacks y el procesamiento del préstamo. No se modifica el catálogo, la validación, la API ni el stock. Se mantiene la última fila y el bloqueo de guardado. Las pruebas caracterizan opciones, orden, callbacks y disponibilidad.

Este incremento se limita al bloque de equipos; no modifica el bloque de destinatarios del PR #80.
