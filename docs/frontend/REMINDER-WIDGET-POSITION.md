# Posición del widget de recordatorios

useWidgetPosition encapsula la esquina persistida, la recuperación de valores válidos, los márgenes por dispositivo, el límite lateral del menú y sus observadores. El componente padre conserva los eventos de puntero, la previsualización durante el arrastre y el control de apertura. La extracción no añade nuevas API web: conserva ResizeObserver con fallback de resize, su limpieza y la clave de almacenamiento existente.

Se prueban la recuperación de esquina, la persistencia, los márgenes móviles, la visibilidad y dimensiones del menú, y la desconexión del observador. Queda pendiente extraer el arrastre a un hook propio y verificar el comportamiento en navegador. No se cambia la norma visual ni la gestión de tareas.
