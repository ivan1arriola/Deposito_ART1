# Acciones y estado derivado del editor

RegistroEditorActions presenta las operaciones de agregar equipo, guardar e imprimir, empleando las primitivas militares. Los callbacks, condiciones de habilitación, visibilidad y mensajes de guardado permanecen intactos. El contrato RegistroEditorModalProps se separa del componente sin modificar sus consumidores.

deriveRegistroEditorState concentra las reglas de presentación existentes en una función pura: selección de CI, modo, destinatario, equipos fuera de hoja y elegibilidad de recibos. No ejecuta operaciones ni introduce estado adicional. El editor conserva el estado de búsqueda y la coordinación.

Las pruebas caracterizan las reglas y los eventos de acciones sin tocar API, stock, datos ni impresión. La protección ante cambios no guardados se abordará por separado.
