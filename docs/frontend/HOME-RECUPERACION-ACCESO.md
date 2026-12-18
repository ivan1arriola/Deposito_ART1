# Estado de recuperación de acceso

Incremento del [plan de Home](HOME-SELECTORS-REFACTOR.md). La pantalla de acceso conserva el mismo formulario. Su módulo de estado mantiene juntos la apertura, el usuario, la solicitud y el aviso de recuperación. Home solo recibe las entradas del formulario, ejecuta la acción a través de ese módulo y conserva el aviso global.

El evento de envío y su [callback en React](https://react.dev/reference/react/useCallback) mantienen el mismo contrato. Se conserva la transición al alternar el tipo de acceso, el mensaje con el campo vacío, el bloqueo mientras se procesa una solicitud y el tratamiento de la respuesta. No cambian el marcado, el teclado, el foco ni los estilos. No se introducen API de navegador o dependencias nuevas; la CLI de Modern Web Guidance no estaba disponible.

La prueba de composición usa la pantalla real y transporte simulado. No envía correo ni cambia cuentas. Tampoco se modifican el servidor, los permisos o las reglas de recuperación.
