# Piloto de aislamiento de procesadores SIE

El piloto ejecuta los procesadores documentales existentes en un worker de Node.js empaquetado por esbuild. El proceso principal espera un mensaje de resultado y termina el worker al obtenerlo, ante un error o al superar 15 segundos. Los límites iniciales del heap JS son 96 MiB para la generación antigua, 16 MiB para la joven y 4 MiB de pila.

El empaquetado explícito evita depender de un cargador TypeScript en producción. Las pruebas construyen el mismo bundle en un directorio temporal y comprueban PDF, XLSX, errores y terminación por timeout. El paquete esbuild ya estaba en el lockfile como dependencia transitiva de tsx; se declara directamente como dependencia de desarrollo para este paso.

Este PR no cambia todavía las rutas HTTP. Antes de activar el worker se requiere verificar el trazado del archivo generado en Next.js/Vercel, el presupuesto de concurrencia y el manejo HTTP de errores de infraestructura. Los límites del worker no son un límite absoluto de memoria nativa ni un sandbox de seguridad. Se conservan los límites de archivos Office ya introducidos. No hay cambios de esquema ni de inventario.

## Presupuesto de concurrencia

El piloto admite un máximo de dos workers activos por instancia del proceso Node.js. Una tercera solicitud se rechaza inmediatamente con `SieWorkerCapacityError`, sin cola ni retención de archivos. El cupo se libera al terminar el worker, también ante errores o timeout. El límite es provisional: se debe medir el consumo real y ajustar antes de habilitar las rutas HTTP. No constituye un límite global entre instancias de Vercel. La integración HTTP deberá convertir la saturación en una respuesta 503 sin alterar el catálogo vigente.

## Empaquetado de producción

`npm run build` genera `build/sie-document-worker.cjs` antes de Next.js y ejecuta `npm run check:sie-worker-trace` después. La configuración de trazado incluye únicamente el bundle en las rutas de publicación y vista previa. El control falla si falta el archivo o si cualquiera de los dos manifiestos de Next.js no lo referencia.

La referencia es relativa a cada manifiesto, no al directorio de ejecución. No se activa todavía el worker desde las rutas HTTP. La comprobación del manifiesto es necesaria pero no demuestra por sí sola que la función desplegada en Vercel pueda ejecutarlo: falta una prueba de ejecución en un entorno de preview aislado.

## Adaptador de procesamiento aislado

`createSieWorkerProcessor` ofrece dos operaciones, `probe` y `preview`, sin exponer Worker Threads al caso de uso. Traduce la capacidad agotada y el timeout mediante clases de error específicas. El rechazo documental durante la publicación se traduce a `invalid`. Un rechazo al visualizar un documento ya publicado o un fallo inesperado del transporte se traduce a `internal`; no se propagan mensajes internos del worker. Una respuesta incompatible con el modo o el formato solicitado también se considera interna.

El adaptador permanece en el piloto: las rutas de producción aún no lo consumen. Las pruebas verifican el bundle real con PDF y la traducción de fallos mediante transporte inyectado. Antes de activar el adaptador se debe comprobar el bundle desplegado, el límite de concurrencia efectivo y la política de errores de vista previa para documentos ya almacenados.

## Integración HTTP controlada

La publicación y la vista previa pueden utilizar el adaptador aislado mediante la variable de servidor `CATALOGO_SIE_ISOLATED_PROCESSING=1`. Si no está definida o tiene otro valor, se conserva el procesador local. No hay fallback automático tras un fallo del worker. El bundle se resuelve desde `process.cwd()` y su ubicación debe verificarse en Vercel Preview antes de activar la configuración en producción.

La vista previa mantiene autorización, revisión y respuestas privadas sin caché. La capacidad agotada devuelve 503, el timeout 504 y un fallo inesperado 500. No se modifica la descarga del original, la persistencia, el esquema o el inventario. Los límites de concurrencia son por instancia del proceso, no globales.
