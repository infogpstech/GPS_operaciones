# GOS-DATA-54 — recepción asociada a OI inexistente

## Auditoría
handleSaveVehicleReception valida únicamente que orderId y tecnico tengan valor. Persiste la fila en RecepcionVehiculos y luego invoca handleUpdateOrderStatus, pero no verifica su resultado. Cuando la OI no existe, el helper devuelve error; la recepción ya fue insertada y el handler principal termina respondiendo success.

## Prueba runtime
La prueba ejecuta el handler real en el harness Apps Script aislado, con hoja Ordenes sin registros. Envía una recepción para OI-NOT-FOUND y comprueba que la respuesta es success y la fila queda persistida aunque no exista la orden asociada.

## Riesgo
Quedan registros huérfanos en RecepcionVehiculos y una respuesta exitosa para una operación parcialmente fallida. El caso se suma a los problemas de concordancia OI/OT identificados en DATA-53.

## Límites
Caracterización test-only. No se cambia producción, no se borran ni modifican datos reales y no se accede a Google Sheets/Drive. La política transaccional/rechazo requiere aprobación Gate 0/F-33.
