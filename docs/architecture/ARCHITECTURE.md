# Arquitectura objetivo

## Contexto

Depósito ART1 es una aplicación logística con portal administrativo y personal, inventario, movimientos, asignaciones, préstamos, catálogos, trazabilidad y documentos. Su fuente de persistencia es PostgreSQL. La interfaz se entrega como aplicación web/PWA. Next.js App Router, React, TypeScript, Prisma y Tailwind son el stack de referencia.

## Decisión

Monolito modular orientado al dominio, con puertos y adaptadores cuando exista una frontera útil. Un despliegue principal y una base relacional. No introducir microservicios, brokers ni almacenes de estado global por defecto. Separar trabajos lentos de las solicitudes interactivas cuando haya una necesidad medida.

## Estructura objetivo

```text
src/
  app/                   # rutas, layouts, adaptadores HTTP
  features/              # módulos funcionales de interfaz
    prestamos/
      components/
      hooks/
      api/
      model/
  modules/               # dominio y aplicación del servidor
    prestamos/
      domain/
      application/
      infrastructure/
      index.ts
  infrastructure/        # conexión, identidad, correo, trabajos
  shared/                # contratos y utilidades realmente comunes
  components/ui/         # primitivas visuales reutilizables
  styles/                # tokens y estilos comunes
  generated/             # código generado; no editar
prisma/                  # esquema y evolución de datos
tests/                   # unitarias, integración y E2E
scripts/                 # automatización reproducible
docs/                    # normas y decisiones
public/                  # recursos públicos, nunca secretos
```

La estructura es destino progresivo: src/lib, src/types y los componentes actuales siguen funcionando durante la transición. No duplicar una feature y un módulo: la primera posee UI/cliente; el segundo posee reglas y casos de uso del servidor.

## Flujos

- Lectura: interfaz -> API -> consulta de aplicación -> repositorio -> base -> DTO.
- Escritura: API -> autenticación, autorización y validación -> caso de uso -> transacción -> respuesta -> invalidación de lecturas.
- Reporte: consulta autorizada -> modelo documental canónico -> renderizador.
- Notificación: operación confirmada -> trabajo persistente cuando proceda -> entrega y seguimiento.

Un Server Component puede llamar a una consulta de aplicación autorizada sin realizar HTTP contra sí mismo. El dominio no depende de transporte, UI ni persistencia. Los módulos publican contratos mínimos; no comparten sus implementaciones internas.

## Atributos de calidad

Integridad y confidencialidad primero; después disponibilidad, mantenibilidad y rendimiento medido. Mantener compatibilidad de URLs, permisos, datos históricos y formatos institucionales. Cada incremento debe ser reversible, verificable y delimitado.
