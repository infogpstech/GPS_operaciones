# Auditoría GOS-DATA-66 — fallo al actualizar OI después de crear OT (2026-12-01)

## 1. Objetivo
Caracterizar el efecto parcial de handleCreateOT cuando la fila de OT se inserta correctamente, pero falla la escritura posterior del estado de OI.

## 2. Evidencia estática
- services/gos/gos-core.js, handleCreateOT: valida OI y VIN; reserva/incrementa la numeración OT; anexa la fila en Ordenes_Trabajo; después llama handleUpdateOrderStatus para marcar la OI como Vehículo recibido.
- La llamada a handleUpdateOrderStatus no está dentro de un try/catch local. Si falla la escritura del estado OI, la excepción sube a doPost.
- doPost captura la excepción y responde status error, pero no elimina ni compensa la OT ya anexada ni revierte el contador OT.
- Por tanto, el cliente recibe error aunque la OT exista y el contador haya avanzado; la OI puede conservar el estado anterior. Un reintento posterior puede encontrar OT existente, pero el handler incrementa la numeración antes de comprobar la existencia.
- DATA-51 ya caracteriza colisiones de IDs OT; DATA-66 se limita a la frontera de persistencia OT -> actualización OI.

## 3. Diseño de prueba
- Preparar OI sintética con VIN y estado Pendiente, y Configuracion con numeración automática.
- Inyectar fallo solo en setValue de Estado de la hoja Ordenes, preservando lecturas y demás operaciones.
- Invocar doPost createOT y verificar respuesta error, fila OT persistida, contador OT incrementado, estado OI sin cambio, ausencia/presencia de historial según el punto de fallo y liberación del lock.
- No cambiar producción ni mocks compartidos.

## 4. Restricciones
Test-only; no usar recursos Google reales, no desplegar Apps Script ni ejecutar Beta. No modificar contrato ni introducir compensaciones antes de Gate 0/F-33.

## 5. Criterios
1. Fallo localizado en actualización de Estado OI tras appendRow OT.
2. Verificar por separado respuesta, fila OT, contador, OI, historial y lock.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.