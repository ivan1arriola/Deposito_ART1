# Estado visual de acceso

La pantalla de acceso deriva el indicador de verificación de la sesión y la etiqueta de validación a partir del estado y la señal de envío que ya recibe. Home sigue decidiendo qué pantalla montar, pero deja de pasar dos propiedades de presentación que la pantalla puede derivar. No se modifican la sesión, las solicitudes ni la recuperación de acceso.

Se conserva el mismo indicador y la misma región de estado accesible. Las pruebas caracterizan la sesión inicial sin credenciales, la prioridad del aviso de validación y la retirada del indicador al mostrar un error. No se introducen nuevas API web, estilos, dependencias ni requisitos de compatibilidad. Referencias: [estado compartido en React](https://react.dev/learn/sharing-state-between-components) y [Modern Web Guidance](./MODERN-WEB-GUIDANCE.md).
