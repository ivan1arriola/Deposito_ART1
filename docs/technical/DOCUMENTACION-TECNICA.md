# Documentación técnica de Depósito ART1

**Sistema:** Depósito ART1, sistema web del Depósito General del Grupo de Artillería 105 mm N.º 1.

**Versión de referencia del paquete:** 6.10.4, según `package.json`.
**Fecha de actualización:** 29/11/2026.

## 1. Alcance y fuentes

Este documento describe la implementación observada en el repositorio y separa explícitamente las decisiones objetivo de las capacidades verificadas. No certifica el estado de una instalación desplegada ni sustituye los contratos funcionales, las normas de ingeniería o una revisión de seguridad.

Fuentes principales:

- [package.json](../../package.json): versión, dependencias y comandos.
- [schema.prisma](../../prisma/schema.prisma): modelos y relaciones persistentes.
- [page.tsx](../../src/app/page.tsx): composición principal, selección de vistas y operaciones del cliente.
- [navigation.config.tsx](../../src/app/components/home/navigation/navigation.config.tsx): árbol y etiquetas del menú.
- [navigation.tree.ts](../../src/app/components/home/navigation/navigation.tree.ts): filtrado de nodos según permisos de interfaz.
- [permissions.ts](../../src/lib/permissions.ts) y [user-role.ts](../../src/lib/user-role.ts): permisos por rol.
- [docs/README.md](../README.md): normas y documentos técnicos del repositorio.
- [DOMAIN.md](../architecture/DOMAIN.md): vocabulario e invariantes de negocio.

El esquema descrito es un subconjunto legible de Prisma. La fuente de verdad completa es `prisma/schema.prisma`; no interpretar los diagramas parciales como inventario exhaustivo de tablas.

## 2. Resumen del sistema

Depósito ART1 centraliza operaciones de personal, inventario de equipos, artículos, préstamos, movimientos, etiquetado, reportes y documentos. La interfaz principal usa Next.js App Router; la persistencia relacional está modelada con Prisma para PostgreSQL.

| Área           | Tecnología o responsabilidad observada                                         |
| -------------- | ------------------------------------------------------------------------------ |
| Aplicación web | Next.js 16, React 19 y TypeScript                                              |
| Presentación   | React y Tailwind CSS 4                                                         |
| API            | Route Handlers bajo `src/app/api/**`                                           |
| Identidad      | NextAuth y autorización de servidor                                            |
| Persistencia   | PostgreSQL, Prisma 7 y SQL en operaciones específicas                          |
| Pruebas        | Vitest y Playwright, según scripts y configuración del repositorio             |
| Documentos     | Rutas y componentes para PDF, impresión y exportaciones disponibles por módulo |

El paquete declara Node.js 24 como versión de CI en el README. Para dependencias de Node se usa `npm ci` desde el lockfile.

## 3. Arquitectura implementada y objetivo

### Implementación observada

La pantalla principal está compuesta en torno a `src/app/page.tsx`. Las vistas se separan en componentes bajo `src/app/components/**`; la navegación se declara en `navigation.config.tsx`; las rutas HTTP residen en `src/app/api/**`. La lógica de servidor está distribuida entre handlers, utilidades de `src/lib/**`, Prisma y consultas SQL.

La estructura no es todavía el monolito modular objetivo descrito en [ARCHITECTURE.md](../architecture/ARCHITECTURE.md). En particular, los documentos de arquitectura son un destino de migración progresiva y no prueba de que cada módulo, capa o control ya exista en esa forma.

### Vista de componentes

El diagrama muestra el recorrido desde la persona usuaria por la interfaz y la API hasta autorización, lógica de servidor y PostgreSQL. Los documentos y notificaciones son salidas o integraciones de algunos flujos.

```mermaid
flowchart LR
    U[Usuario]
    UI[Interfaz Next.js y React]
    API[Route Handlers de App Router]
    AUTH[Identidad y autorización]
    LIB[Handlers y lógica de src/lib]
    ORM[Prisma y consultas SQL]
    DB[(PostgreSQL)]
    DOC[PDF e informes]
    EXT[Correo y notificaciones push]

    U --> UI
    UI --> API
    API --> AUTH
    API --> LIB
    LIB --> ORM
    ORM --> DB
    API --> DOC
    API --> EXT
```

**Alternativa textual:** el usuario interactúa con la interfaz Next.js. Las operaciones que requieren el servidor llegan a Route Handlers, donde se resuelve la identidad y la autorización. Los handlers usan lógica de `src/lib` y persistencia mediante Prisma o consultas SQL hacia PostgreSQL. Algunas rutas o vistas producen documentos y algunas operaciones llaman integraciones de correo o notificaciones. El diagrama es una vista lógica; no especifica una topología de despliegue ni garantiza que cada solicitud use todos esos componentes.

## 4. Identidad, roles y permisos

`UserRole` define `ADMIN`, `DESARROLLADOR`, `EDITOR` y `READ_ONLY`. El tipo de cuenta `PERSONAL` usa una matriz de permisos propia y no amplía el acceso a los datos generales.

| Identidad o rol | Lectura general    | Escritura operativa | Administración                                         |
| --------------- | ------------------ | ------------------- | ------------------------------------------------------ |
| ADMIN           | Sí                 | Sí                  | Sí: usuarios, auditoría y configuración administrativa |
| DESARROLLADOR   | Sí                 | Sí                  | Sí: cuenta técnica con permisos administrativos        |
| EDITOR          | Sí                 | Sí                  | No administra usuarios ni consulta auditoría           |
| READ_ONLY       | Sí                 | No                  | No                                                     |
| PERSONAL        | Solo datos propios | No                  | Puede cambiar contraseña y contacto propios            |

La matriz de referencia está en `src/lib/permissions.ts`; `src/lib/user-role.ts` agrupa los roles administrativos y de escritura. Los handlers deben autorizar en el servidor; filtrar u ocultar opciones en el menú no reemplaza la autorización de una petición.

### Diagrama UML de secuencia: registro de un préstamo

El ejemplo corresponde al flujo de creación del préstamo en `POST /api/prestamos`. El handler valida la petición, escribe el agregado dentro de una transacción Prisma y registra auditoría después de la transacción.

```mermaid
sequenceDiagram
    actor Operador
    participant UI as Interfaz de préstamos
    participant API as POST /api/prestamos
    participant AUTH as authorizeRequest
    participant DB as Prisma y PostgreSQL
    participant AUD as logAudit

    Operador->>UI: Completa destinatario, actuante, fecha y equipos
    UI->>API: Envía la operación
    API->>AUTH: Comprueba write_data
    AUTH-->>API: Autoriza o rechaza
    API->>API: Valida CI, fechas, destinatario y cantidades
    API->>DB: Inicia transacción
    DB->>DB: Crea movimiento, destinatario, préstamo y equipos
    DB->>DB: Registra la persona actuante
    DB-->>API: Confirma el préstamo
    API->>AUD: Registra CREATE de PRESTAMO
    API-->>UI: Devuelve el préstamo serializado
    UI-->>Operador: Muestra resultado y opción de recibo
```

**Alternativa textual:** el operador llena el formulario y la interfaz envía la solicitud al handler. El servidor comprueba `write_data`; si autoriza, valida los campos, las fechas, el destinatario y las cantidades. Prisma guarda el movimiento, su destinatario, el préstamo activo, los equipos y el actuante dentro de una transacción. Tras confirmarla, el servidor registra la auditoría y devuelve el préstamo serializado. La interfaz muestra el resultado y puede ofrecer el recibo. Una petición no autorizada o inválida termina antes de confirmar el préstamo.

## 5. Modelo de dominio

Los conceptos centrales se agrupan en personal y catálogos, inventario, movimientos, préstamos, artículos, etiquetado, documentos y auditoría. Un movimiento conserva actor, fecha, tipo y detalle; las filas de detalle conectan la operación con sus equipos o artículos. Un préstamo es un movimiento con estado activo o historial de devolución. El saldo de artículos se deriva de movimientos de ingreso y egreso; no debe confundirse con el stock de equipos.

### Diagrama conceptual de dominio

SIE identifica el catálogo de referencia que se carga en la aplicación; no se dispone aquí de una expansión oficial de la sigla. El diagrama relaciona ese catálogo con las áreas operativas principales y muestra cómo estas producen documentos y trazabilidad.

```mermaid
flowchart TD
    PERSONAL[Personal]
    CATALOGOS[Grados, baterías y tallas]
    EQUIPOS[Equipos y stock]
    MOVIMIENTOS[Movimientos]
    PRESTAMOS[Préstamos]
    ARTICULOS[Artículos y sus movimientos]
    ETIQUETADO[Etiquetado, cajas y códigos SIE]
    DOCUMENTOS[Hojas, recibos e informes]
    ACTOR[Usuario autenticado]
    AUDITORIA[Auditoría]

    CATALOGOS --> PERSONAL
    PERSONAL --> MOVIMIENTOS
    ACTOR --> MOVIMIENTOS
    MOVIMIENTOS --> EQUIPOS
    MOVIMIENTOS --> PRESTAMOS
    PERSONAL --> ARTICULOS
    ARTICULOS --> DOCUMENTOS
    EQUIPOS --> ETIQUETADO
    PERSONAL --> DOCUMENTOS
    MOVIMIENTOS --> DOCUMENTOS
    ACTOR --> AUDITORIA
    MOVIMIENTOS --> AUDITORIA
```

**Alternativa textual:** los catálogos de grados, baterías y tallas clasifican personas. Un usuario autenticado registra movimientos que se relacionan con personal y equipos; los préstamos son un tipo de movimiento con ciclo de devolución. Los artículos tienen su propio catálogo y movimientos de stock, que pueden documentar una entrega a personal. Los equipos se relacionan con cajas y códigos SIE para etiquetado. Hojas, recibos e informes presentan datos de estas áreas. La auditoría vincula al actor con operaciones que dejan trazabilidad.

## 6. Modelo de datos y diagramas ER

Los siguientes diagramas entidad-relación (ERD) presentan relaciones y entidades principales declaradas en `schema.prisma`. Se omiten atributos no esenciales y varias tablas auxiliares; los nombres se normalizan para facilitar su lectura. Las cardinalidades reflejan las relaciones Prisma visibles, no reglas adicionales que no estén codificadas en el esquema.

### 6.1 Personal e identidad

El diagrama resume las relaciones entre cuentas de usuario, rangos, personal, baterías, sesiones, auditoría y tallas.

```mermaid
erDiagram
    USUARIO ||--o{ SESION : posee
    USUARIO ||--o{ AUDITORIA : ejecuta
    RANGO ||--o{ USUARIO : clasifica
    RANGO ||--o{ PERSONAL : clasifica
    BATERIA ||--o{ PERSONAL : agrupa
    PERSONAL ||--o{ PERSONAL_TALLA : tiene
    TALLA_TIPO ||--o{ PERSONAL_TALLA : define
```

**Alternativa textual:** un usuario puede tener varias sesiones y generar varias entradas de auditoría. Un rango puede estar asociado a varios usuarios y personas. Una batería puede agrupar a varias personas. Cada registro de talla enlaza una persona con un tipo de talla; la clave compuesta de `PERSONAL_TALLA` evita más de un valor por persona y tipo de talla. La relación de batería con personal es opcional desde la persona.

### 6.2 Movimientos y préstamos

El diagrama muestra cómo el actor registra movimientos, cómo se enlazan sus destinatarios y detalles de equipo o artículo, y cómo se representa el ciclo de los préstamos.

```mermaid
erDiagram
    USUARIO ||--o{ MOVIMIENTO : registra
    MOVIMIENTO ||--o{ MOVIMIENTO_EQUIPO : detalla
    EQUIPO ||--o{ MOVIMIENTO_EQUIPO : participa
    MOVIMIENTO ||--o| MOVIMIENTO_DESTINATARIO_PERSONAL : identifica
    PERSONAL ||--o{ MOVIMIENTO_DESTINATARIO_PERSONAL : recibe
    MOVIMIENTO ||--o| MOVIMIENTO_DESTINATARIO_EXTERNO : identifica
    PERSONA_EXTERNA ||--o{ MOVIMIENTO_DESTINATARIO_EXTERNO : recibe
    MOVIMIENTO ||--o| PRESTAMO_ACTIVO : mantiene
    MOVIMIENTO ||--o| PRESTAMO_HISTORIAL : archiva
    USUARIO ||--o{ PRESTAMO_HISTORIAL : recibe_devolucion
    MOVIMIENTO ||--o{ MOVIMIENTO_ARTICULO : detalla
    ARTICULO ||--o{ MOVIMIENTO_ARTICULO : participa
```

**Alternativa textual:** cada movimiento lo registra un usuario y puede tener varias filas de equipos o artículos. Cada fila conecta un equipo o artículo con la operación y su cantidad. El destinatario del movimiento puede representarse como personal o persona externa. Un movimiento de préstamo puede tener un registro activo o un registro de historial de devolución. El usuario que recibe la devolución se guarda en el historial cuando está disponible.

### 6.3 Inventario, artículos y etiquetado

El diagrama muestra por separado las operaciones de stock de equipos y de artículos, junto con las relaciones de ubicación, cajas y códigos SIE.

```mermaid
erDiagram
    TIPO_EQUIPO ||--o{ EQUIPO : clasifica
    EQUIPO ||--o{ STOCK_OPERACION_EQUIPO : cambia
    STOCK_OPERACION ||--o{ STOCK_OPERACION_EQUIPO : agrupa
    EQUIPO ||--o{ EQUIPO_CODIGO_SIE : identifica
    ESTANTERIA ||--o{ CAJA : ubica
    CAJA ||--o{ CAJA_EQUIPO : contiene
    EQUIPO ||--o{ CAJA_EQUIPO : referencia
    CAJA ||--o{ CAJA_EQUIPO_CODIGO_SIE : etiqueta
    EQUIPO_CODIGO_SIE ||--o{ CAJA_EQUIPO_CODIGO_SIE : vincula
    ARTICULO ||--o{ ARTICULO_STOCK_MOVIMIENTO : registra
    ARTICULO_ENTREGA_PERSONAL ||--o{ ARTICULO_STOCK_MOVIMIENTO : respalda
    PERSONAL ||--o{ ARTICULO_ENTREGA_PERSONAL : destinatario
    PERSONAL ||--o{ ARTICULO_ENTREGA_PERSONAL : ordenante
    USUARIO ||--o{ ARTICULO_ENTREGA_PERSONAL : registra
```

**Alternativa textual:** el tipo clasifica equipos; operaciones de stock agrupan cambios de cantidad para equipos. Un equipo puede tener códigos SIE y aparecer en cajas. Cada caja se ubica en una combinación de estantería y piso, contiene equipos y puede enlazar códigos SIE mediante tablas de unión. El stock de artículos se registra como movimientos de ingreso o egreso. Una entrega a personal puede generar movimientos de egreso y guarda persona destinataria, persona ordenante y usuario que registra.

### Entidades importantes y criterio de lectura

- `PERSONAL.baja` marca la situación actual; los reportes de personal activo deben excluir `baja = true`, sin eliminar transacciones históricas.
- `MOVIMIENTO` y sus tablas de detalle conservan entregas, devoluciones, asignaciones y préstamos.
- `PRESTAMO_ACTIVO` y `PRESTAMO_HISTORIAL` representan estados distintos del ciclo del préstamo; no son entidades independientes del movimiento.
- `STOCK_OPERACION` registra operaciones de stock de equipos. `ARTICULO_STOCK_MOVIMIENTO` registra ingresos y egresos de artículos.
- `existenciaSie` en `EQUIPO` es un dato de referencia; no sustituye el cálculo de existencia del depósito.
- `PERSONAL_HISTORIAL` conserva instantáneas de información de baja y está definido sin relaciones Prisma hacia `PERSONAL`.
- IDs `BigInt` se serializan como cadenas cuando cruzan JSON; las fechas civiles y los instantes deben conservar el formato y la zona correspondientes.

## 7. Navegación funcional

El menú de sistema se define como árbol en `navigation.config.tsx`. `visibleNavigation` filtra nodos marcados como `adminOnly` o `writeOnly` según permisos de interfaz. Los permisos reales siguen verificándose en servidor.

### Diagrama de navegación

El menú del usuario del sistema conduce a los módulos operativos y administrativos. El acceso Personal abre directamente la ficha propia y no muestra el menú general.

```mermaid
flowchart TD
    LOGIN[Inicio de sesión]
    SYSTEM[Usuario del sistema]
    PERSONAL[Acceso Personal]
    HOME[Página Principal]
    SIE[Catálogo del SIE]
    PERSONNEL[Personal]
    OFFICERS[Oficiales]
    STOCK[Stock]
    LABELS[Etiquetado]
    SIZES[Resumen de tallas]
    LOANS[Préstamos]
    ARTICLES[Artículos]
    CONFIG[Configuración]
    DOCS[Manuales]

    LOGIN --> SYSTEM
    LOGIN --> PERSONAL
    SYSTEM --> HOME
    SYSTEM --> SIE
    SYSTEM --> PERSONNEL
    SYSTEM --> OFFICERS
    SYSTEM --> STOCK
    SYSTEM --> LABELS
    SYSTEM --> SIZES
    SYSTEM --> LOANS
    SYSTEM --> ARTICLES
    SYSTEM --> CONFIG
    SYSTEM --> DOCS
    PERSONAL --> PROFILE[Mi ficha y acciones propias]
```

**Alternativa textual:** desde la pantalla de inicio se elige el acceso del sistema o el acceso Personal. El usuario del sistema llega a la Página Principal y puede navegar al catálogo SIE, personal, oficiales, stock, etiquetado, tallas, préstamos, artículos, configuración o manuales, sujeto a sus permisos. La cuenta Personal abre su propia ficha y acciones permitidas, sin el menú operativo general.

La estructura resumida de las opciones es:

| Grupo             | Destinos principales                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| Personal          | Personal subalterno, hoja matriz, resumen de equipo, movimientos fuera de hoja, bajas y devoluciones |
| Oficiales         | Oficiales, suboficiales y resúmenes                                                                  |
| Stock             | Catálogo, tipos, unificación, existencias, operaciones e historial                                   |
| Etiquetado        | Códigos SIE, cajas e impresión                                                                       |
| Resumen de tallas | Panel general y cortes por población                                                                 |
| Préstamos         | Registro, vigentes, historial y asignaciones a recintos                                              |
| Artículos         | Catálogo, ingresos, entregas e historial                                                             |
| Configuración     | Grados, baterías, firmas, usuarios, auditoría y papelera                                             |

## 8. API y casos de uso

Las rutas bajo `src/app/api/**` son adaptadores HTTP; validan entradas, autorizan peticiones y llaman a lógica de `src/lib/**` o Prisma. El catálogo agrupado de rutas está en [CATALOG.md](../api/CATALOG.md). Ejemplos:

| Familia                                               | Responsabilidad                                            |
| ----------------------------------------------------- | ---------------------------------------------------------- |
| `/api/auth/**`                                        | Inicio, sesión y operaciones de credenciales               |
| `/api/personal/**`                                    | Fichas, bajas, reactivación, observaciones y perfil propio |
| `/api/equipos/**`, `/api/stock/**`                    | Catálogo, stock y trazabilidad                             |
| `/api/registros/**`, `/api/prestamos/**`              | Movimientos, préstamos, devoluciones y recibos             |
| `/api/articulos/**`                                   | Catálogo, movimientos y entregas de artículos              |
| `/api/etiquetado/**`, `/api/catalogo-sie/**`          | Cajas, códigos y catálogo SIE                              |
| `/api/auditoria/**`, `/api/papelera/**`               | Auditoría y restauración según autorización                |
| `/api/hoja-de-entrega/**`, `/api/hojas-de-entrega/**` | Hojas y documentos de entrega                              |

La ruta `POST /api/prestamos` requiere `write_data`, valida los datos de la operación, inserta movimiento y detalles dentro de una transacción, luego registra auditoría y devuelve el préstamo serializado. La ruta `PUT /api/prestamos/{prestamoId}/devolucion` valida préstamo activo y fecha, ejecuta la operación de devolución dentro de transacción y registra auditoría. Los detalles de contrato y permisos deben comprobarse en el handler correspondiente antes de depender de una ruta.

## 9. Integridad, historial y auditoría

- Las verificaciones de autorización se realizan en servidor; el rol enviado por el cliente no es autoridad.
- Las operaciones relacionadas de préstamos y de stock de artículos usan transacciones en los handlers inspeccionados.
- Los movimientos y devoluciones son datos históricos. Una corrección no debe convertirlos en una eliminación de evidencia ni duplicar efectos.
- La auditoría registra actor, acción, entidad y detalle. En los flujos de préstamo observados, la escritura de auditoría ocurre después de confirmar la transacción del movimiento.
- Los reportes de personal activo excluyen registros con `baja = true`; las consultas históricas conservan las referencias de las operaciones.
- El saldo de equipos y el saldo de artículos son dominios distintos. No reemplazar indisponibilidad de datos por cero ni usar existencia SIE como saldo calculado.
- Los cambios del esquema se gestionan mediante los archivos SQL, migraciones y scripts del proyecto. No se ejecutan migraciones ni cambios destructivos sobre una base de producción sin autorización explícita.

## 10. Estructura del repositorio y operación de desarrollo

La tabla siguiente relaciona las rutas principales del repositorio con el tipo de contenido que mantienen.

| Ruta                                                              | Contenido                                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------- |
| `src/app/`                                                        | App Router, interfaz, páginas y Route Handlers                |
| `src/app/components/`                                             | Navegación, vistas, formularios y documentos                  |
| `src/lib/`                                                        | Autorización, acceso a datos, reglas y servicios del servidor |
| `prisma/schema.prisma`                                            | Modelos y relaciones Prisma                                   |
| `prisma/schema-base.sql`, `prisma/patches/`, `prisma/migrations/` | Esquema SQL y evolución persistente                           |
| `tests/`                                                          | Pruebas automatizadas, incluidas suites E2E                   |
| `docs/`                                                           | Normas, decisiones y documentación                            |
| `public/docs/`                                                    | Manuales y documentos servidos como recursos públicos         |

Comandos de referencia para desarrollo y verificación:

```text
npm ci
npm run prisma:generate
npm run dev
npm run qa:strict
npm run docs:manual
```

`npm run docs:manual` genera el PDF publicado a partir de `public/docs/manual-usuario-final.md`. La batería `qa:strict` ejecuta controles del proyecto; para cambios de documentación, los controles de texto y formato son los más directamente relacionados. No exponer valores de variables de entorno ni utilizar datos productivos en pruebas.

## 11. Límites y temas que requieren verificación

- La arquitectura modular descrita en documentos normativos es objetivo progresivo; no afirmar que toda la aplicación ya está separada en módulos de dominio.
- El diagrama de componentes no define servidores, red, almacenamiento de archivos ni proveedores del entorno desplegado.
- La disponibilidad de correo, notificaciones push, impresión y descargas depende de configuración y navegador; este documento no valida una instalación particular.
- Los nombres y permisos pueden cambiar. Para tareas sensibles, consultar el rol asignado y el código vigente; el menú visual no basta para determinar una autorización de servidor.
- Las métricas de disponibilidad, rendimiento y recuperación no se presuponen. Consultar el runbook y la configuración real del entorno.
