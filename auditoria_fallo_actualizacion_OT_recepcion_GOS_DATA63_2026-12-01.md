# Auditoría GOS-DATA-63 — fallo al actualizar detalles de OT desde recepción (2026-12-01)

## 1. Objetivo
Caracterizar el fallo de escritura en Ordenes_Trabajo dentro del flujo saveVehicleReception, después de persistir recepción y actualizar la OI. La tarea continúa la secuencia de integridad parcial sin cambiar producción.

## 2. Evidencia estática
- services/gos/gos-core.js, handleSaveVehicleReception: después de insertar RecepcionVehiculos y llamar handleUpdateOrderStatus, si se suministra otId, localiza la OT y escribe Fotos, Danos, CalidadCheck y Estado.
- Todo el bloque de consulta/actualización OT está dentro de try/catch. Si cualquier setValue falla, se captura con console.error y el handler continúa al log de Auditoria y devuelve success.
- Por tanto, recepción y OI pueden quedar actualizadas mientras la OT conserva detalles/estado anteriores; el evento Auditoria final puede seguir registrando éxito de recepción sin informar la actualización parcial.
- DATA-61 y DATA-62 ya cubren fallos de appendRow en Auditoria e Historial_Estados respectivamente. DATA-63 aísla una escritura OT.

## 3. Diseño
- doPost real en harness VM aislado, con OI y OT sintéticas relacionadas por OI_ID.
- Inyectar excepción únicamente en el setValue de la fila OT, dejando operativas RecepcionVehiculos, Ordenes, Historial_Estados y Auditoria.
- Comprobar respuesta API, recepción, estado OI, OT sin modificar, historial, auditoría final, diagnóstico y liberación del lock.

## 4. Restricciones
Test-only. No modificar gos-core.js, mocks compartidos, endpoints, esquema ni servicios Google reales. No desplegar Apps Script ni ejecutar Beta. Gate 0/F-33 permanece bloqueado.

## 5. Criterios de aceptación
1. Fallo localizado en escritura OT y no en las demás hojas.
2. Comprobación independiente de cada efecto y de la respuesta JSON.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.

## DATA-63 — revisión de CI y corrección de test (2026-12-01)
- CI inicial 46767475100: FAILURE, 143/144 PASS. Falló solo la aserción del diagnóstico, no las aserciones de persistencia/respuesta.
- Causa: el test reemplazó getRange por un objeto que no implementaba getValues; getHeaderMap falló antes de llegar al setValue de OT. El error observado era del doble de prueba, no del handler.
- Corrección: conservar FakeRange y sus métodos de lectura, sustituyendo únicamente setValue para inyectar el fallo en la escritura OT. Assertions originales permanecen; no se debilita el escenario.
- Repetir CI y Code Review sobre el nuevo commit.


## GOS-DATA-63 — cierre CI y Code Review (2026-12-01)
- Commit inicial de prueba: cbcf0ef81631e68e2e05192e83d877f8e910e5f0. CI 46767475100 FAILURE: 143/144 PASS por mock de prueba incompleto (getRange no conservaba getValues).
- Corrección test-only: e3d42b0a5b092d5cd20f3cccf5d38ee53dd35fc0 preserva FakeRange y reemplaza únicamente setValue; no se alteraron assertions.
- CI final GOS static audit 46767705443 SUCCESS: 144/144 PASS, 0 FAIL, 0 skipped; DATA-63 aparece explícitamente como test 56 PASS.
- Code Review manual: APROBADO. El test confirma fallo localizado en setValue OT, recepción y OI persistidas, OT sin cambios, historial y Auditoria presentes, diagnóstico capturado y lock liberado. No modifica producción ni mocks compartidos.
- H-RECEPTION-OT-PARTIAL confirmado en harness. DATA-63 CARACTERIZADA/VALIDADA EN CI, NO CORREGIDA EN PRODUCCIÓN. Gate 0/F-33 y Beta siguen pendientes.
