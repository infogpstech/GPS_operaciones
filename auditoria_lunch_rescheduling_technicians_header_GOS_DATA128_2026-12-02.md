# GOS-DATA-128 — Columnas de Técnicos en compensación de almuerzo

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-04; flujo independiente de DATA-127.

## 1. Evidencia

`handleLunchAndRescheduling` recorre la hoja Tecnicos usando `techData[k][1]` como Nombre y `techData[k][5]` como Sector. El flujo selecciona un técnico alternativo cuando el turno siguiente se solapa con la pausa de almuerzo; si no encuentra candidato, cambia el horario.

## 2. Diseño

El test `tests/gos/data128-lunch-rescheduling-technician-header-runtime.test.js` usa órdenes sintéticas y un finishTime posterior a mediodía:
- Canónico: encuentra a Beto en el mismo sector y reasigna la orden.
- Reordenado: no identifica el técnico alternativo y ejecuta la rama de reprogramación horaria.

Se sustituye calculateEstimatedDuration localmente para que la rama de fallback sea determinista.

## 3. Límites

No se cambia el algoritmo de almuerzo ni la elegibilidad. No se modifica producción ni mocks compartidos; no hay datos reales, despliegue ni Beta.

## 4. Criterios

1. Canónico reasigna al técnico disponible.
2. Reordenado reproduce el fallback de reprogramación.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos.

**Dictamen:** caracterización adicional F33-COMP-04; Gate 0/F-33 continúa bloqueado.
