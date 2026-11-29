# Auditoría de autorización de API: sesión directa

El proxy de Next excluye API; la protección se implementa en los handlers. La primera revisión distingue llamadas a authorizeRequest de getUserFromRequest y getServerSession. El inventario publica rutas sin candidatos para revisión. La detección de nombres de llamadas sigue siendo heurística: no verifica precedencia, uso del resultado, roles, titularidad ni delegación.

## Piloto de pruebas

Se prueban cinco handlers en tres rutas: lectura de sesión, lectura y actualización de configuración de recordatorios y lectura y actualización de contacto propio. Se comprueba rechazo de peticiones sin sesión, separación de tipos de cuenta, titularidad de lectura y ausencia de efectos laterales ante denegación. Las dependencias de sesión y persistencia se simulan; no se usa base de datos real.

## Pendientes

Revisar los restantes candidatos y los handlers exportados mediante variables o reexportaciones, que el inventario actual no enumera. Revisar los flujos públicos de autenticación e inicialización por separado, sus precondiciones y su política de exposición, sin alterar el flujo de arranque en este PR. No considerar una llamada a un helper de autorización como prueba suficiente. No se cambia el comportamiento productivo.
