# Acciones compartidas de registro de préstamos

PrestamoSubmitActions centraliza Solo guardar y Guardar e imprimir, con Button y LoadingInline. Cada vista conserva su contenedor y orden responsivo. Los callbacks permanecen independientes, no se añade validación ni se modifica la operación de guardado o impresión. Se conserva el bloqueo de ambas acciones durante guardado.

Dos pruebas verifican las operaciones independientes y el estado de guardado. Este incremento depende de #81.
