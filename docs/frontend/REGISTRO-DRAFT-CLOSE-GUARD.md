# Protección de cambios sin guardar

RegistroEditorModal conserva el texto de búsqueda y monta una sesión por borrador abierto. RegistroEditorSession captura una instantánea inicial mediante useRegistroDraftCloseGuard. La comparación incluye todos los campos del borrador, CI seleccionadas y filas de equipos; no depende de identidad de referencias ni del orden de propiedades.

El botón Cerrar y Escape solicitan cierre. Sin cambios cierran directamente; con cambios se utiliza ConfirmDialogModal, priorizando Seguir editando. El clic exterior sigue deshabilitado. Mientras se guarda se bloquean cierre y descarte. El cierre externo por guardado correcto, eliminación o reinicio de sesión sigue a cargo del propietario del borrador y no se intercepta. El texto de búsqueda no se considera parte del borrador.

La protección corresponde exclusivamente al editor de movimientos. No modifica reglas de negocio ni introduce persistencia. Las pruebas del hook caracterizan cierre limpio, cancelación, descarte, cambios en equipos y selección, reversión y guardado; las pruebas existentes de confirmación anidada cubren la infraestructura de foco.
