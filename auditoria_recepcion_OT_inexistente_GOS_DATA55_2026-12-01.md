# GOS-DATA-55 — OT inexistente suministrada al guardar recepción

## Auditoría
handleSaveVehicleReception persiste la recepción y, cuando recibe otId, busca la OT por ID. Si no encuentra coincidencia, no devuelve error ni informa el resultado; el handler continúa y responde success. Esto permite una recepción asociada a una OI válida sin actualizar la OT que el cliente explícitamente suministró.

## Prueba runtime
La prueba ejecuta el handler real en harness aislado con OI válida, una OT real distinta del ID enviado y otId=OT-NOT-FOUND. Comprueba que la recepción se guarda, la respuesta es success y la OT existente permanece sin cambios.

## Límites
Caracterización test-only; no modifica producción ni datos reales. Debe definirse si OT es obligatoria para cada flujo o si puede ser opcional; si se suministra, el ID inexistente debe tratarse explícitamente. Gate 0/F-33 bloqueado.
