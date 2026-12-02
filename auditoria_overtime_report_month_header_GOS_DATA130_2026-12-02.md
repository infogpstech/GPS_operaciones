# GOS-DATA-130 — Dedupe del reporte mensual de horas extras

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** nueva brecha F33-COMP-06; no autoriza modificar el handler.

## 1. Evidencia

`handleGetOvertimeReport` persiste en `Reporte_Horas_Extras` y detecta si el mes ya existe comparando `rData[j][0]` con `monthStr`. No resuelve el encabezado Mes. El cálculo del reporte y la lectura de Historial_Estados son independientes y se mantienen canónicos en este test.

## 2. Diseño

El test `tests/gos/data130-overtime-report-month-header-reorder-runtime.test.js` crea una OI con eventos Instalando/Finalizada en horario extra y una fila mensual existente:
- Canónico: Mes en A; reconoce el registro y no agrega otra fila.
- Reordenado: Mes en B; no detecta el mes existente y añade una fila duplicada.

Solo se usan órdenes, eventos y reportes sintéticos en FakeSpreadsheet. El rol/sector se sustituye localmente para aislar el dedupe.

## 3. Límites

No se cambia el cálculo de horas extras, el formato del reporte ni el handler. No hay acceso a Sheets/Drive reales, producción, mocks compartidos ni Beta.

## 4. Criterios

1. Canónico no duplica el mes.
2. Reordenado reproduce el append duplicado.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos.

**Dictamen:** nueva caracterización F33-COMP-06; Gate 0/F-33 continúa bloqueado.
