# Recordatorios en pantallas compactas

El encabezado móvil ofrece acceso directo a la vista Recordatorios existente, con contador de pendientes e información accesible de urgencia. Por debajo de 900 px no se monta el avatar flotante, incluso tras cambiar el tamaño de la ventana con el panel abierto. En escritorio conserva arrastre, teclado, configuración y variante. No se sustituye la vista por un segundo flujo de datos. El saludo se descarta por interacción o automáticamente a los seis segundos; los temporizadores se limpian. La preferencia mostrarMuneco conserva su significado para el avatar, no oculta el acceso al módulo. Se mantiene el panel inferior existente del componente para otros consumidores, pero el AppShell móvil utiliza la vista completa. Se actualiza el contrato E2E de navegación para probar ausencia de superposición y acceso real a tareas.

No se cambian permisos, tareas, persistencia ni rutas del servidor. Revisión visual del encabezado a 320 px y CI pendientes.

Existe una [propuesta no implementada de integración del soldado en el sidebar de escritorio](REMINDER-ASSISTANT-PROPOSAL.md). El comportamiento descrito en este documento continúa vigente hasta que se apruebe e implemente expresamente esa propuesta.
