# Campos generales del editor de movimientos

RegistroGeneralFields reúne el tipo de destinatario, la fecha y los comentarios. Reutiliza FormField, Select, Input y DateTextInput con los estilos de campo militares. El contrato es independiente del editor y no contiene estado propio.

Se conserva la visibilidad del selector según el modo, las opciones según el tipo de movimiento, la normalización de fecha existente, los callbacks y el bloqueo de guardado. No se modifica la validación de fechas ni la persistencia.

Las pruebas caracterizan opciones, rectificación, normalización de fechas y controles deshabilitados.
