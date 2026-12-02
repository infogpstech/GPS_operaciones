# GOS-DATA-150 — escritura de Historial_Estados desde compensación de almuerzo

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `af7685c56303b9b68237c12ae088c06ea177c3e4`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Caracterizar la rama de `handleLunchAndRescheduling` que reajusta el horario de una orden posterior cuando no existe otro técnico disponible. La función registra el cambio como evento en Historial_Estados.

## 2. Evidencia

- La función lee y actualiza Ordenes mediante getHeaderMap.
- Si una orden del mismo técnico se solapa con la compensación de almuerzo y no hay técnico alterno, desplaza el horario a la siguiente hora disponible.
- Después agrega un evento de Historial_Estados con appendRow en orden físico fijo.
- La escritura no resuelve los índices de destino por encabezado.

## 3. Prueba

Archivo: `tests/gos/data150-lunch-rescheduling-history-header-reorder-runtime.test.js`.

- Usa dos órdenes sintéticas del mismo técnico/sector y un final de trabajo a las 12:00.
- Solo hay un técnico, por lo que se ejecuta la rama de reajuste de horario, no la reasignación a otro técnico.
- Fija duración de trabajo en 30 minutos; la orden posterior pasa de 12:30 a 13:00–13:30.
- Compara evento Historial_Estados canónico/reordenado por nombre de encabezado.
- FakeSpreadsheet, sin producción ni mocks compartidos.

## 4. Hallazgo

**H-150-01:** el reajuste de horario se aplica a Ordenes, pero el evento de auditoría queda desplazado si Historial_Estados tiene columnas reordenadas.

## 5. Límites

No caracteriza la rama con técnico alterno disponible, notificaciones ni el invocador que dispara la compensación al finalizar una orden. No define ID/idempotencia de evento ni FSM. No corrige producción ni libera Gate 0/F-33/Beta.
