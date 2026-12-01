# Equipos del editor de movimientos

RegistroEquipoFields separa la presentación y selección de equipos del editor de movimientos. Recibe únicamente las filas controladas, el catálogo mínimo, la política de inclusión de inactivos y los callbacks de edición y eliminación.

Se conserva el orden alfabético, la exclusión de equipos seleccionados en otras filas, la conservación del equipo inactivo actualmente seleccionado y la inclusión de equipos fuera de hoja cuando el editor lo determina. El catálogo no se muta. El último equipo no se puede quitar y los controles quedan deshabilitados durante el guardado.

Se reutilizan las primitivas militares y se añaden etiquetas accesibles por fila. El editor conserva el estado, la operación de agregar, la determinación de la política de inactivos, las validaciones, el guardado y la impresión. Las pruebas caracterizan opciones, callbacks y controles deshabilitados.
