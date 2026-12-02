# GOS-DATA-149 — escritura de Historial_Estados desde checkAndUpdateJobDelays

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `0f579fa4dac14b79b7a5fd474172c898a0bb4935`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Complementar DATA-129, que caracteriza la lectura posicional de Historial_Estados por `checkAndUpdateJobDelays`, con una comprobación explícita de la escritura del evento Trabajo retrasado.

## 2. Evidencia

- `checkAndUpdateJobDelays` busca el evento de inicio mediante posiciones [2]/[4]/[0]/[1] para OrdenID/Estado Nuevo/Fecha/Hora.
- Si no encuentra el evento, usa la fecha/hora programadas de Ordenes como fallback.
- Cuando supera la duración estimada, actualiza Ordenes y agrega un evento mediante appendRow en orden canónico.
- En headers reordenados, la lectura puede fallar y usar fallback; si la orden programada también supera el umbral, el evento nuevo se persiste por posición fija y queda desplazado.

## 3. Prueba

Archivo: `tests/gos/data149-job-delay-history-write-header-reorder-runtime.test.js`.

- Prepara una orden Instalando con fecha/hora de inicio sintética dos horas antes.
- Fija duración estimada a 30 minutos.
- Compara Historial_Estados canónico/reordenado.
- Verifica que Ordenes cambia a Trabajo retrasado y que el evento nuevo queda correctamente escrito solo en el layout canónico.
- FakeSpreadsheet y reloj relativo; sin producción ni mocks compartidos.

## 4. Hallazgo y riesgo

**H-149-01:** checkAndUpdateJobDelays combina lectura posicional y escritura posicional. Con historial reordenado puede usar un fallback distinto y persistir un evento semánticamente incorrecto, afectando futuros cálculos de retraso.

## 5. Límites

No prueba el invocador getOrders ni concurrencia; DATA-90/129 cubren efectos de consulta y lectura. No define FSM, idempotencia ni ID de evento. No corrige producción ni libera Gate 0/F-33/Beta.


## 7. Cierre

CI 46913310685 SUCCESS: 233/233 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados. La orden se marca Trabajo retrasado; el evento se desplaza en headers reordenados. DATA-149 queda IMPLEMENTADA (caracterización local), H-149-01 confirmado.
