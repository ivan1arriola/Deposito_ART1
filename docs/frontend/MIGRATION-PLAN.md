# Plan de migración de componentes

1. Inventario automatizado y catálogo. Generar la línea base desde CI, sin bloquear por deuda previa.
2. Primitivas y tokens. Consolidar botones, campos, estados visuales y variantes según el Design System.
3. Formularios. Extraer estructura común y migrar altas de baterías, rangos, artículos y equipos; después personal y oficiales.
4. Modales. Consolidar ModalFrame y Radix Dialog con pruebas de foco, Escape, teclado, confirmación y cierre.
5. Préstamos. Caracterizar y unificar diálogos de devolución, selectores y utilidades coincidentes entre stock y préstamos.
6. Tablas y filtros. Reutilizar infraestructura sin forzar tablas de impresión o modelos de datos distintos.
7. Personal. Compartir identidad, formateo y campos; preservar tarjetas móviles y tabla de escritorio.
8. Configuración. Separar ConfigViews por catálogos, auditoría, usuarios y papelera.
9. Estado remoto. Descomponer useHomeData por responsabilidad, conservando cancelación e invalidación.
10. Página raíz. Migrar estado y operaciones a sus propietarios funcionales, reducir contratos del enrutador.
11. Features. Consolidar fronteras, rutas compatibles y APIs públicas.
12. Controles. Añadir límites por categoría, análisis de dependencias, conformidad de tokens y cobertura por capas.

Cada incremento se integra solo con CI verde. Las métricas de reducción no sustituyen pruebas de comportamiento. Evitar cambios masivos, un contexto global con todos los setters o componentes universales con variantes excesivas.
