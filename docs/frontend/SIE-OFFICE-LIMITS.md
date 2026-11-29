# Límites de descompresión de documentos Office

Antes de entregar un XLSX o DOCX a SheetJS o Mammoth, el servicio comprueba la estructura ZIP mediante yauzl y lee sus entradas secuencialmente sin acumular el contenido en memoria. La misma validación se ejecuta al publicar y al generar la vista.

Límites iniciales: 1024 entradas, 16 MiB por entrada y 32 MiB acumulados. Se rechazan tamaños incoherentes, entradas duplicadas, documentos cifrados y archivos sin las partes principales del formato solicitado. Los límites son conservadores y deben verificarse con documentos reales autorizados. No modifican el límite de carga de 4 MB existente.

La comprobación reduce el riesgo de expansión excesiva; no sustituye el aislamiento de los procesadores, ni limita de manera estricta su consumo de CPU o memoria. XLS binario y PDF requieren medidas específicas. Las pruebas cubren un XLSX válido, formato incorrecto y los tres presupuestos. Quedan pendientes fixtures DOCX reales y pruebas de recursos en un entorno aislado.
