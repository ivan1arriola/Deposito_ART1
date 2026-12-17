# Recordatorios al cerrar sesión

Home restablece los datos visibles de recordatorios al detectar que terminó la sesión, no desde un efecto. La carga automática se inicia con un temporizador cancelable para evitar consultas duplicadas al reconectar el efecto en modo estricto. La recarga manual sigue siendo inmediata. El efecto conserva la cancelación de la consulta y la limpieza del aviso por usuario. La carga comprueba la señal de cancelación antes de aplicar el resultado; una respuesta que termina después del aborto no repone las tareas ni su configuración.

La preferencia visual del muñeco queda en una función privada con la misma clave, los mismos valores y el mismo valor inicial. No cambian las rutas API, los permisos ni las acciones manuales. Las pruebas cubren carga y recarga, salida con respuesta pendiente, error de la carga vigente y persistencia visual.

Referencia: [ajustar estado ante un cambio de propiedad en React](https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
