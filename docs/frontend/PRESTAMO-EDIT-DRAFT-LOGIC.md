# Lógica de edición administrativa de préstamos

createPrestamoEditDraft inicializa el borrador a partir del préstamo. validatePrestamoEditDraft conserva el orden y los mensajes de las validaciones existentes. buildPrestamoEditPayload transforma el borrador en el contrato de edición existente, con trim, cantidades numéricas y devolución condicional. usePrestamoEdit controla el ciclo de vida local, error, envío y cierre tras éxito. El propietario conserva el cierre del detalle seleccionado mediante callback.

No se modifica el contrato remoto ni se añade una regla de negocio. Las pruebas caracterizan inicialización, orden de validación, payload, fallo remoto y cierre tras éxito. Este cambio depende de #84.
