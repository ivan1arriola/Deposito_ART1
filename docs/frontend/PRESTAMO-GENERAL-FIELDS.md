# Campos generales compartidos de préstamos

PrestamoGeneralFields reúne fecha de préstamo, estimación de devolución como texto libre y comentarios. StockView y FormulariosPrestamosView conservan el contenedor y orden de sus campos. La variante de formularios mantiene comentarios a ancho completo y su placeholder.

Se reutilizan FormField, Input y DateTextInput con los estilos militares. El componente es controlado y no agrega estado, validaciones ni operaciones. Conserva la normalización de fecha, los nombres de campos de los callbacks y el bloqueo durante guardado.

Tres pruebas verifican callbacks, valores, diferencias de presentación y controles deshabilitados. Las secciones de destinatario, equipos y resumen se migrarán por separado.
