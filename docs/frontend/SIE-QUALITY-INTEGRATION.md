# Integración del catálogo SIE con los controles de calidad

Se conserva el plan de docs/PLAN SIE.md como fuente de requisitos. Este incremento corrige las regresiones detectadas por CI: archivo PDF.js de terceros y documentación Neon vendorizada fuera del formateo, importación de pruebas obsoleta, dependencias sin consumidores, revisión duplicada en las rutas y validación de PDF mediante pdf-lib. Las reglas de código propio se mantienen.

La interfaz de vista previa, carga e impresión y su integración en el router siguen pendientes. Las dependencias de visor y procesamiento adicional se incorporarán cuando exista un consumidor real. No se modifica el esquema ni se ejecuta ninguna migración.
