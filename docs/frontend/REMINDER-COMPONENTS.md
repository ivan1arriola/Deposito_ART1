# Separación del panel de recordatorios

SoldadoRecordatorioWidget conserva la propiedad del estado del borrador, de apertura y de filtro, además de la clasificación de tareas y los callbacks de negocio. ReminderTaskPanel presenta las listas, selecciona el subconjunto visible (seis en escritorio, ocho en móvil) y recibe el formulario mediante composición. ReminderTaskComposer presenta los campos controlados y delega guardado y cancelación. Ambos comparten la clase existente de acción secundaria.

No se modifican el algoritmo de urgencia, los filtros, los textos, los estilos del PR previo, los límites, la persistencia del borrador ni la limpieza después de guardar. Se mantienen el avatar, la posición, arrastre, saludos y umbrales. La extracción no introduce nuevas API web ni dependencias; conserva las decisiones de accesibilidad y compatibilidad de docs/design/REMINDER-PANEL.md.

Las pruebas mantienen los casos anteriores y caracterizan conservación del borrador, fechas rápidas, prioridad y limpieza tras guardado. La extracción de posición y saludos se reserva a un incremento posterior.
