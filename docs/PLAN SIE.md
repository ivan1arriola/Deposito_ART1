# CATÁLOGO DEL SIE con vista previa e impresión

## Ubicación y uso

Agregar **CATÁLOGO DEL SIE**, todo en mayúsculas, como opción propia del menú principal, **justo encima de Personal**, en escritorio y móvil. La pantalla mostrará el catálogo vigente, su nombre y la fecha de carga, con dos botones visibles: **Imprimir catálogo** y **Descargar original**.

El catálogo será la referencia oficial para consultar los mínimos del depósito. Funcionará como un documento de consulta independiente. Las cantidades del archivo se mostrarán tal como figuran en el documento, sin incorporarlas a las existencias S.I.E. ni usarlas para calcular saldos, entregas o devoluciones. En el formato **Inventario Físico** las cantidades son existencias de referencia del SIE, no mínimos del depósito, y se rotulan como "Existencias del Servicio de Intendencia del Ejército (SIE) — referencia" (SIE: Servicio de Intendencia del Ejército; el nombre del organismo se escribe con tilde en el rótulo propio de la app y los datos del archivo no se alteran).

Solo los roles `ADMIN` y `DESARROLLADOR` verán el desplegable **Subir o reemplazar catálogo**. Los usuarios del sistema con permiso de lectura podrán ver, imprimir y descargar. Se mostrará un único catálogo vigente. Una carga correcta abrirá la nueva vista previa. Una carga fallida conservará el catálogo anterior.

## Vista previa e impresión

| Formato                    | Vista directa                                                                        | Al pulsar **Imprimir catálogo**                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| **PDF**                    | Navegación por páginas y zoom.                                                       | Abrir la impresión del PDF completo con sus páginas originales.                                                                         |
| **Excel `.xls` y `.xlsx`** | Selector de hojas visibles y tabla paginada con los valores mostrados en el archivo. | Preparar todas las hojas visibles en su orden original, con saltos de página para incluir las filas que no aparecen en la vista actual. |
| **Word `.docx`**           | Títulos, párrafos, listas y tablas en su orden original.                             | Preparar una versión imprimible de ese contenido. El diseño puede variar respecto de Word.                                              |

El botón abrirá el diálogo del navegador, desde el que se podrá imprimir o guardar como PDF. La vista de impresión excluirá los menús y controles de la app. Para Office usará A4, con orientación horizontal en Excel y vertical en Word. Si el contenido supera el límite de impresión del visor, la app avisará y ofrecerá **Descargar original** para imprimirlo completo desde Office.

El límite será de **4 MB** por archivo. La muestra `GRP.A.Nº1.xls` se podrá subir directamente. La descarga conservará el archivo original byte por byte.

## Implementación

- Incorporar `catalogo_sie` a la navegación compartida. Usar un componente propio para la vista, la impresión y la carga. Actualizar el manual de usuario y documentar la ubicación en el sistema de diseño.
- Guardar el original y sus metadatos en PostgreSQL. Hacer el reemplazo y registrar la acción en auditoría dentro de una sola transacción. Si otro administrador publicó una revisión simultáneamente, pedir que se actualice la pantalla antes de reemplazar.
- Añadir rutas privadas bajo `/api/catalogo-sie` para consultar, publicar, visualizar y descargar. La impresión usará la misma autorización y revisión que la vista previa. Validar el tamaño y el formato real antes de publicar. Renderizar Office de forma temporal, con límites de recursos y sin ejecutar macros ni fórmulas.
- Preparar la migración versionada y validarla en un entorno aislado. Aplicarla en producción requerirá autorización explícita.

## Verificación

- Verificar la ubicación en el menú, la navegación por teclado y el uso en móvil. Probar publicación por administrador, consulta por usuarios autorizados y rechazo de accesos directos sin permiso.
- Probar vista, descarga e impresión con los cuatro formatos. Usar un Excel de varias hojas y más filas que una página de vista previa para comprobar que la impresión incluye el documento completo. Usar la muestra real solo para comprobar compatibilidad en local.
- Revisar saltos de página, columnas anchas y tablas de Word. Confirmar que una carga fallida o en conflicto conserva el catálogo vigente y que publicar o imprimir no altera el inventario. Ejecutar las pruebas del flujo y `npm run qa:strict`.

## Formato Inventario Físico

Si el Excel es un reporte "Inventario Físico" del SIE (una hoja, cuatro columnas: Articulo, Presentacion, Detalle, Cantidad), la vista muestra organismo, fecha, depósito y filtros, secciones plegables con su subtotal, búsqueda por código o detalle, filtro por sección y total general. Las cantidades negativas se marcan con "Negativo en SIE". Los subtotales son los del archivo. La fila del usuario emisor nunca se muestra ni se imprime. La impresión conserva las secciones expandidas, repite los encabezados de tabla y usa A4 horizontal. Si el archivo no calza exactamente, se usa la grilla genérica.
