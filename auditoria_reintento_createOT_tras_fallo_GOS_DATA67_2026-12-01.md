# Auditoría GOS-DATA-67 — reintento de createOT tras persistencia parcial (2026-12-01)

## 1. Objetivo
Caracterizar el reintento de createOT después de que la OT se haya insertado pero falle la actualización de estado OI. Verificar si el camino de recuperación reconcilia la OI y si consume numeración adicional.

## 2. Evidencia estática
- handleCreateOT reserva/incrementa el contador y genera otId antes de comprobar si ya existe una OT para oiId.
- Después de anexar OT, llama handleUpdateOrderStatus. DATA-66 confirma que un fallo en esta llamada deja OT/contador persistidos y OI en estado anterior, con respuesta error.
- En una segunda llamada, el handler vuelve a incrementar contador, detecta la OT existente por OI_ID y retorna success inmediatamente.
- La rama de OT existente retorna antes de handleUpdateOrderStatus; por tanto, no repara el estado OI. El contador adicional se consume aunque no se cree otra OT.
- DATA-51 caracteriza colisiones de IDs y DATA-66 el primer fallo parcial; DATA-67 caracteriza el flujo combinado de reintento/recuperación.

## 3. Diseño de prueba
- Preparar OI/VIN y numeración automática.
- Inyectar fallo de Estado OI solo en la primera solicitud, permitiendo la escritura en el reintento.
- Enviar dos veces el mismo createOT a doPost.
- Verificar primera respuesta error; segunda success con la OT existente; una sola fila OT; contador incrementado dos veces; OI permanece Pendiente porque la rama existente retorna temprano; dos locks adquiridos/liberados.
- No modificar producción ni mocks compartidos.

## 4. Restricciones
Test-only; no implementar compensación ni cambiar la rama de recuperación antes de Gate 0/F-33. Sin recursos reales ni Beta.

## 5. Criterios
1. Fallo solo en primer intento, segundo intento sin fallo inyectado.
2. Comprobar ambas respuestas y estado final de OT/OI/contador.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.