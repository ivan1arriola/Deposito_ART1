# Aceptación operativa del catálogo SIE

La referencia funcional es [PLAN SIE](../PLAN%20SIE.md). La integración del frontend
(#124) superó los cinco workflows con 190 de 199 líneas modificadas cubiertas
(95,48 %). El PR #133 incorporó cinco pruebas específicas de Chromium; su ejecución
E2E fue correcta. No equivale a una prueba de las funciones desplegadas ni del
almacenamiento real.

## Condiciones de entrada

- Commit revisado y todos los controles CI aprobados.
- Vercel Preview protegido, sin promoción ni asignación de dominios de producción.
- Base PostgreSQL desechable, con credenciales exclusivas y sin datos reales. Confirmar
  el identificador de la rama de base de datos en el proveedor y su conexión exclusiva
  al preview, sin imprimir secretos. Compartir nombres de variables entre entornos
  no acredita aislamiento.
- Autenticación de prueba exclusiva del preview, con cuentas ADMIN y LECTURA; no
  reutilizar sesiones ni secretos de producción.
- Deshabilitar envíos y notificaciones reales en el entorno de aceptación.

Si no se acredita cualquiera de las condiciones, detener la prueba. No usar
la base de producción como alternativa.

## Preparación de la base desechable

Inicializar el esquema base y comprobar la existencia de la tabla usuario.
El parche versionado es `prisma/patches/20261129_add_catalogo_sie.sql`, no una
migración nueva en el directorio de Prisma Migrate. Aplicar únicamente a la
base desechable ya identificada, dentro de una transacción con parada ante error.
Verificar que exista la tabla, sus restricciones y su índice. Repetir el parche
para comprobar idempotencia. No ejecutar `prisma migrate reset` ni
`prisma db push` sobre una base compartida.

Registrar el recuento y una huella determinista de los datos de inventario
antes de la prueba y comparar después. Utilizar exclusivamente fixtures sintéticos.

## Matriz de aceptación

| Caso              | Criterio                                                               |
| ----------------- | ---------------------------------------------------------------------- |
| Catálogo inicial  | GET devuelve catálogo nulo y la interfaz informa el estado vacío.      |
| ADMIN             | Publica PDF, XLS, XLSX y DOCX, con incremento de revisión.             |
| LECTURA           | Consulta y descarga; POST rechazado sin modificar el catálogo.         |
| Sin sesión        | Las rutas privadas no permiten obtener metadatos ni originales.        |
| Descarga          | SHA-256, longitud y bytes coinciden con el fixture publicado.          |
| Revisión obsoleta | GET de archivo/vista y POST con revisión anterior devuelven conflicto. |
| Archivo inválido  | Rechazado y conserva original, revisión y huella anteriores.           |
| Concurrencia      | Dos reemplazos con igual revisión no se confirman ambos.               |
| Auditoría         | Una acción por publicación confirmada; ninguna por rechazo.            |
| Inventario        | Las huellas y recuentos de las tablas de inventario no varían.         |

## Aislamiento del procesamiento

Realizar primero una publicación y vista con el procesador local (flag ausente).
Después, únicamente en el preview aislado, configurar
`CATALOGO_SIE_ISOLATED_PROCESSING=1` y crear un nuevo deployment del mismo commit.
Verificar los cuatro formatos a través de las rutas reales. Comparar metadatos,
contenido visible y hashes de los originales con los resultados locales.
Comprobar que el bundle esté incluido en los manifiestos de Next.js mediante
`npm run check:sie-worker-trace`. Registrar fallos de ejecución del worker sin
divulgar rutas, secretos ni contenido de documentos. No habilitar fallback automático.

Las pruebas de capacidad y timeout ya existentes comprueban el contrato del
adaptador y el límite por instancia. Medir tiempos de respuesta y memoria en
preview antes de decidir una activación. No inferir concurrencia global a partir
de dos solicitudes a una instancia.

## Evidencia y cierre

Registrar commit, identificador del deployment protegido, identificación no
secreta de la base aislada, resultados por rol y formato, hashes de fixtures,
orientación y páginas de los PDF Office, resultados de auditoría e inventario.
No publicar documentos operativos reales ni tokens como artefactos.

Probar la muestra `GRP.A.Nº1.xls` únicamente en local si está disponible.
El diálogo nativo de impresión PDF requiere comprobación manual en navegador;
las pruebas automatizadas de descarga no lo reemplazan.

Eliminar los fixtures y el entorno desechable tras conservar evidencia no
sensible. La migración y activación del worker en producción requieren una
autorización explícita independiente.

## Estado de inspección del 30/11/2026

Vercel registra el commit 5eb372b del frontend en un deployment de producción
READY. No se localizaron previews de las ramas feat/sie-catalog-view ni
test/sie-browser-acceptance. Las variables de conexión figuran para los tres
entornos; no se verificó que los destinos sean distintos. No consta
NEXTAUTH_SECRET con destino preview en la lista consultada. Tampoco se observó
la variable de activación del worker. Estos datos son una fotografía de la
configuración, no una validación del runtime ni de la base de producción.
