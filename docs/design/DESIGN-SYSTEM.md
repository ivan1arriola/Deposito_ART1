# Depósito ART1 — Sistema de diseño v1.0

Fecha: 2026-11-28. Norma del producto aprobada para su formalización. No constituye certificación institucional externa ni auditoría WCAG de producción.

## Identidad visual
Sistema logístico militar: sobriedad, disciplina, legibilidad y trazabilidad. El fondo general DEBE ser verde militar claro (#D7DDCC); la navegación verde militar oscuro (#34432C), el encabezado verde profundo (#252C21) y las superficies de trabajo opacas (#F4F5F1). Mantener el escudo y nombre existentes sin redibujarlos ni deformarlos. El dorado #FFCC00 es acento, no fondo dominante ni texto sobre superficies claras. Azul #003885 queda para información y distintivos existentes, no como color dominante. Conservar los ítems y estructura del menú lateral; su reorganización queda fuera de alcance (#33).

Camuflaje permitido en login, áreas exteriores y encabezados decorativos, con tratamiento discreto; nunca directamente detrás de texto operativo, tablas, campos, alertas o impresión. Sin glassmorphism, gradientes decorativos, sombras intensas ni animación persistente. Distribución orientativa: 35 % fondo verde claro, 25 % superficies, 30 % estructura oscura, 10 % acentos; no es cuota por pantalla.

## Tokens cromáticos
| Escala militar | Hex |
| --- | --- |
| 50 | #F4F5F1 |
| 100 | #E8ECE2 |
| 200 | #D7DDCC |
| 300 | #B7C2AC |
| 400 | #99A488 |
| 500 | #6F7A55 |
| 600 | #5C6B49 |
| 700 | #4B5D3A |
| 800 | #34432C |
| 900 | #252C21 |
| 950 | #161D13 |

| Rol | Tema claro | Tema oscuro futuro |
| --- | --- | --- |
| Canvas | #D7DDCC | #161D13 |
| Superficie | #F4F5F1 | #252C21 |
| Superficie elevada | #F4F5F1 | #34432C |
| Texto principal | #252C21 | #F4F5F1 |
| Texto secundario | #4B5D3A | #B7C2AC |
| Borde decorativo | #B7C2AC | #5C6B49 |
| Borde interactivo | #5C6B49 | #99A488 |
| Acción primaria | #4B5D3A | #B7C2AC |
| Texto sobre acción | #FFFFFF | #161D13 |
| Foco | #252C21 | #FFCC00 |

| Estado | Texto claro | Fondo claro | Texto oscuro | Fondo oscuro |
| --- | --- | --- | --- | --- |
| Éxito | #1F6728 | #E0EFDF | #B5E5B7 | #203C25 |
| Advertencia | #795400 | #FFF2C9 | #FFE08A | #443617 |
| Error | #A30C1B | #FBE3E5 | #FFB4BA | #492329 |
| Información | #003885 | #E1E9F4 | #B8D6FF | #20354F |
| Neutral | #4B5D3A | #E8ECE2 | #D7DDCC | #34432C |

El rojo institucional #CF0F21 se reserva para acciones destructivas y alertas de error con contraste comprobado. Los tokens semánticos son la API del diseño; no introducir hex, colores Tailwind arbitrarios ni valores locales duplicados en nuevas vistas. Tema oscuro es especificación futura, no compromiso de implementación inmediata. Validar contraste de cada combinación efectiva.

## Tipografía
Helvetica Neue, Helvetica, Arial, sans-serif. Base 1 rem; escala 1,25. Pesos exclusivamente 400 y 600. No usar 700–900 en interfaz nueva. Usar números tabulares en cantidades; cifras alineadas a derecha. No fijar tamaño raíz en px. Tamaño mínimo 0,8 rem; texto de tablas preferentemente 1 rem.
| Rol | rem | Interlineado |
| --- | --- | --- |
| H1 | 2.44140625 | 1.1 |
| H2 | 1.953125 | 1.15 |
| H3 | 1.5625 | 1.2 |
| H4 | 1.25 | 1.3 |
| Base | 1 | 1.5 |
| Auxiliar | 0.8 | 1.5 |

Jerarquía semántica de encabezados; tamaño visual independiente del nivel HTML. Texto largo de 45–75 caracteres por línea como orientación; tablas sin ancho editorial artificial. Evitar mayúsculas sostenidas en contenido.

## Geometría y layout
Escala de espacio: 4, 8, 12, 16, 24, 32, 40, 48, 64 px (equivalentes rem). Base de composición 8 px; 4 px para ajustes finos. Radios: estados 4, controles 6, paneles 8, diálogos 12 px. Sombras discretas solo para elevación real. Lucide, trazo 2, tamaños 16/20/24 px; iconos decorativos ocultos a lectores, acciones con nombre accesible.
| Pantalla | Columnas | Margen | Gutter | Padding panel |
| --- | --- | --- | --- | --- |
| <768 px | 4 | 16 | 16 | 16 |
| 768–1023 px | 8 | 24 | 16 | 24 |
| >=1024 px | 12 | 32 | 24 | 24 |

Contenedores fluidos, navegación móvil accesible, orden visual y DOM coherentes. No ocultar categorías esenciales de inventario; scroll horizontal localizado en tablas cuando sea necesario. No desbordar la página a 320 px ni perder función con zoom/texto aumentado.

## Componentes
- Botones: primario oliva #4B5D3A con blanco; hover #34432C; active #252C21. Secundario con borde y texto oliva, terciario sin relleno; destructivo rojo con confirmación. Disabled sin interacción, loading con texto y prevención de duplicados. Una acción principal por grupo, salvo acciones hermanas justificadas (Guardar / Guardar e imprimir). Altura táctil 44 px; escritorio compacto 36 px solo si cumple accesibilidad y no reduce tareas esenciales.
- Campos: etiqueta visible, ayuda y obligatoriedad explícitas, errores enlazados por aria-describedby y aria-invalid, primer error enfocado al enviar. Mantener datos tras fallo. Selectores con teclado y nombres accesibles; búsqueda con estado vacío, cargando y error.
- Tablas: encabezados semánticos, orden y filtros visibles, alineación numérica, totales diferenciados, acciones nombradas, columnas esenciales conservadas. Encabezado fijo donde sea útil; no usar color como única señal. Mostrar cero real, sin dato y dato desactualizado de forma diferente.
- Tarjetas: título, contenido y acción clara; indicadores accionables cuando exista vista de detalle. No inventar métricas ni presentar fallos de carga como cero.
- Diálogos: reutilizar Radix Dialog del proyecto, título accesible, foco contenido y restaurado, Escape, control del cierre accidental y confirmación de cambios sin guardar.
- Navegación: mantener ítems, aria-current, aria-expanded, foco visible, cerrar menú móvil al seleccionar, acceso a grupos contraídos.
- Estados: texto e icono además de color. Alertas críticas persistentes hasta resolución; toast no sustituye errores de formulario. Vacío, carga, error, éxito, datos obsoletos, permisos insuficientes y disabled deben estar diferenciados.
- Animación: transiciones 120–200 ms, sin parpadeos, respetar prefers-reduced-motion. Foco dorado sobre oscuro, verde profundo sobre claro, doble contorno en fondos variables.

## Patrones operativos
Guardar de forma explícita cambios relevantes (incluido SIE); no persistir por blur. Evitar pérdida de datos, confirmar consecuencias al anular, preservar responsables y entidades al editar. Formularios de asignación: datos generales, beneficiario/responsable, equipos/artículos, resumen y acciones. Mostrar diferencias de inventario con signo y fórmula explícita; respetar la lógica de negocio existente. No modificar permisos, auditoría, borrado lógico ni modelo de datos como parte de un cambio visual.

## Impresión
A4 con orientación apropiada al reporte, fondo blanco, texto oscuro, encabezado institucional existente, fecha de generación, título y paginación cuando proceda. Sin camuflaje, sombras ni acciones de pantalla. Repetir encabezados en páginas, evitar cortes de filas y totales, verificar escala y márgenes reales. Misma fuente de datos y cálculos que la pantalla; incluir subalternos, recintos, préstamos, depósito, unidad y SIE según el reporte, sin omisiones. Respetar documentos históricos y formatos institucionales existentes; cambios de contenido requieren aprobación.

## Accesibilidad y control de calidad
Objetivo WCAG 2.2 AA: 4,5:1 texto normal, 3:1 texto grande y componentes gráficos necesarios; objetivo interno táctil 44 x 44 px (superior al mínimo AA general de 24 px, sujeto a excepciones). Teclado completo, nombres accesibles, foco visible no oculto, lectores de pantalla, texto a 200 %, reflow a 320 CSS px salvo excepciones de contenido bidimensional. No declarar conformidad solo por axe-core.

## Gobernanza
Esta norma se aplica a todo cambio UI nuevo o modificado. Migrar legado progresivamente sin refactorizaciones ajenas al alcance. No cambiar identidad, navegación o tokens sin aprobación explícita y actualización de esta norma. Reusar componentes antes de crear variantes. Toda excepción debe documentar razón, alcance, responsable y criterio de retirada. Versionado semántico del documento.

Cada PR de UI debe identificar pantallas afectadas, tokens/componentes reutilizados, estados, pruebas de teclado, resoluciones 320/768/1024/1440, evidencia visual y pruebas de impresión si corresponde. Ejecutar qa:strict según AGENTS.md; aprovechar Playwright, Vitest y axe-core existentes. Incorporar controles de tokens, pesos, tamaños, regresión visual y accesibilidad en CI de forma incremental, con baseline explícita para deuda existente. No declarar gates activos hasta implementarlos y verificarlos. Referencias de backlog: #28, #29, #30, #31, #32, #34 y #35.

Esta versión formaliza reglas; no modifica pantallas ni activa tema oscuro o gates nuevos.
