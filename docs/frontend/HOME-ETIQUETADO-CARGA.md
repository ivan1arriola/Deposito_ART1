# Carga inicial del módulo de etiquetado

La primera consulta se programa cuando se entra a una sección del módulo sin datos, error ni carga en curso. Si se sale antes de iniciar, React cancela el temporizador. La cancelación de una consulta ya iniciada, los datos compartidos entre secciones y la recarga manual conservan su comportamiento.

No cambian las rutas, permisos ni operaciones de escritura. Las pruebas cubren la salida antes de iniciar, la reutilización de datos y la recuperación manual ante un error. Se usa el [ciclo de configuración y limpieza de efectos de React](https://react.dev/reference/react/useEffect).
