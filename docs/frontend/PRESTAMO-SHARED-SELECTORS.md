# Selectores y utilidades compartidos de préstamos

Stock y formularios de préstamos contenían cinco implementaciones idénticas. Se trasladan a módulos independientes en views/prestamos: buildDestinatarioOptions, buildActuanteOptions, prestamoClaseLabel, reciboHref y estado-options. Los módulos anteriores reexportan los contratos para conservar consumidores existentes, incluidos ArticuloEntregaPersonalView y PrestamoList.

Se conserva el orden alfabético español, separación de categorías, inclusión de oficiales, suboficiales y sargentos como actuantes, prioridad del mando cuando se repite una CI, etiquetas, estados y codificación de identificadores de recibo. No se modifica ninguna regla de permisos ni persistencia.

Las pruebas caracterizan las reglas y verifican que los dos módulos anteriores apuntan a las mismas implementaciones. Se evita modificar las vistas mientras el PR de estado de devolución está en revisión.
