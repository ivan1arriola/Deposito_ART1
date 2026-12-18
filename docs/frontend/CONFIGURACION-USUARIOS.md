# Usuarios en Configuración

La vista de usuarios recibe los datos y las operaciones de cuenta como entradas explícitas. Se ocupa de presentar el formulario legado, las pestañas, la búsqueda y las tarjetas. Conserva las clases, el formulario oculto y las diferencias entre cuentas de sistema y de personal. La guarda de administración y el estado de pestaña y búsqueda permanecen en Configuración para conservarlos al pasar a otro catálogo y volver. Home conserva las operaciones y el transporte; el servidor conserva la autorización.

Las pruebas con datos sintéticos cubren la disponibilidad de la vista, las acciones por tipo de cuenta y el regreso desde Grados con la búsqueda previa. Verifican también que el formulario de alta legado permanece oculto y que sus controles conservan la conexión con operaciones sintéticas. La extracción no agrega API del navegador, compatibilidad especial ni mecanismo alternativo. Sigue las normas del [frontend](./STANDARD.md) y del [sistema de diseño](../design/DESIGN-SYSTEM.md). Las referencias de plataforma están en [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance/).

Para revertir el incremento, revertir su commit; no requiere cambios de datos ni despliegues separados.
