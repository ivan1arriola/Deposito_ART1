# Paginación compartida

Pagination conserva los límites, el cálculo de páginas, los callbacks y las etiquetas accesibles en español. Ambas variantes usan controles nativos de al menos 44 px, texto de 1 rem, foco visible, superficie y borde semánticos. La página actual se identifica mediante aria-current y una selección sólida: dorado institucional o verde de acción en modo compacto. Las páginas pueden repartirse en varias filas cuando falta espacio, sin ocultar controles.

La migración no cambia tamaños de página, filtros, permisos, solicitudes ni impresión. Verificar teclado, límites de paginación y ajuste responsive en navegador; los tests unitarios comprueban contratos y clases, no tamaños efectivos.
