# Procesadores documentales del catálogo SIE

Se separan PDF, Excel, Word y sanitización HTML en módulos específicos. El coordinador mantiene los formatos de respuesta y las funciones utilizadas por las rutas y el caso de uso. Se conservan los límites configurados y se corrige su aplicación: no se excede el presupuesto global de celdas ni se presentan hojas ocultas como alternativa. No se cambian las reglas de almacenamiento.

Las pruebas existentes de archivos PDF y Excel se conservan y se añaden regresiones para hojas visibles y eliminación de contenido activo. La revisión de los límites de descompresión, truncamiento y sanitización robusta se realizará como un incremento de seguridad separado antes de exponer la vista de Word. No se ha aplicado ninguna migración.
