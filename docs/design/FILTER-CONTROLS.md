# Controles de filtro y tamaño de página

PersonalFilters reutiliza Input y Select para apellidos, nombres, cédula y batería. Conserva las etiquetas implícitas, los tipos nativos search y text, inputMode numeric, el estado expandido y el layout responsive existente. No cambia la lógica de búsqueda, los filtros ni los callbacks.

PaginationControls reutiliza Select para la cantidad de registros por página y adopta los tokens de superficie, borde, radio y texto. El contenedor permite repartir los controles en varias filas. Se conserva el rango mostrado, el tamaño elegido, la navegación y los callbacks. La variante Pagination se normaliza en un PR independiente.

Las pruebas verifican los cuatro callbacks de filtros y la selección de cantidad de registros. Los estilos se comprueban a nivel de contrato; queda pendiente comprobar dimensiones y disposición efectiva en navegador. No se modifican los permisos, los datos ni los documentos imprimibles.
