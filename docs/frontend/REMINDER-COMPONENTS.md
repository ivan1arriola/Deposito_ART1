# Separación del panel de recordatorios

SoldadoRecordatorioWidget conserva el borrador, apertura, filtro, clasificación y callbacks de negocio. ReminderTaskPanel compone el encabezado, filtros, lista y formulario. ReminderTaskList limita el subconjunto visible (seis en escritorio, ocho en móvil). ReminderTaskItem representa una tarea y sus estados. ReminderTaskComposer presenta campos controlados y delega guardado y cancelación.

Los componentes nuevos reutilizan Button, Input, Select, Textarea y Badge. Todos los filtros seleccionados comparten la variante primaria y aria-pressed; la prioridad sigue explícita en el texto y en los indicadores de estado. El formulario conserva validación, valores y eventos, usando el estado accesible de guardado de Button. No se introduce una capa de estilos duplicada.

Se mantienen el algoritmo de urgencia, orden, límites, persistencia del borrador, limpieza después de guardar, avatar, posición y umbrales. No se introducen API web ni dependencias. Las pruebas caracterizan filtros, creación, fechas, borrador, carga, límites y reapertura. Queda pendiente la extracción de posición y saludos y la validación visual específica de las primitivas.
