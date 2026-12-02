# GOS-DATA-129 — Historial de estados y detección de retrasos

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-03; no autoriza modificar el handler.

## 1. Evidencia

`checkAndUpdateJobDelays` compara `histData[j][2]` con el ID de la orden, obtiene Estado Nuevo desde `histData[j][4]` y usa Fecha/Hora en `histData[j][0]` y `[1]`. No localiza las columnas mediante encabezados.

## 2. Diseño

El test `tests/gos/data129-job-delay-history-header-reorder-runtime.test.js` crea una orden en progreso cuya fecha programada está en el futuro y un evento de inicio ocurrido dos horas antes:
- Canónico: el evento se encuentra y la duración supera el umbral, por lo que la orden pasa a Trabajo retrasado.
- Reordenado: OrdenID/Estado Nuevo cambian de posición; el evento no se encuentra y el fallback a la fecha futura no marca retraso.

Se fija calculateEstimatedDuration en el contexto de prueba para que el umbral sea determinista.

## 3. Límites

La prueba usa reloj relativo y FakeSpreadsheet. No modifica handlers/mocks compartidos, no usa datos reales, no despliega ni ejecuta Beta.

## 4. Criterios

1. Canónico detecta el retraso.
2. Reordenado reproduce la pérdida de evento y el fallback.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos.

**Dictamen:** caracterización adicional F33-COMP-03; Gate 0/F-33 continúa bloqueado.
