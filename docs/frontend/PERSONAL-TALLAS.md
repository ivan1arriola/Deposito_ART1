# Campos compartidos de tallas

Incremento de la fase 3 del plan de migración. Las altas de subalternos y de oficiales/suboficiales reutilizan `PersonalTallasFields`, compuesto por `FormField` y `Select` del sistema de diseño militar.

El componente recibe valores controlados, opciones por clave y un callback de cambio. Conserva el orden de `TALLA_KEYS`, las opciones de cada consumidor, la opción vacía y los eventos originales. No normaliza, valida ni persiste datos: esas responsabilidades permanecen en sus propietarios actuales.

Las pruebas verifican nombres accesibles, orden, valores, opciones y cambios, incluido el borrado. No se modifican las restantes secciones del formulario ni las reglas de registro.
