# Destinatario y autorización compartidos

PrestamoRecipientFields centraliza la clase de préstamo, selección interna, modalidad pendiente y actuante. PrestamoExternalFields concentra los cinco campos del destinatario externo. Ambos son controlados, con contratos independientes, y reutilizan las primitivas militares y DestinatarioSearchSelect.

StockView y FormulariosPrestamosView conservan sus respectivos contenedores, ayudas, distribución de actuante y resumen. La variante detallada conserva placeholders específicos y el mensaje de edición posterior. Los cambios se comunican mediante los mismos nombres de campo y callbacks. No se modifican opciones, permisos, reglas de selección, normalización, validación ni persistencia.

Las tres pruebas caracterizan modalidades, callbacks, selección y bloqueo. La edición administrativa se mantiene sin cambios hasta su propia migración.
