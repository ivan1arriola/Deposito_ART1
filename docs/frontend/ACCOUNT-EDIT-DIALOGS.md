# Diálogos de cuenta propia

ChangePasswordModal y PersonalContactModal reutilizan UserEditDialog. Se conservan los campos controlados, callbacks y condiciones de envío; la validación sigue a cargo de sus propietarios. No se agregan restricciones HTML de validación ni se modifican las API.

La política de cierre se alinea con los diálogos de administración de usuarios: mientras se guarda no se permite cancelar, pulsar Escape ni cerrar por interacción exterior. Es un cambio deliberado de interacción para evitar abandonar una operación en curso. Se conservan los textos de procesamiento y se incorporan etiquetas accesibles y atributos de autocompletado.

Cada contrato público reside en un archivo independiente. Las pruebas verifican callbacks, envío, estado cerrado y bloqueo durante guardado.
