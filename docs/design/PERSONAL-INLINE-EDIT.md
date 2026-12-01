# Edición de personal subalterno

PersonalInlineEditForm adopta Input, Select, Checkbox y Button; DateTextInput mantiene su normalización de fecha y recibe los tokens compartidos de campo. La ayuda de celular queda vinculada al campo mediante useId, aria-describedby y aria-invalid. La sección de talles se separa de la función de edición. Se conservan los valores controlados, opciones, callbacks, validaciones de negocio y el comportamiento de guardado.

La prueba caracteriza edición, reingreso, talles, guardado y ayuda de celular. No se modifica la creación de personal, promoción, almacenamiento ni impresión. Queda pendiente verificación visual, teclado y reflow del modal en navegador.
