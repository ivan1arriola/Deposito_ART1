# Auditoría UI/UX

Base inspeccionada: 2548976. Auditoría estática del código y del Design System v1.1, no evaluación de producción ni certificación WCAG.

## Hallazgos

| Área        | Evidencia                                                                                          | Riesgo                                   |
| ----------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Tokens      | globals.css mantiene superficies beige y alias heredados del azul                                  | Identidad fragmentada                    |
| Tipografía  | ConfigViews, StockView, AsignacionRecintoEditorView y LoginScreen contienen pesos ajenos a 400/600 | Jerarquía inconsistente                  |
| Superficies | ConfigViews, StockView y FormulariosPrestamosView conservan gradientes decorativos                 | Desviación visual                        |
| Diálogos    | ModalFrame personalizado y Dialog de Radix coexisten                                               | Comportamiento de foco y cierre desigual |
| Formularios | CatalogCreateLayout ya comparte primitivas; otras altas mantienen composición local                | Duplicación                              |
| Tablas      | StockView y MovimientosRecintosView contienen implementaciones propias                             | Densidad, filtros y acciones variables   |
| Impresión   | Incidencias #19 y #45 siguen abiertas al momento de la revisión                                    | Reconciliación física y documental       |
| Navegación  | Composite y AppShell compartidos; estructura aprobada                                              | Conservar grupos y accesos               |

La clasificación por código no acredita tamaños efectivos, contraste compuesto, navegación real ni éxito de tareas. Capturar evidencias de todas las rutas con datos de prueba y distintos permisos antes de declarar conformidad.

## Alcance operativo

Personal, oficiales y suboficiales, stock, catálogo SIE, etiquetado, tallas, préstamos, asignaciones, artículos, configuración, recordatorios, autenticación, portal personal, documentos y manuales. Conservar la estructura del menú y el acceso destacado de alta de personal; #33 permanece pospuesto.

## Diagnóstico automático en piloto

Ejecutar:

```bash
npm run design:scan:test
npm run design:scan -- --out reports/design-conformance.json
```

El escáner AST revisa literales de texto y segmentos estáticos de plantillas en archivos TS/TSX rastreados, excluyendo código generado. Informa candidatos de pesos tipográficos, gradientes, sombras intensas, radios grandes y text-xs. Incluye ruta, línea, regla y utilidad detectada. No analiza CSS, colores, composición dinámica ni estilos efectivos; puede señalar cadenas que no sean clases o excepciones válidas (por ejemplo, login, impresión y utilidades sobrescritas). Los recuentos son ocurrencias, no pantallas ni incumplimientos confirmados.

El workflow propone publicar el JSON como artifact design-conformance y un resumen. Las pruebas y fallos del escáner sí son controles de ejecución; la deuda de diseño todavía no bloquea. No activar un gate de regresión hasta revisar la línea base y las excepciones. Estado: piloto pendiente de validación en CI.
