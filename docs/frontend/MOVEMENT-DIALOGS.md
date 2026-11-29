# Diálogos de movimientos

RegistroViewerModal y RegistroEditorModal migran juntos a OperationalDialog, una composición de DialogContent con tamaños explícitos y política de cierre. Los dos pueden permanecer abiertos durante la rectificación; el editor se abre después del visualizador y la confirmación mantiene su capa superior.

El visualizador conserva el bloqueo de interacción exterior y admite Escape. El editor conserva el cierre exclusivamente explícito, incluso por teclado, hasta implementar la confirmación de cambios no guardados. Durante el guardado se bloquea el cierre. La infraestructura restaura el foco del disparador, incluido el menú de acciones.

No se alteran campos, filtros, selección de destinatarios, operaciones, validaciones, persistencia ni impresión. La migración de estilos internos se hará aparte. Las pruebas cubren la composición de dos diálogos, foco, cierre por teclado y el estado ocupado.
