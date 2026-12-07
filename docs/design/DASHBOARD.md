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

- Fondo: canvas #F3F4F2, superficies blancas #FFFFFF y bordes decorativos #DFE3DE.
- Encabezado del panel: superficie blanca, texto oscuro y borde inferior neutro. La identidad oscura se concentra en la navegación.
- Dorado #FFCC00: foco sobre superficies oscuras y distintivos institucionales, no filete decorativo.
- Botones: componente `Button` estándar; acción primaria oliva #52634B con texto blanco y secundarios con borde neutro de contraste suficiente.
- Estados: colores independientes del verde institucional, con iconos y texto. Los pares de contraste figuran en el sistema de diseño v1.3.0.
- Tipografía Helvetica, pesos 400/600, escala 1,25; cifras con `tabular-nums`. Sin gradientes, vidrio ni sombras. Escudo y nombre permanecen en navegación.
- Foco visible en todos los controles; objetivos de 44 px o más.
