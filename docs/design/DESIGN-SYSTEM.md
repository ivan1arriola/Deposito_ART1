# Depósito ART1 — Sistema de diseño v1.3.0

Fecha: 2026-12-06. Actualización menor de la identidad visual aprobada: militar institucional contemporánea (alternativa A). Se mantienen escudo, navegación, tipografía, geometría y contratos funcionales. No constituye certificación institucional externa ni auditoría WCAG de producción.

## Identidad visual

Sistema logístico militar: sobriedad, disciplina, legibilidad y trazabilidad. El fondo general DEBE ser neutro claro (#F3F4F2), la navegación verde militar oscuro (#34433A), el encabezado institucional verde profundo (#28332C) y las superficies de trabajo blancas (#FFFFFF). Mantener escudo y nombre sin redibujarlos ni deformarlos. El dorado #FFCC00 queda reservado al foco en superficies oscuras y distintivos institucionales; no es decoración del contenido. El azul #245A83 identifica información. Conservar los ítems y estructura del menú lateral (#33).

Camuflaje permitido en login y áreas exteriores explícitas, nunca detrás del contenido operativo ni como fondo global. Sin glassmorphism, gradientes decorativos, sombras intensas ni animación persistente. Distribución orientativa: 60 % fondo neutro, 30 % superficies blancas, 10 % estructura institucional y acentos; no es cuota por pantalla.

## Tokens cromáticos

| Escala militar | Hex     |
| -------------- | ------- |
| 50             | #FFFFFF |
| 100            | #F3F4F2 |
| 200            | #EDF0EC |
| 300            | #DFE3DE |
| 400            | #A6AF9F |
| 500            | #788475 |
| 600            | #57615B |
| 700            | #52634B |
| 800            | #34433A |
| 900            | #28332C |
| 950            | #161D13 |

| Rol                | Tema claro | Tema oscuro futuro |
| ------------------ | ---------- | ------------------ |
| Canvas             | #F3F4F2    | #161D13            |
| Superficie         | #FFFFFF    | #252C21            |
| Superficie elevada | #FFFFFF    | #34432C            |
| Texto principal    | #202723    | #F4F5F1            |
| Texto secundario   | #57615B    | #B7C2AC            |
| Borde decorativo   | #DFE3DE    | #5C6B49            |
| Borde interactivo  | #57615B    | #99A488            |
| Acción primaria    | #52634B    | #B7C2AC            |
| Texto sobre acción | #FFFFFF    | #161D13            |
| Foco               | #28332C    | #FFCC00            |

| Estado      | Texto claro | Fondo claro | Texto oscuro | Fondo oscuro |
| ----------- | ----------- | ----------- | ------------ | ------------ |
| Éxito       | #38634B     | #EAF3EC     | #B5E5B7      | #203C25      |
| Advertencia | #805600     | #FFF4DF     | #FFE08A      | #443617      |
| Error       | #A32626     | #FCEEEE     | #FFB4BA      | #492329      |
| Información | #245A83     | #EAF2F8     | #B8D6FF      | #20354F      |
| Neutral     | #57615B     | #F3F4F2     | #D7DDCC      | #34432C      |

### Pares de contraste aprobados

Los pares opacos de tema claro se calculan mediante luminancia relativa WCAG. Los valores redondeados no sustituyen el cálculo de precisión completa del contrato automatizado.

| Uso                            | Primer plano | Fondo   | Ratio   | Requisito    |
| ------------------------------ | ------------ | ------- | ------- | ------------ |
| Texto principal · canvas       | #202723      | #F3F4F2 | 13,83:1 | Texto normal |
| Texto principal · superficie   | #202723      | #FFFFFF | 15,26:1 | Texto normal |
| Verde profundo · canvas        | #28332C      | #F3F4F2 | 11,89:1 | Texto normal |
| Verde profundo · superficie    | #28332C      | #FFFFFF | 13,12:1 | Texto normal |
| Texto secundario · canvas      | #57615B      | #F3F4F2 | 5,83:1  | Texto normal |
| Texto secundario · superficie  | #57615B      | #FFFFFF | 6,43:1  | Texto normal |
| Texto sobre acción             | #FFFFFF      | #52634B | 6,47:1  | Texto normal |
| Texto sobre hover              | #FFFFFF      | #34433A | 10,45:1 | Texto normal |
| Texto sobre activo             | #FFFFFF      | #28332C | 13,12:1 | Texto normal |
| Borde interactivo · canvas     | #57615B      | #F3F4F2 | 5,83:1  | No textual   |
| Borde interactivo · superficie | #57615B      | #FFFFFF | 6,43:1  | No textual   |
| Foco claro                     | #28332C      | #FFFFFF | 13,12:1 | No textual   |
| Foco oscuro · navegación       | #FFCC00      | #34433A | 6,91:1  | No textual   |
| Foco oscuro · encabezado       | #FFCC00      | #28332C | 8,68:1  | No textual   |
| Éxito                          | #38634B      | #EAF3EC | 6,07:1  | Texto normal |
| Advertencia                    | #805600      | #FFF4DF | 5,93:1  | Texto normal |
| Error                          | #A32626      | #FCEEEE | 6,50:1  | Texto normal |
| Información                    | #245A83      | #EAF2F8 | 6,48:1  | Texto normal |

El borde decorativo #DFE3DE no comunica por sí solo límites, foco ni estado: usar borde interactivo cuando sea necesario para reconocer un control. El tema oscuro sigue siendo una especificación futura sin implementación; conserva sus valores previos y deberá revalidarse antes de activarse. No inferir contraste de transparencias, imágenes ni fondos variables; verificar el color compuesto y las superficies adyacentes. Los colores del escudo y formatos imprimibles conservan su especificación propia. Los tokens semánticos son la API de diseño; no introducir colores locales duplicados ni hex arbitrarios.

## Tipografía

Helvetica Neue, Helvetica, Arial, sans-serif. Base 1 rem; escala 1,25. Pesos exclusivamente 400 y 600. No usar 700–900 en interfaz nueva. Usar números tabulares en cantidades; cifras alineadas a derecha. No fijar tamaño raíz en px. Tamaño mínimo 0,8 rem; texto de tablas preferentemente 1 rem.

| Rol      | rem        | Interlineado |
| -------- | ---------- | ------------ |
| H1       | 2.44140625 | 1.1          |
| H2       | 1.953125   | 1.15         |
| H3       | 1.5625     | 1.2          |
| H4       | 1.25       | 1.3          |
| Base     | 1          | 1.5          |
| Auxiliar | 0.8        | 1.5          |

Jerarquía semántica de encabezados; tamaño visual independiente del nivel HTML. Texto largo de 45–75 caracteres por línea como orientación; tablas sin ancho editorial artificial. Evitar mayúsculas sostenidas en contenido (excepción aprobada: CATÁLOGO DEL SIE). Mayúscula inicial en títulos y etiquetas, no Title Case. Usar «…» tipográfico en lugar de «...», comillas tipográficas y espacio de no separación entre cifra y unidad (10 kg). Aplicar text-wrap: balance en títulos. Fechas y números con Intl.DateTimeFormat e Intl.NumberFormat (es-UY).

## Geometría y layout

Escala de espacio: 4, 8, 12, 16, 24, 32, 40, 48, 64 px (equivalentes rem). Base de composición 8 px; 4 px para ajustes finos. Radios: estados 4, controles 6, paneles 8, diálogos 12 px. Sombras discretas solo para elevación real. Lucide, trazo 2, tamaños 16/20/24 px; iconos decorativos ocultos a lectores, acciones con nombre accesible.

| Pantalla    | Columnas | Margen | Gutter | Padding panel |
| ----------- | -------- | ------ | ------ | ------------- |
| <768 px     | 4        | 16     | 16     | 16            |
| 768–1023 px | 8        | 24     | 16     | 24            |
| >=1024 px   | 12       | 32     | 24     | 24            |

Contenedores fluidos, navegación móvil accesible, orden visual y DOM coherentes. No ocultar categorías esenciales de inventario; scroll horizontal localizado en tablas cuando sea necesario. No desbordar la página a 320 px ni perder función con zoom/texto aumentado. Textos largos con break-words o truncate más valor completo accesible (title o detalle) y min-w-0 en hijos flex; nunca truncar columnas esenciales de inventario. Barras fijas o sticky usan env(safe-area-inset-*) y no tapan el foco (scroll-margin/scroll-padding). Aplicar touch-action: manipulation en controles y overscroll-behavior: contain en diálogos y paneles desplazables. autoFocus solo si está justificado y nunca en móvil. Listas en pantalla de más de 50 filas paginadas o virtualizadas (la impresión no se pagina y no omite filas); imágenes con ancho y alto; sin lecturas de layout durante el render.

## Componentes

- Botones: primario oliva #52634B con blanco; hover #34433A; active #28332C. Secundario con borde neutro y texto oscuro, terciario sin relleno; destructivo rojo con confirmación. Disabled sin interacción, loading con texto y prevención de duplicados. Una acción principal por grupo, salvo acciones hermanas justificadas (Guardar / Guardar e imprimir). Altura táctil 44 px; escritorio compacto 36 px solo si cumple accesibilidad y no reduce tareas esenciales.
- Campos: etiqueta visible, ayuda y obligatoriedad explícitas, errores enlazados por aria-describedby y aria-invalid, primer error enfocado al enviar. Mantener datos tras fallo. Cada campo con name y autocomplete (off fuera de autenticación), type e inputmode correctos; no bloquear el pegado; spellcheck desactivado en cédula, códigos y usuarios. Placeholders con patrón de ejemplo abreviado terminan en «…»; no es obligatorio en cédulas ni códigos. autocomplete="off" es la política para campos no de autenticación. Mensajes de error indican la acción siguiente. El botón de envío permanece habilitado hasta iniciar la petición. Avisar de cambios sin guardar también al navegar fuera de un formulario. Selectores con teclado y nombres accesibles; <select> nativo con colores explícitos de fondo y texto; búsqueda con estado vacío, cargando y error.
- Tablas: encabezados semánticos, orden y filtros visibles, alineación numérica, totales diferenciados, acciones nombradas, columnas esenciales conservadas. Encabezado fijo donde sea útil; no usar color como única señal. Mostrar cero real, sin dato y dato desactualizado de forma diferente.
- Tarjetas: título, contenido y acción clara; indicadores accionables cuando exista vista de detalle. No inventar métricas ni presentar fallos de carga como cero.
- Diálogos: reutilizar Radix Dialog del proyecto, título accesible, foco contenido y restaurado, Escape, control del cierre accidental y confirmación de cambios sin guardar.
- Navegación: mantener ítems, aria-current, aria-expanded, foco visible, cerrar menú móvil al seleccionar, acceso a grupos contraídos.
- Estados: texto e icono además de color. Alertas críticas persistentes hasta resolución; toast no sustituye errores de formulario. Carga, errores asíncronos y toasts se anuncian con aria-live="polite". Vacío, carga, error, éxito, datos obsoletos, permisos insuficientes y disabled deben estar diferenciados.
- Animación: transiciones 120–200 ms, sin parpadeos, respetar prefers-reduced-motion. Prohibido transition: all; enumerar propiedades y preferir transform y opacity. Animaciones interrumpibles. Foco con :focus-visible (no :focus). Foco dorado sobre oscuro, verde profundo sobre claro, doble contorno en fondos variables.

## Patrones operativos

Guardar de forma explícita cambios relevantes (incluido SIE); no persistir por blur. Evitar pérdida de datos, confirmar consecuencias al anular, preservar responsables y entidades al editar. Formularios de asignación: datos generales, beneficiario/responsable, equipos/artículos, resumen y acciones. Mostrar diferencias de inventario con signo y fórmula explícita; respetar la lógica de negocio existente. No modificar permisos, auditoría, borrado lógico ni modelo de datos como parte de un cambio visual. Reflejar filtros, pestaña y página en la URL cuando la vista lo permita.

## Impresión

A4 con orientación apropiada al reporte, fondo blanco, texto oscuro, encabezado institucional existente, fecha de generación, título y paginación cuando proceda. Sin camuflaje, sombras ni acciones de pantalla. Repetir encabezados en páginas, evitar cortes de filas y totales, verificar escala y márgenes reales. Misma fuente de datos y cálculos que la pantalla; incluir subalternos, recintos, préstamos, depósito, unidad y SIE según el reporte, sin omisiones. Respetar documentos históricos y formatos institucionales existentes; cambios de contenido requieren aprobación.

## Accesibilidad y control de calidad

Objetivo WCAG 2.2 AA: 4,5:1 texto normal, 3:1 texto grande y componentes gráficos necesarios; objetivo interno táctil 44 x 44 px (superior al mínimo AA general de 24 px, sujeto a excepciones). Usar la matriz de pares aprobados de esta norma; verificar cualquier combinación nueva antes de adoptarla. Teclado completo, nombres accesibles, foco visible no oculto, lectores de pantalla, texto a 200 %, reflow a 320 CSS px salvo excepciones de contenido bidimensional. No declarar conformidad solo por axe-core. Primer elemento enfocable: enlace «Saltar al contenido», visible al recibir foco. Tema del navegador: theme-color #28332C (verde profundo, coherente con encabezado y navbar) y color-scheme: light.

## Gobernanza

Esta norma se aplica a todo cambio UI nuevo o modificado. Migrar legado progresivamente sin refactorizaciones ajenas al alcance. No cambiar identidad, navegación o tokens sin aprobación explícita y actualización de esta norma. Reusar componentes antes de crear variantes. Toda excepción debe documentar razón, alcance, responsable y criterio de retirada. Versionado semántico del documento. Excepción aprobada: mayúsculas de CATÁLOGO DEL SIE (SIE: Servicio de Intendencia del Ejército; nombre propio de la sección; alcance: entrada de navegación, título de CatalogoSieView mediante ScreenHeader y encabezado h1 impreso en catalogo-sie/printDocument.ts; responsable: mantenedores de la norma; retiro: rediseño de la navegación o renombre de la sección).

### Estado inicial de los controles

Sin gate de conformidad completa ni baseline visual aprobados: el único control de diseño en CI es el escáner (design-conformance.mjs, ci-strict.yml), que bloquea regresiones respecto del SHA base sin bloquear la deuda existente, y el contrato de tokens (CI-GATES.md). Las demás herramientas o pruebas generales del repositorio no cuentan como gates de diseño hasta que estén configuradas para esta norma, conectadas a CI y verificadas. No presentar ningún control como activo antes de cumplir esas condiciones.

### Incorporación progresiva

1. **Revisión manual inicial:** cada PR de UI identifica pantallas afectadas, tokens/componentes reutilizados, estados, pruebas de teclado, resoluciones 320/768/1024/1440, evidencia visual y pruebas de impresión si corresponde. El revisor deja constancia de excepciones y pares de contraste verificados.
2. **Gates estáticos:** definir y probar reglas de tokens, pesos y tamaños; documentar una baseline inicial de deuda, responsables de mantenerla y proceso para reducirla. No aceptar nuevas infracciones fuera de la baseline.
3. **Gates de interfaz:** incorporar gradualmente regresión visual, teclado y comprobaciones axe-core en CI; mantener revisión manual de contraste, lector de pantalla y uso real, pues las pruebas automáticas no certifican accesibilidad.
4. **Impresión:** añadir revisión de impresión cuando el PR modifique una pantalla o reporte imprimible.

Marcar cada control como **pendiente**, **en piloto** o **activo** en la documentación del proyecto. Solo marcarlo activo después de verificarlo en CI con criterios de aceptación explícitos. Ejecutar qa:strict según AGENTS.md para los cambios UI cuando corresponda; este gate general no sustituye los controles específicos del sistema de diseño. Referencias de backlog: #28, #29, #30, #31, #32, #34 y #35.

Esta versión actualiza la paleta, el contrato y los metadatos PWA. No activa tema oscuro ni modifica los umbrales de calidad.

### Catálogo del SIE

La entrada **CATÁLOGO DEL SIE** es una opción directa inmediatamente anterior a **Personal** en escritorio y móvil. Se mantiene la navegación común, con foco visible, estado de página activa y cierre del menú móvil al seleccionar. El encabezado usa ScreenHeader; la superficie de consulta presenta nombre, fecha, tamaño y las acciones Imprimir catálogo y Descargar original. El formulario de publicación se abre mediante un desplegable nativo, exclusivo de los roles ADMIN y DESARROLLADOR. El reporte Excel "Inventario Físico" se presenta como vista estructurada (secciones con `details`/`summary` nativos, subtotales, búsqueda, filtro por sección, cantidades alineadas a la derecha con cifras tabulares y el aviso "Negativo en SIE" con texto e icono en el token de advertencia) y se imprime en A4 horizontal con encabezados repetidos. Mantener paginación y desplazamiento localizado de tablas Excel, aislamiento de Word y estados de error accesibles. La impresión excluye la navegación y los controles: Excel A4 horizontal, Word A4 vertical, PDF en sus páginas originales. Si el contenido supera los límites del visor, informar y conservar la descarga original.

### Navegación lateral: ajuste aprobado

Página principal al comienzo, Alta de personal en zona fija separada encima de la sesión, solo con permiso de escritura. Sin resumen del sistema en el sidebar. Cabecera y sesión compactas; navegación desplazable con filas de 48 px y separación de 4 px. El dorado identifica la vista activa; Alta de personal usa fondo oliva sin borde dorado. Mantener orden y permisos de los demás grupos.

### Navbar móvil

Comparte identidad institucional con el sidebar mediante AppShellBrand. Fondo profundo, texto blanco y auxiliar militar claro, altura mínima 64 px, controles de 44 × 44 px con iconos Lucide de 24 px, radio de control y foco dorado. Visible por debajo de 900 px, sticky superior, sin sombras decorativas ni gradientes. Mantener identidad constante entre vistas, búsqueda y menú accesibles por teclado. El menú móvil se despliega desde la derecha, del mismo lado que el botón de menú (cambio aprobado 2026-12-01).

## Auditoría y plan de normalización

Consultar [UI-UX-AUDIT.md](UI-UX-AUDIT.md) y [NORMALIZATION-PLAN.md](NORMALIZATION-PLAN.md). La adopción de [tokens semánticos](DESIGN-TOKENS.md) es incremental. El escáner estático bloquea regresiones respecto del SHA base según [CI-GATES.md](CI-GATES.md); la deuda existente no se considera cumplida y no es un gate de conformidad completa.
