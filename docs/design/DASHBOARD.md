# Panel operativo (parte diario)

Concepto: primero lo que requiere atención, después lo que se puede hacer. Datos, cálculos, permisos y rutas no cambian; solo la presentación.

## Estructura

| Zona            | Componente                        | Contenido                                                                                         |
| --------------- | --------------------------------- | ------------------------------------------------------------------------------------------------- |
| Encabezado      | `OperationalDashboardView`        | H1 "Panel operativo", fecha (`es-UY`), "Actualizado hh:mm" (de `generatedAt`), botón recargar.    |
| Regla de estado | `dashboard/DashboardStatusLedger` | Filas por severidad: stock negativo (error), préstamos pendientes, diferencias SIE, asignaciones. |
| Acciones        | `dashboard/DashboardQuickActions` | "Registrar" (Nueva entrega primaria) y "Consultar". Mismos destinos y permisos.                   |
| Actividad       | `dashboard/RecentStockActivity`   | Tipo humanizado (`movementTypeLabel`), persona y fecha en líneas separadas, cantidad `nowrap`.    |
| Asignaciones    | `dashboard/RecentAssignments`     | Destino, Badge Interno/Externo, fecha; "N equipos" / "N artículos" omitiendo ceros.               |

Destinos de las filas: stock negativo y diferencias SIE a `stock_total`; préstamos pendientes a `prestamos_vigentes`; asignaciones a `movimientos_recintos`. Cada fila es un botón de 56 px con filete de color, icono y texto de estado (no solo color).

## Layout

- Móvil: una columna (estado, acciones en 2 columnas con la primaria a ancho completo, actividad, asignaciones).
- 768–1023: una columna; acciones en 3 columnas.
- 1024 o más (12 col): dos pilas independientes, 8 col izquierda (estado + actividad) y 4 col derecha (acciones + asignaciones), sin filas compartidas.
- `padding-bottom` final para que el widget flotante del soldado no tape contenido.

## Identidad visual aplicada

- Fondo: canvas `#D7DDCC` (`bg-military-canvas`) en `<main>`. Se eliminó la foto/gradiente que solo aplicaba al dashboard; el camuflaje no va detrás de contenido operativo.
- Estructura oscura: banda de encabezado en `military-deep` (#252C21), compacta, sin camuflaje; panel de acciones en `military-nav` (#34432C) con texto blanco (10,58:1) y foco dorado (7,00:1).
- Superficies de trabajo: `military-surface` (#F4F5F1) opacas para regla de estado, actividad y asignaciones; texto #252C21 (13,13:1) y secundario #4B5D3A (6,55:1).
- Dorado #FFCC00: filete lateral del encabezado, y foco sobre oscuro (7,00:1 sobre #34432C). Nunca relleno ni texto dorado.
- Botón primario "Nueva entrega" dentro del panel oscuro: superficie #F4F5F1 con texto #252C21 (13,13:1, par aprobado); los demás botones son contorno #B7C2AC con texto blanco sobre #34432C (10,58:1 en reposo; hover #4B5D3A con blanco 7,18:1).
- Azul: solo la fila informativa "Diferencias SIE" (#003885, 9,01:1 sobre soft). Los enlaces "Ver historial/Ver todas" usan el oliva de acción.
- Estados: pares texto/fondo de la norma (error 6,56:1, advertencia 6,10:1, información 9,01:1).
- Tipografía Helvetica, pesos 400/600, escala 1,25; cifras con `tabular-nums`. Sin gradientes, vidrio ni sombras. Escudo y nombre permanecen en navegación.
- Foco visible en todos los controles; objetivos de 44 px o más.
