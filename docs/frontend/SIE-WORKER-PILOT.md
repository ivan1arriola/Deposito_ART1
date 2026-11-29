# Piloto de aislamiento de procesadores SIE

El piloto ejecuta los procesadores documentales existentes en un worker de Node.js empaquetado por esbuild. El proceso principal espera un mensaje de resultado y termina el worker al obtenerlo, ante un error o al superar 15 segundos. Los límites iniciales del heap JS son 96 MiB para la generación antigua, 16 MiB para la joven y 4 MiB de pila.

El empaquetado explícito evita depender de un cargador TypeScript en producción. Las pruebas construyen el mismo bundle en un directorio temporal y comprueban PDF, XLSX, errores y terminación por timeout. El paquete esbuild ya estaba en el lockfile como dependencia transitiva de tsx; se declara directamente como dependencia de desarrollo para este paso.

Este PR no cambia todavía las rutas HTTP. Antes de activar el worker se requiere verificar el trazado del archivo generado en Next.js/Vercel, el presupuesto de concurrencia y el manejo HTTP de errores de infraestructura. Los límites del worker no son un límite absoluto de memoria nativa ni un sandbox de seguridad. Se conservan los límites de archivos Office ya introducidos. No hay cambios de esquema ni de inventario.


## Presupuesto de concurrencia

El piloto admite un máximo de dos workers activos por instancia del proceso Node.js. Una tercera solicitud se rechaza inmediatamente con `SieWorkerCapacityError`, sin cola ni retención de archivos. El cupo se libera al terminar el worker, también ante errores o timeout. El límite es provisional: se debe medir el consumo real y ajustar antes de habilitar las rutas HTTP. No constituye un límite global entre instancias de Vercel. La integración HTTP deberá convertir la saturación en una respuesta 503 sin alterar el catálogo vigente.
