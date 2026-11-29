# Arquitectura frontend

Next.js App Router y React. Tailwind CSS 4 es el motor de estilos vigente; las primitivas existentes se reutilizan. El Design System es obligatorio. Para toda modificación frontend también es obligatoria la norma [Modern Web Guidance](./MODERN-WEB-GUIDANCE.md), que define cómo consultar guías de plataforma web, evaluar compatibilidad, aplicar progressive enhancement y documentar evidencia.

## Composición

page.tsx y layouts deben componer rutas, sesión y estructura común, no poseer estados de negocio. Cada feature posee sus formularios, consultas, mutaciones y componentes. El AppShell mantiene navegación, menú, búsqueda global y servicios de UI comunes. Mantener los ítems visibles del menú.

Migrar vistas actuales a rutas reales solo con pruebas de enlaces, historial, acceso directo, permisos y retorno desde perfiles. Conservar rutas y reportes existentes durante la transición. Usar Server Components donde aporten valor y Client Components para interactividad, evitando serializar datos innecesarios.

## Estado

Estado remoto: consulta con cancelación, deduplicación y manejo de obsolescencia; invalidar datos afectados después de mutación confirmada. Estado de formulario: local a la feature. Estado derivado: calcular en render o función pura, no duplicarlo mediante efectos. Flujos mutuamente excluyentes: reducer o unión discriminada. Filtros navegables: URL cuando sea compatible. No añadir un contexto global con todos los setters.

TanStack Query, Zod o bibliotecas de formularios son opciones evaluables, no requisitos ni dependencias instaladas por esta norma. Evitar reintentos de mutaciones sin idempotencia.

## Experiencia

Distinguir carga, error, vacío, datos obsoletos, sin permiso y éxito. No sustituir error por cero. Preservar borradores ante fallos y advertir salida si hay cambios sin guardar. Formularios con etiquetas, errores accesibles, teclado y foco. Mantener guardar explícito para SIE y operaciones relevantes. Los modales deben gestionar foco y cierre accidental.

No mover un God Component a un God Hook. Medir cohesión, dependencias y comportamiento, no solo líneas. Pruebas de caracterización antes de extracción; E2E para navegación y flujos críticos.

## Navegación del AppShell

HomeMobileHeader y AppShellSidebar comparten AppShellBrand y NavigationIconButton. MainNavigation compone los destinos de navigation.config.tsx y los contratos de navigation.types.ts. NavigationButton gestiona el estado activo; NavigationGroup gestiona expansión y foco; NavigationPopover selecciona la variante opaca de Radix. navigation.styles.ts reutiliza tokens globales sin crear otra paleta. La autorización real sigue en servidor. Las pruebas de conformidad de clases son controles estáticos; no sustituyen mediciones de contraste, reflow ni revisión visual.

### Composite de navegación

La configuración declara un árbol de NavigationNode (vista, documento o grupo), con identificadores estables entre hermanos. NavigationTree renderiza los nodos recursivamente; navigation.tree.ts filtra permisos visuales y deriva la vista activa sin mutar la configuración. Los nuevos destinos se agregan a la configuración, no mediante bloques JSX repetidos. Alta de personal conserva una región destacada independiente. Los permisos de interfaz nunca sustituyen la autorización del servidor. Las pruebas cubren orden, permisos y grupos anidados; la validación visual sigue siendo obligatoria.

## Catálogo e inventario

Consultar [COMPONENT-CATALOG.md](COMPONENT-CATALOG.md), [COMPONENT-INVENTORY.md](COMPONENT-INVENTORY.md) y [MIGRATION-PLAN.md](MIGRATION-PLAN.md) para reutilización, diagnóstico automatizado y orden de migración.

## Uso obligatorio de Modern Web Guidance

La norma específica, sus comandos de búsqueda/recuperación, reglas de compatibilidad, fallbacks y evidencia exigida están en [MODERN-WEB-GUIDANCE.md](MODERN-WEB-GUIDANCE.md). Consultarla antes de modificar frontend. No introducir un gate CI por el escaneo de legado hasta validar baseline y falsos positivos.
