# Modern Web Guidance — Norma de desarrollo frontend

Estado: **norma adoptada para código frontend nuevo o modificado**.  
Referencia externa: [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) y [documentación oficial de Chrome for Developers](https://developer.chrome.com/docs/modern-web-guidance/).

## Objetivo y alcance

Modern Web Guidance (MWG) aporta guías consultables sobre APIs modernas de la plataforma web, CSS, formularios, experiencia de usuario, accesibilidad, rendimiento y compatibilidad. Su propósito es ayudar a elegir soluciones nativas y evitar patrones heredados cuando existe una alternativa web mejor soportada.

Esta norma aplica a cambios de interfaz y comportamiento ejecutados en el navegador: componentes React, Client Components, estilos, formularios, navegación e interacciones. No sustituye las normas de arquitectura, seguridad, API, datos, calidad ni el [Design System](../design/DESIGN-SYSTEM.md).

La adopción es **selectiva y basada en el caso de uso**: no se debe introducir una API por ser nueva ni migrar código estable solo para utilizar una característica reciente.

## Procedimiento obligatorio para cambios frontend

1. **Delimitar el cambio.** Identificar rutas, componentes, estados, límites Server/Client, navegadores objetivo y comportamiento que debe preservarse.
2. **Consultar la guía pertinente.** Buscar guías para el problema concreto y recuperar las que sean relevantes:
   \`\`\`bash
   npx modern-web-guidance@latest search "<descripción del problema>"
   npx modern-web-guidance@latest retrieve "<guide-id>"
   \`\`\`
   No inventar identificadores. Si la CLI o el plugin no están disponibles en el entorno, consultar la documentación oficial y dejar constancia de esa limitación; no afirmar que se consultó una guía que no se pudo recuperar.
3. **Verificar compatibilidad.** Comprobar disponibilidad y comportamiento en la matriz de navegadores soportados por el producto. Si el repositorio no define esa matriz, señalarlo como una decisión pendiente; no asumir que todos los navegadores soportan la API.
4. **Diseñar degradación segura.** Preferir progressive enhancement, detección de capacidades y fallbacks ligeros cuando sean necesarios. La ausencia de una mejora debe conservar una experiencia funcional y accesible.
5. **Implementar dentro de la arquitectura existente.** Respetar Next.js App Router, React 19, TypeScript estricto, Tailwind CSS 4, las fronteras Server/Client, los componentes compartidos y los tokens semánticos. No eludir el Design System ni duplicar primitivas existentes.
6. **Verificar el resultado.** Añadir o actualizar pruebas de comportamiento, teclado, estados y compatibilidad según el alcance. Ejecutar los gates definidos en \`AGENTS.md\` y registrar evidencia real en el PR.

## Criterios técnicos

### Plataforma web primero

- Preferir HTML semántico y APIs nativas cuando cubran el requisito de forma segura, accesible y compatible.
- Evaluar primitivas nativas como \`<dialog>\`, Popover API, Constraint Validation, eventos y observadores del navegador antes de incorporar una dependencia que replique esas capacidades.
- No reemplazar automáticamente componentes existentes de Radix UI: comparar accesibilidad, comportamiento, compatibilidad, consistencia y coste de migración antes de proponerlo.
- Evitar JavaScript para resolver comportamientos que CSS o HTML pueden expresar de forma más simple y robusta.
- No agregar polyfills, paquetes ni dependencias sin justificar necesidad, compatibilidad, mantenimiento, licencia y coste.

### CSS y diseño adaptable

- Usar las capacidades modernas de CSS cuando mejoren el diseño real: container queries, subgrid, propiedades lógicas, funciones de color, text wrapping y técnicas de layout responsivo.
- Mantener Tailwind CSS 4 como motor de estilos del proyecto y reutilizar sus componentes, utilidades y tokens existentes.
- Los ejemplos de MWG no autorizan colores, tipografías, tamaños, radios, sombras o animaciones que contradigan el Design System militar v1.1.
- Diseñar para los anchos y condiciones definidos por el Design System; evitar desbordamientos y conservar el funcionamiento con zoom y texto ampliado.
- Respetar \`prefers-reduced-motion\`; no introducir movimiento persistente ni transiciones que oculten información.

### Accesibilidad e interacción

- Usar controles HTML semánticos, etiquetas visibles, nombres accesibles y asociaciones explícitas entre errores y campos.
- Garantizar operación por teclado, foco visible, orden de foco coherente, gestión y restauración del foco en diálogos y menús, y estados perceptibles sin depender solo del color.
- Preferir semántica nativa; usar ARIA únicamente cuando HTML no proporcione el significado o comportamiento requerido.
- No sustituir pruebas con tecnologías de asistencia por un resultado de axe-core. Aplicar los criterios de accesibilidad del Design System y las pruebas correspondientes.

### Rendimiento

- Evitar JavaScript, hidratación, listeners, efectos y trabajo de render innecesarios.
- Elegir carga, precarga, scheduling, animación y observación según el problema medido y las recomendaciones pertinentes.
- Considerar LCP, INP y CLS cuando el cambio pueda afectarlos. No afirmar mejoras de rendimiento sin medición reproducible.
- Mantener límites Server/Client y evitar enviar al navegador datos o código que no necesita.

### Compatibilidad y fallbacks

- Consultar datos de compatibilidad y estado Baseline de cada característica relevante; no confundir disponibilidad en un navegador con disponibilidad universal.
- No usar detección por user-agent como sustituto de detección de capacidades.
- Definir el comportamiento base antes de agregar mejoras progresivas.
- No introducir una API experimental o de disponibilidad limitada en un flujo operativo crítico sin fallback probado y decisión explícita.
- Si una característica no puede utilizarse con seguridad en los navegadores objetivo, elegir una alternativa compatible o documentar la limitación.

### Seguridad y lógica de negocio

- MWG no sustituye \`docs/security/STANDARD.md\`, la autorización en servidor ni la validación de entradas en el backend.
- La visibilidad de controles en frontend nunca concede permisos.
- No trasladar validaciones críticas, reglas de stock, préstamos, asignaciones ni auditoría exclusivamente al cliente.
- Preservar contratos existentes, datos históricos, trazabilidad y comportamiento funcional.

## Uso de la herramienta

### Instalación en el entorno del agente

La instalación del plugin en Codex se realiza en el entorno del agente, no como una dependencia de producción del proyecto:

\`\`\`bash
codex plugin marketplace add GoogleChrome/modern-web-guidance
codex plugin add modern-web-guidance@googlechrome
\`\`\`

Como alternativa, la CLI ofrece un asistente de instalación:

\`\`\`bash
npx modern-web-guidance@latest install
\`\`\`

La instalación es una acción del entorno de desarrollo. No se debe declarar que el plugin está instalado para todos los colaboradores por el solo hecho de documentarlo aquí. Cada entorno debe verificar su propia instalación y actualización.

### Auditoría de legado

La herramienta permite explorar patrones heredados:

\`\`\`bash
npx modern-web-guidance@latest legacy-scan .
\`\`\`

El escaneo se utilizará inicialmente como **diagnóstico**, no como gate bloqueante. Cada hallazgo debe revisarse en su contexto: compatibilidad, alcance, falsos positivos, riesgo funcional, accesibilidad y coste de migración. No ejecutar una migración masiva ni convertir automáticamente cada hallazgo en deuda prioritaria.

## Evidencia exigida en Pull Requests

Todo PR que modifique frontend debe incluir, según corresponda:

- Guía(s) MWG consultadas y criterio aplicado; o explicación de por qué no había una guía pertinente disponible.
- API o técnica elegida y alternativas consideradas cuando la decisión sea significativa.
- Compatibilidad de navegadores y fallback/detección de capacidades.
- Impacto en accesibilidad, teclado, foco, movimiento reducido y estados de interfaz.
- Pruebas ejecutadas y resultado real de CI.
- Evidencia responsive y visual exigida por el Design System.
- Mediciones reproducibles si se afirma una mejora de rendimiento.

No es necesario consultar MWG para cambios exclusivamente backend, SQL, infraestructura o documentación sin impacto frontend.

## Gobernanza y evolución

- Esta norma es obligatoria para frontend nuevo o modificado, pero no exige refactorizar todo el legado.
- No añadir un gate CI de MWG ni hacer fallar builds por el resultado de \`legacy-scan\` hasta disponer de una baseline revisada, reglas reproducibles, pruebas del analizador y una política explícita de excepciones.
- Cualquier automatización futura debe detectar regresiones nuevas sin penalizar indiscriminadamente la deuda histórica.
- Las excepciones deben registrar motivo, alcance, riesgo, responsable y criterio de retirada.
- Consultar la versión vigente de la documentación upstream; no copiar guías completas ni fijar indefinidamente ejemplos que puedan quedar obsoletos.
