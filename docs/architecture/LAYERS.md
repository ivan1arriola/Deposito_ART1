# Capas y reglas de dependencia

## Responsabilidades

- Presentación: renderizar, interacción, validación de experiencia, estados de carga y error. No decide reglas de negocio ni confía en permisos de cliente.
- Transporte: route.ts traduce HTTP, valida entradas, identifica al actor y llama a un caso de uso; serializa DTO y errores.
- Aplicación: coordina comandos, consultas, autorización específica, transacciones y puertos. No importa React ni NextResponse.
- Dominio: entidades, valores, invariantes y funciones puras; no importa Prisma, Next.js, React, fetch, variables de entorno ni adaptadores.
- Infraestructura: implementa puertos, consultas Prisma/SQL, correo, archivos y observabilidad. No decide políticas de negocio.
- Composición: conecta implementaciones con puertos; reside en servidor y no se exporta al cliente.

## Dependencias permitidas

Presentación -> contratos compartidos y cliente API. Transporte -> aplicación y composición. Aplicación -> dominio y puertos. Infraestructura -> puertos y tipos de dominio necesarios. Dominio -> utilidades puras explícitamente compartidas. Shared no depende de features, módulos ni app.

Un módulo puede usar la API pública de otro, nunca sus detalles internos. Los cambios que afecten varios módulos se coordinan mediante un caso de uso explícito, evitando ciclos. Separar exports públicos de servidor y cliente; no usar un barrel que mezcle secretos con tipos compartidos. Marcar adaptadores exclusivos de servidor con server-only.

## Convenciones

Preferir composición y funciones pequeñas a jerarquías de clases. Crear repositorios solo donde encapsulen consultas, transacciones o una frontera real. No crear una interfaz genérica CRUD para todas las entidades. DTO de transporte, modelo de dominio y modelo Prisma no son intercambiables por defecto. Mantener nombres que expresen intención; funciones puras sin efectos ocultos.

## Criterios de revisión

Una función nueva tiene propietario y motivo de cambio claro. No aumentar God Components, God Hooks, Fat Controllers ni contextos globales. No trasladar una responsabilidad intacta a otro archivo para cumplir un límite. Dependency Cruiser y el gate AST existente son controles mínimos; reglas futuras deben verificarse antes de declararlas activas.
