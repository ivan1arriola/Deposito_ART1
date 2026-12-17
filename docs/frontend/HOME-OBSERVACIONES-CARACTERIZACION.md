# Caracterización de observaciones de personal en Home

Base: `d6500b690d14fa652ed4884fe717dff596a451f4`. Continuación del [plan de Home](HOME-SELECTORS-REFACTOR.md).

La prueba abre Observación desde el menú de una fila real con sesión y datos sintéticos. Provoca un error de lectura y comprueba que el diálogo lo muestra. Al cerrarlo y volver a abrirlo, carga la observación, comprueba que editar repone el texto y que cancelar la edición limpia el borrador. Cierra con Escape la confirmación de borrado sin cerrar el diálogo de observaciones. Verifica que las únicas solicitudes de observaciones son las dos lecturas. La prueba de solo lectura comprueba que no aparece la acción.

El contrato atraviesa Home, la vista de personal y sus diálogos. No modifica el producto, las reglas, el esquema ni los controles. Al cerrar una fila con su lectura pendiente y abrir otra, la primera respuesta no sustituye el listado ni termina la carga de la segunda; el borrador se conserva al llegar la lectura correcta. Las escrituras simuladas comprueban que un error de guardado conserva el borrador, se recarga la lista al crear o editar con éxito, y la eliminación confirmada recarga el listado. El caso registra secuencia, destino y cuerpo de cada solicitud; no realiza ninguna escritura real. No se usa una base de datos ni se leen datos reales.

Para repetir con el navegador de Playwright instalado:

```bash
npx playwright test --project=chromium -g 'Observaciones de personal|Personal READ_ONLY'
```
