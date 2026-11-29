# Seguridad y privacidad

## Identidad

NextAuth y autorización de servidor son las referencias actuales. Mantener los roles ADMIN, DESARROLLADOR, EDITOR y READ_ONLY y las restricciones de cuentas personales hasta aprobar una política distinta. El usuario personal accede exclusivamente a sus recursos permitidos. No confiar en IDs, roles o permisos enviados por el navegador. Probar autorización por objeto y acción para lectura, escritura, exportación y restauración.

## Controles

Denegar por defecto. Validar entradas y límites de tamaño; proteger mutaciones frente a CSRF según mecanismo de sesión; limitar intentos de login, recuperación y operaciones costosas. Revisar cookies, caducidad y revocación en entornos distribuidos. No omitir autorización por conveniencia de caché. Contraseñas con hash apropiado, tokens de recuperación limitados y de un solo uso, sin secretos en logs.

Minimizar datos personales y operativos en API, documentos, logs y telemetría. No usar datos reales en pruebas ni publicar información sensible, adjuntos o copias de base. Las rutas de diagnóstico no exponen credenciales, conexión ni detalles internos. Descargar reportes mediante autorización de servidor, sin enlaces públicos permanentes por defecto.

## Gestión

Variables de entorno y secretos fuera del repositorio y del cliente; separar credenciales de desarrollo, CI y producción. Aplicar mínimo privilegio a base, servicios e integraciones. Mantener dependencias y lockfile revisados. Revisar alertas de seguridad, rotación y registro de accesos conforme a política institucional.

Los cambios de permisos, retención, auditoría y tratamiento de datos requieren aprobación expresa. No declarar cumplimiento normativo o ausencia de vulnerabilidades sin evidencia.
