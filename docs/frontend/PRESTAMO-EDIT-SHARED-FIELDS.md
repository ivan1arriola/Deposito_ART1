# Reutilización de campos en edición administrativa

La edición administrativa reutiliza PrestamoExternalFields y PrestamoGeneralFields. Conserva los cinco campos externos y sus callbacks, fecha de préstamo, estimación y comentarios. La fecha real de devolución aparece únicamente si el préstamo está devuelto; se conserva su callback independiente y el bloqueo al guardar. Se mantiene la ausencia de placeholder de estimación en edición.

No se modifica la construcción del borrador, la transición de clase o categoría, el motivo obligatorio, la validación, el payload ni la persistencia. Las pruebas existentes de campos externos y generales se complementan con la variante de devolución. El diálogo y la edición de equipos se descompondrán por separado.
