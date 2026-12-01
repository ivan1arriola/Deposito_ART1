# Estado de devolución compartido

usePrestamoReturn reemplaza la lógica duplicada de StockView y FormulariosPrestamosView. Cada consumidor mantiene su propia instancia del estado, con fechas por préstamo, borradores por equipo y diálogo activo. No se introduce contexto global ni persistencia.

Conserva la fecha por defecto, fecha recordada, estado de entrega por defecto, comentarios recortados, payload y cierre tras invocar el callback. Los cambios de equipo usan actualización funcional para preservar ambos campos aun cuando ocurren en el mismo ciclo de render. Las operaciones remotas y cálculos de stock permanecen en sus propietarios.

Tres pruebas de caracterización verifican aislamiento, actualizaciones sucesivas, payload, fecha recordada y cancelación.
