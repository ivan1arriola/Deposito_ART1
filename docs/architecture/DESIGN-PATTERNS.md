# Patrones de diseño

Los patrones se aplican para resolver problemas concretos, no como requisito de cantidad. La arquitectura es un monolito modular; las implementaciones actuales en src/lib son incrementos hacia la estructura objetivo.

## Implementaciones de referencia

- Composite y Composition: árbol de navegación y composición de componentes React; consultar docs/frontend/STANDARD.md.
- Chain of Responsibility: resolución de destinatarios; consultar [DESTINATARIO-RESOLUTION.md](DESTINATARIO-RESOLUTION.md).
- Strategy: reglas de movimientos; consultar [MOVIMIENTO-STRATEGY.md](MOVIMIENTO-STRATEGY.md).
- Command: devolución de préstamos; consultar [PRESTAMO-COMMAND.md](PRESTAMO-COMMAND.md).
- Repository, Adapter, Factory, Unit of Work, Specification e inyección de dependencias: stock de artículos; consultar [ARTICULO-STOCK-PATTERNS.md](ARTICULO-STOCK-PATTERNS.md).
- State, Mapper, Observer, Facade y Decorator: préstamos y notificaciones; consultar [PRESTAMO-STATE-NOTIFICATIONS.md](PRESTAMO-STATE-NOTIFICATIONS.md).

Estas referencias no implican una migración completa de todos los módulos ni que cada variante corresponda literalmente a una implementación orientada a objetos de GoF.

## Reglas de incorporación

- Justificar el patrón por una responsabilidad, variación o frontera real.
- Mantener un contrato público principal por archivo y evitar dependencias circulares.
- Los contratos de aplicación no deben importar el cliente de persistencia generado. Los adaptadores realizan esa traducción.
- Preservar límites transaccionales, permisos, datos históricos y contratos HTTP.
- Añadir pruebas de caracterización y verificar los controles estrictos antes de integrar.
- No introducir abstracciones sin consumidores ni duplicar reglas de negocio.
