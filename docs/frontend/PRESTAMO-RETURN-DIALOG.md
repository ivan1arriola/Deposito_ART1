# Confirmación compartida de devolución

PrestamoReturnDialog sustituye los diálogos duplicados de StockView y FormulariosPrestamosView. Reutiliza OperationalDialog, Button, FormField y DateTextInput. El actuante se conserva solo en StockView mediante una etiqueta opcional; la fecha original, la fecha de devolución, Hoy y las acciones son comunes.

Se mantienen las fechas controladas, los callbacks, las condiciones de guardado, el cálculo del payload y el cierre posterior a la operación en sus propietarios. Escape y el clic exterior cierran únicamente cuando no se está guardando. No se modifican las reglas de devolución, equipos, comentarios, stock ni recibos.

Las pruebas cubren ambas variantes, fecha normalizada, Hoy, acciones y bloqueo durante guardado. La migración de los demás diálogos de detalle y edición se realizará separadamente.
