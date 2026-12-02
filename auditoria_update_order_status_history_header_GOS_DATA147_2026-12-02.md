# GOS-DATA-147 — escritura de Historial_Estados desde updateOrderStatus

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `bb4f72666b2b8e7ef28963e81f8b855e92f9380b`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Iniciar la revisión de compatibilidad F33-COMP-03 para los escritores de Historial_Estados. DATA-116/129 cubren lectores; esta tarea caracteriza el escritor principal `handleUpdateOrderStatus`.

## 2. Evidencia

- `handleUpdateOrderStatus` actualiza la columna Estado de Ordenes mediante getHeaderMap.
- Después crea/obtiene Historial_Estados y agrega `[Fecha, Hora, OrdenID, Estado Anterior, Estado Nuevo, Usuario, Observaciones]` mediante appendRow.
- La escritura no resuelve los índices de destino mediante getHeaderMap; una hoja existente con columnas reordenadas recibe los valores en posiciones físicas canónicas.
- El fallo de appendRow se absorbe en try/catch (DATA-62); esta prueba no inyecta fallos y se limita a la compatibilidad de columnas.

## 3. Prueba

Archivo: `tests/gos/data147-update-order-status-history-header-reorder-runtime.test.js`.

- Prepara una OI sintética y un Historial_Estados canónico/reordenado.
- Ejecuta handleUpdateOrderStatus con transición Pendiente→En camino.
- Verifica que Ordenes actualiza el estado en ambos layouts.
- Comprueba por nombre de encabezado que el historial canónico conserva sus campos y el reordenado desplaza Fecha/Hora/OrdenID/Estados.
- FakeSpreadsheet y datos sintéticos; no modifica producción ni mocks compartidos.

## 4. Hallazgo y riesgo

**H-147-01:** el escritor principal de Historial_Estados usa appendRow posicional. En un layout reordenado, la fila de evento queda semánticamente corrupta aunque la respuesta sea success y el estado de Ordenes se actualice. Lectores posteriores pueden asociar el evento a otra orden o interpretar fechas/estados incorrectos.

## 5. Límites

No se caracteriza todavía checkAndExpireDrafts, checkAndUpdateJobDelays, handleLunchAndRescheduling ni reassignNextJob, que también escriben historial. No define ID de evento, idempotencia ni FSM. No corrige producción ni libera Gate 0/F-33/Beta.

## 6. Criterios

CI SUCCESS, revisión manual y comparación del diff; mantener test-only y continuar con los escritores restantes.


## 7. Cierre

CI 46912801966 SUCCESS: 231/231 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados. El estado de Ordenes se actualiza; la fila de historial se desplaza con encabezados reordenados. DATA-147 queda IMPLEMENTADA (caracterización local), H-147-01 confirmado; sin cambios productivos/mocks.
