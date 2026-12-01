# Depósito ART1 — Sistema de diseño v1.2

Fecha: 2026-12-01. v1.2: incorpora reglas de interacción, formularios, contenido, rendimiento y tema del navegador, sin cambios de identidad, paleta, tokens, tipografía ni navegación. Revisión de contraste y gobernanza aprobada para su formalización. No constituye certificación institucional externa ni auditoría WCAG de producción.

## Identidad visual

Sistema logístico militar: sobriedad, disciplina, legibilidad y trazabilidad. El fondo general DEBE ser verde militar claro (#D7DDCC); la navegación verde militar oscuro (#34432C), el encabezado verde profundo (#252C21) y las superficies de trabajo opacas (#F4F5F1). Mantener el escudo y nombre existentes sin redibujarlos ni deformarlos. El dorado #FFCC00 es acento, no fondo dominante ni texto sobre superficies claras. Azul #003885 queda para información y distintivos existentes, no como color dominante. Conservar los ítems y estructura del menú lateral; su reorganización queda fuera de alcance (#33).

Camuflaje permitido en login, áreas exteriores y encabezados decorativos, con tratamiento discreto; nunca directamente detrás de texto operativo, tablas, campos, alertas o impresión. Sin glassmorphism, gradientes decorativos, sombras intensas ni animación persistente. Distribución orientativa: 35 % fondo verde claro, 25 % superficies, 30 % estructura oscura, 10 % acentos; no es cuota por pantalla.

## Tokens cromáticos

| Escala militar | Hex     |
| -------------- | ------- |
| 50             | #F4F5F1 |
| 100            | #E8ECE2 |
| 200            | #D7DDCC |
| 300            | #B7C2AC |
| 400            | #99A488 |
| 500            | #6F7A55 |
| 600            | #5C6B49 |
| 700            | #4B5D3A |
| 800            | #34432C |
| 900            | #252C21 |
| 950            | #161D13 |

| Rol                | Tema claro | Tema oscuro futuro |
| ------------------ | ---------- | ------------------ |
| Canvas             | #D7DDCC    | #161D13            |
| Superficie         | #F4F5F1    | #252C21            |
| Superficie elevada | #F4F5F1    | #34432C            |
| Texto principal    | #252C21    | #F4F5F1            |
| Texto secundario   | #4B5D3A    | #B7C2AC            |
| Borde decorativo   | #B7C2AC    | #5C6B49            |
| Borde interactivo  | #5C6B49    | #99A488            |
| Acción primaria    | #4B5D3A    | #B7C2AC            |
| Texto sobre acción | #FFFFFF    | #161D13            |
| Foco               | #252C21    | #FFCC00            |

| Estado      | Texto claro | Fondo claro | Texto oscuro | Fondo oscuro |
| ----------- | ----------- | ----------- | ------------ | ------------ |
| Éxito       | #1F6728     | #E0EFDF     | #B5E5B7      | #203C25      |
| Advertencia | #795400     | #FFF2C9     | #FFE08A      | #443617      |
| Error       | #A30C1B     | #FBE3E5     | #FFB4BA      | #492329      |
| Información | #003885     | #E1E9F4     | #B8D6FF      | #20354F      |
| Neutral     | #4B5D3A     | #E8ECE2     | #D7DDCC      | #34432C      |

### Pares de contraste aprobados

Los siguientes pares se calculan con los colores sRGB opacos de esta especificación, usando la fórmula de luminancia relativa WCAG. Los ratios están redondeados a dos decimales; validar los valores completos al automatizar el control. Para texto normal se exige al menos 4,5:1; para texto grande, al menos 3:1. Límites de componentes y foco se evalúan como contraste no textual: al menos 3:1 frente al color adyacente.

| Uso                               | Primer plano | Fondo / color adyacente |   Ratio | Requisito    |
| --------------------------------- | ------------ | ----------------------- | ------: | ------------ |
| Texto principal · claro           | #252C21      | Canvas #D7DDCC          | 10,34:1 | Texto normal |
| Texto principal · claro           | #252C21      | Superficie #F4F5F1      | 13,13:1 | Texto normal |
| Texto secundario · claro          | #4B5D3A      | Canvas #D7DDCC          |  5,16:1 | Texto normal |
| Texto secundario · claro          | #4B5D3A      | Superficie #F4F5F1      |  6,55:1 | Texto normal |
| Texto de acción · reposo          | #FFFFFF      | Acción #4B5D3A          |  7,18:1 | Texto normal |
| Texto de acción · hover           | #FFFFFF      | Navegación #34432C      | 10,58:1 | Texto normal |
| Texto de acción · activo          | #FFFFFF      | Profundo #252C21        | 14,37:1 | Texto normal |
| Éxito · claro                     | #1F6728      | #E0EFDF                 |  5,80:1 | Texto normal |
| Advertencia · claro               | #795400      | #FFF2C9                 |  6,10:1 | Texto normal |
| Error · claro                     | #A30C1B      | #FBE3E5                 |  6,56:1 | Texto normal |
| Información · claro               | #003885      | #E1E9F4                 |  9,01:1 | Texto normal |
| Neutral · claro                   | #4B5D3A      | #E8ECE2                 |  5,99:1 | Texto normal |
| Éxito · oscuro                    | #B5E5B7      | #203C25                 |  8,57:1 | Texto normal |
| Advertencia · oscuro              | #FFE08A      | #443617                 |  9,12:1 | Texto normal |
| Error · oscuro                    | #FFB4BA      | #492329                 |  8,03:1 | Texto normal |
| Información · oscuro              | #B8D6FF      | #20354F                 |  8,38:1 | Texto normal |
| Neutral · oscuro                  | #D7DDCC      | #34432C                 |  7,61:1 | Texto normal |
| Texto principal · oscuro futuro   | #F4F5F1      | Superficie #252C21      | 13,13:1 | Texto normal |
| Texto secundario · oscuro futuro  | #B7C2AC      | Superficie #252C21      |  7,75:1 | Texto normal |
| Texto de acción · oscuro futuro   | #161D13      | Acción #B7C2AC          |  9,29:1 | Texto normal |
| Foco · claro                      | #252C21      | Superficie #F4F5F1      | 13,13:1 | No textual   |
| Foco · oscuro                     | #FFCC00      | Profundo #252C21        |  9,51:1 | No textual   |
| Foco · oscuro                     | #FFCC00      | Navegación #34432C      |  7,00:1 | No textual   |
| Borde interactivo · claro         | #5C6B49      | Canvas #D7DDCC          |  4,13:1 | No textual   |
| Borde interactivo · claro         | #5C6B49      | Superficie #F4F5F1      |  5,25:1 | No textual   |
| Borde interactivo · oscuro futuro | #99A488      | Superficie #252C21      |  5,49:1 | No textual   |

Los pares de texto normal de la tabla también cumplen el mínimo para texto grande. El borde decorativo #B7C2AC no comunica por sí solo límites, foco ni estado; cuando un borde sea necesario para reconocer un control, usar el token de borde interactivo o validar otro par que alcance 3:1. No se infiere el contraste de un overlay, una imagen, transparencia, sombra o fondo variable a partir de esta tabla: calcular el color compuesto efectivo y comprobar el contorno contra todos los colores adyacentes. Si una combinación no figura aquí, validar y registrar el par antes de usarlo. Los colores del tema oscuro son una especificación futura hasta que se implemente ese tema.

El rojo institucional #CF0F21 se reserva para acciones destructivas y alertas de error con contraste comprobado. Los tokens semánticos son la API del diseño; no introducir hex, colores Tailwind arbitrarios ni valores locales duplicados en nuevas vistas. Tema oscuro es especificación futura, no compromiso de implementación inmediata. Validar contraste de cada combinación efectiva.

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

- Botones: primario oliva #4B5D3A con blanco; hover #34432C; active #252C21. Secundario con borde y texto oliva, terciario sin relleno; destructivo rojo con confirmación. Disabled sin interacción, loading con texto y prevención de duplicados. Una acción principal por grupo, salvo acciones hermanas justificadas (Guardar / Guardar e imprimir). Altura táctil 44 px; escritorio compacto 36 px solo si cumple accesibilidad y no reduce tareas esenciales.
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

Objetivo WCAG 2.2 AA: 4,5:1 texto normal, 3:1 texto grande y componentes gráficos necesarios; objetivo interno táctil 44 x 44 px (superior al mínimo AA general de 24 px, sujeto a excepciones). Usar la matriz de pares aprobados de esta norma; verificar cualquier combinación nueva antes de adoptarla. Teclado completo, nombres accesibles, foco visible no oculto, lectores de pantalla, texto a 200 %, reflow a 320 CSS px salvo excepciones de contenido bidimensional. No declarar conformidad solo por axe-core. Primer elemento enfocable: enlace «Saltar al contenido», visible al recibir foco. Tema del navegador: theme-color #252C21 (verde profundo, coherente con encabezado y navbar) y color-scheme: light.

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

Esta versión formaliza reglas; no activa tema oscuro ni gates nuevos; solo cambia theme-color en código (layout y manifiesto) a #252C21.

### Catálogo del SIE

La entrada **CATÁLOGO DEL SIE** es una opción directa inmediatamente anterior a **Personal** en escritorio y móvil. Se mantiene la navegación común, con foco visible, estado de página activa y cierre del menú móvil al seleccionar. El encabezado usa ScreenHeader; la superficie de consulta presenta nombre, fecha, tamaño y las acciones Imprimir catálogo y Descargar original. El formulario de publicación se abre mediante un desplegable nativo, exclusivo de los roles ADMIN y DESARROLLADOR. El reporte Excel "Inventario Físico" se presenta como vista estructurada (secciones con `details`/`summary` nativos, subtotales, búsqueda, filtro por sección, cantidades alineadas a la derecha con cifras tabulares y el aviso "Negativo en SIE" con texto e icono en el token de advertencia) y se imprime en A4 horizontal con encabezados repetidos. Mantener paginación y desplazamiento localizado de tablas Excel, aislamiento de Word y estados de error accesibles. La impresión excluye la navegación y los controles: Excel A4 horizontal, Word A4 vertical, PDF en sus páginas originales. Si el contenido supera los límites del visor, informar y conservar la descarga original.

### Navegación lateral: ajuste aprobado

Página principal al comienzo, Alta de personal en zona fija separada encima de la sesión, solo con permiso de escritura. Sin resumen del sistema en el sidebar. Cabecera y sesión compactas; navegación desplazable con filas de 48 px y separación de 4 px. El dorado identifica la vista activa; Alta de personal usa fondo oliva sin borde dorado. Mantener orden y permisos de los demás grupos.

### Navbar móvil

Comparte identidad institucional con el sidebar mediante AppShellBrand. Fondo profundo, texto blanco y auxiliar militar claro, altura mínima 64 px, controles de 44 × 44 px con iconos Lucide de 24 px, radio de control y foco dorado. Visible por debajo de 900 px, sticky superior, sin sombras decorativas ni gradientes. Mantener identidad constante entre vistas, búsqueda y menú accesibles por teclado. El menú móvil se despliega desde la derecha, del mismo lado que el botón de menú (cambio aprobado 2026-12-01).

## Auditoría y plan de normalización

Consultar [UI-UX-AUDIT.md](UI-UX-AUDIT.md) y [NORMALIZATION-PLAN.md](NORMALIZATION-PLAN.md). La adopción de [tokens semánticos](DESIGN-TOKENS.md) es incremental. El escáner estático bloquea regresiones respecto del SHA base según [CI-GATES.md](CI-GATES.md); la deuda existente no se considera cumplida y no es un gate de conformidad completa.
