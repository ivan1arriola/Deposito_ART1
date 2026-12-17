# Cargas de Home al cambiar de vista

La vista que deja de corresponder restablece su indicador de carga al cambiar la vista activa. El efecto sigue cancelando e invalidando la consulta correspondiente, sin actualizar el indicador desde el efecto. Pasar de una vista administrativa a otra mantiene la misma consulta.

Las pruebas simulan las respuestas de Hoja Matriz, Resumen de Equipo y Administración. Verifican la cancelación, que una respuesta tardía no se aplique y que al volver se pueda cargar de nuevo. No cambian rutas, permisos, datos retenidos ni recargas manuales.

Referencia: [ajustar estado ante un cambio de propiedad en React](https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
