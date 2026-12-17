# Instante de consulta en Movimientos por Equipo

La selección y recarga de equipo, y los botones de ficha personal, toman el instante del clic. Los manejadores reciben el valor ya calculado, en lugar de consultar el reloj dentro de funciones definidas durante el renderizado. Los parámetros HTTP, la opción de no usar caché y la apertura del PDF se mantienen; no se modifica la selección ni la lógica de movimientos.

Referencia: [pureza y controladores de eventos en React](https://react.dev/reference/eslint-plugin-react-hooks/lints/purity).
