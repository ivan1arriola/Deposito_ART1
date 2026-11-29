# Modelo de dominio

## Propietarios funcionales

- Identidad y usuarios: sesión, cuentas, roles y credenciales.
- Personal: datos, rangos, bajas, reactivación y perfiles.
- Catálogos: rangos, baterías, tipos y referencias.
- Equipos e inventario: catálogo, SIE, existencias, ubicaciones y conciliación.
- Registros y asignaciones: entregas, devoluciones, destinatarios y anulaciones.
- Préstamos: entrega, estado vigente, devolución e historial.
- Artículos: ingresos, egresos y entregas.
- Etiquetado: cajas, estanterías y códigos.
- Documentos: consultas y presentación de información autorizada.
- Auditoría: trazabilidad, historial y restauración según políticas vigentes.
- Recordatorios: tareas y preferencias.

## Invariantes que deben preservarse

El saldo de equipos de depósito se obtiene de unidad menos subalternos, asignaciones y préstamos. SIE es una referencia independiente; no reemplaza existencia calculada. El significado de cada categoría debe conservarse según los contratos actuales; no redefinirlo mediante una optimización.

Las entregas y devoluciones son movimientos históricos. Las anulaciones y bajas no deben borrar evidencia histórica ni producir efectos dobles. Los reportes de personal activo excluyen baja: true. Los reportes históricos conservan las referencias correspondientes. No ocultar saldos negativos ni sustituir indisponibilidad por cero.

La existencia de artículos se calcula desde ingresos y egresos. Las operaciones críticas que verifican saldo y escriben movimientos deben ser atómicas y tener protección frente a concurrencia. Una modificación de reglas de disponibilidad exige aprobación y pruebas, especialmente si cambia la aceptación actual de saldos negativos.

No confundir equipo y artículo; beneficiario, responsable y actor autenticado tienen significados distintos. La identidad del actor se obtiene de sesión, no de un campo manipulable del cliente.

## Contratos

Definir cantidades enteras, unidades, identificadores, fechas, estados y nulabilidad. Los BigInt cruzan JSON como cadenas decimales. Fechas civiles se preservan sin conversión accidental de zona horaria; instantes se serializan con zona explícita. Los enums del dominio no deben depender del cliente generado.

El esquema Prisma y las pruebas de caracterización son referencias del comportamiento vigente; este documento no sustituye una especificación funcional aprobada.
