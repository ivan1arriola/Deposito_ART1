# Campos de destinatarios de movimientos

RegistroRecintoFields y RegistroExternoFields separan los campos específicos de cada destinatario. Ambos componen RegistroDestinatarioIdentityFields para grado, CI, nombres y apellidos. Los datos del responsable de recinto conservan su presentación como opcionales.

El editor sigue determinando el tipo de destinatario y es propietario del borrador y de todas las operaciones. No se normalizan valores, no se agregan restricciones de validación, no se cambia la distinción entre recintos internos, externos y destinatarios externos. Los callbacks y el bloqueo durante guardado se mantienen.

Las pruebas verifican los campos, los cambios controlados y las condiciones de deshabilitación. Cada componente y contrato público está en su propio archivo.
