# GOS-DATA-151 — escritura de Historial_Estados desde reassignNextJob

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `8c7b2b1c727b7bfa2aa2925c319ae2519912ab06`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Caracterizar la rama forzada de `handleReassignNextJob` que reasigna la siguiente orden a otro técnico disponible y registra la transición en Historial_Estados.

## 2. Evidencia

- La función localiza las órdenes y técnicos mediante sus posiciones derivadas de getHeaderMap.
- Con `force=true`, selecciona el primer técnico alternativo disponible, actualiza Técnico Asignado y agrega un evento a Historial_Estados.
- El evento se escribe mediante appendRow con orden físico fijo Fecha/Hora/OrdenID/Estado Anterior/Estado Nuevo/Usuario/Observaciones.
- No mapea el destino por encabezado; el historial se desplaza si el orden físico cambia.

## 3. Prueba

Archivo: `tests/gos/data151-reassign-next-job-history-header-reorder-runtime.test.js`.

- Prepara dos órdenes del mismo día y dos técnicos del mismo sector; Beto está libre.
- Ejecuta handleReassignNextJob con force=true.
- Verifica que la orden posterior se reasigna a Beto en ambos layouts y compara el evento por encabezado.
- FakeSpreadsheet y datos sintéticos; sin producción ni mocks compartidos.

## 4. Hallazgo

**H-151-01:** la reasignación operativa se realiza correctamente, pero el evento de Historial_Estados queda desplazado con encabezados reordenados.

## 5. Límites

No caracteriza la rama de consulta `tech_available`, el invocador UI ni concurrencia. No define FSM, ID de evento ni idempotencia. No corrige producción ni libera Gate 0/F-33/Beta.


## 6. Cierre

CI 46914717236 SUCCESS: 235/235 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados. La orden posterior se reasigna a Beto; el evento se desplaza en headers reordenados. DATA-151 queda IMPLEMENTADA (caracterización local), H-151-01 confirmado.
