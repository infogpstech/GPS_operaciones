# GOS-DATA-152 — reasignación por almuerzo a técnico alterno

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `481552109b5413dbc1f80e7083078bb5d44f87fc`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Complementar DATA-150, que cubre la rama de reajuste de horario sin técnico alterno, caracterizando la rama de `handleLunchAndRescheduling` que reasigna la orden a otro técnico libre.

## 2. Evidencia

- Cuando una orden posterior invade el descanso, la función busca técnicos alternos del mismo sector.
- Si existe uno disponible, actualiza Técnico Asignado en Ordenes, agrega un evento en Historial_Estados y una notificación.
- La fila de historial se escribe mediante appendRow en orden físico fijo, sin mapear columnas por encabezado.

## 3. Prueba

Archivo: `tests/gos/data152-lunch-rescheduling-alternate-tech-history-header-reorder-runtime.test.js`.

- Prepara dos órdenes y dos técnicos del mismo sector; Beto está libre.
- Ejecuta la compensación a las 12:00 con una orden posterior a las 12:30.
- Verifica que la orden posterior se reasigna a Beto en ambos layouts.
- Comprueba los campos del evento por encabezado en Historial_Estados canónica/reordenada.
- FakeSpreadsheet/FakeDrive y datos sintéticos; sin producción ni mocks compartidos.

## 4. Hallazgo

**H-152-01:** la reasignación a técnico alterno se realiza, pero el evento Historial_Estados queda desplazado con encabezados reordenados. La notificación es un efecto lateral adicional, no el objeto de esta caracterización.

## 5. Límites

No valida notificaciones en un proveedor real, concurrencia, idempotencia ni FSM. No corrige producción ni libera Gate 0/F-33/Beta.


## 6. Cierre

CI 46914919532 SUCCESS: 236/236 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados. La orden se reasigna a Beto; el evento de Historial_Estados se desplaza con headers reordenados. DATA-152 queda IMPLEMENTADA (caracterización local), H-152-01 confirmado.
