# Diálogos operativos de préstamos

La vista migra detalle y edición a OperationalDialog en el mismo incremento porque edición y devolución pueden abrirse sobre el detalle. Se conserva el estado del detalle al cancelar y el cierre después de guardado exitoso. El diálogo de edición compone campos de destinatario, datos generales, equipos, motivo y acciones, con contratos independientes. changePrestamoEditClass conserva las transiciones originales.

La edición bloquea Escape, interacción exterior y botones durante guardado. En reposo permite Escape, igual que los demás diálogos operativos; la interacción exterior sigue cerrando como antes. El detalle usa el mismo sistema de foco y portales. No se altera el contrato API, las autorizaciones ni la validación. Pruebas de transición de clase, coexistencia de diálogos y guardado.
