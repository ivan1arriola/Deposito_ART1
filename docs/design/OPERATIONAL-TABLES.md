# Tablas operativas

OperationalTable conserva la semántica HTML de table y el contenido compuesto por los consumidores. Proporciona un contenedor de desplazamiento con nombre accesible y foco de teclado visible, superficie, borde y escala tipográfica institucional. Los consumidores conservan columnas, tamaños, agrupaciones, filtros y datos. Se normalizan inicialmente las tablas de resumen de equipos y talles de oficiales/suboficiales; se identifican encabezados de fila y columna con scope. Las tarjetas móviles de equipos permanecen intactas.

No se aplica a impresión ni se introducen nuevas API web. Se prueba semántica, cantidades, filtro y representación de talles; quedan pendientes pruebas de desplazamiento real y contraste a distintos anchos. La CLI Modern Web Guidance no está disponible en el entorno del conector.

## Personal subalterno

PersonalTableDesktop utiliza el contenedor OperationalTable con el umbral existente de 53 rem y conserva su colgroup, encabezados accesibles, nombres, tallas, validación de cédula y acciones por permisos. Se sustituyen tamaños literales equivalentes por tokens. No se modifica la presentación mediante tarjetas, el filtro, la paginación, el orden ni la impresión. Se añade una prueba del contrato de tabla y acciones. El desplazamiento real y el ajuste de columnas deben verificarse en navegador.
