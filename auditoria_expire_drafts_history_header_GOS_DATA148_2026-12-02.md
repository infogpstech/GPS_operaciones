# GOS-DATA-148 — escritura de Historial_Estados desde checkAndExpireDrafts

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `88fcf16e75ca7fabc8c85deec5f1c6438786fe82`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Continuar F33-COMP-03 con el escritor de eventos de expiración de borradores, `checkAndExpireDrafts`, invocado por rutas de consulta/operación del dispatcher.

## 2. Evidencia

- `checkAndExpireDrafts` lee Ordenes por getHeaderMap.
- Cuando detecta un Borrador vencido, cambia el Estado a Expirada mediante el índice mapeado.
- Registra el evento con appendRow en Historial_Estados usando orden físico fijo Fecha/Hora/OrdenID/Estado Anterior/Estado Nuevo/Usuario/Observaciones.
- No resuelve el destino por encabezados; una hoja reordenada recibe los campos desplazados.

## 3. Prueba

Archivo: `tests/gos/data148-expire-drafts-history-header-reorder-runtime.test.js`.

- Usa una orden Borrador sintética con fecha/hora vencida.
- Ejecuta checkAndExpireDrafts directamente.
- Comprueba que Ordenes cambia a Expirada en ambos layouts y compara los valores del evento por encabezado.
- FakeSpreadsheet y datos sintéticos; sin producción ni mocks compartidos.

## 4. Hallazgo

**H-148-01:** la expiración actualiza la orden por encabezado, pero el evento Historial_Estados se escribe por posición física y queda malformado con columnas reordenadas.

## 5. Límites

No prueba el invocador doPost/getOrders, la concurrencia ni la expiración de locks Reservando; DATA-89 cubre la expiración bajo demanda en canónico. No define ID/idempotencia de evento ni corrige producción.

## 6. Criterios

CI SUCCESS, comparación y Code Review aprobados; mantener Gate 0/F-33/Beta bloqueados.


## 7. Cierre

CI 46913027838 SUCCESS: 232/232 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados. La orden se marca Expirada; el evento de Historial_Estados queda semánticamente correcto solo en layout canónico. DATA-148 queda IMPLEMENTADA (caracterización local), H-148-01 confirmado.
