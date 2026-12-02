# GOS-DATA-119 — Dependencia posicional del vínculo OI–OT

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** caracterización de F33-COMP-02; no autoriza modificar el handler ni el esquema.

## 1. Evidencia

En `services/gos/gos-core.js`, `handleCreateOT` construye/recupera la hoja `Ordenes_Trabajo` con encabezados `ID`, `OI_ID`, `Estado`, entre otros. Sin embargo, la deduplicación recorre los registros y compara `otData[i][1]` con `oiId`. La búsqueda usa la posición física 2 en lugar del encabezado `OI_ID`.

## 2. Escenario

El test `tests/gos/data119-create-ot-oi-id-header-reorder-runtime.test.js` prepara dos entornos independientes con FakeSpreadsheet:
- Canónico: `ID / OI_ID / Estado`; una OT existente debe recuperarse sin agregar fila.
- Reordenado: `ID / Estado / OI_ID`; el código actual consulta la columna B (Estado), no C (OI_ID), y agrega una segunda OT para la misma OI.

La numeración manual y el stub local de actualización de estado aíslan la deduplicación y evitan efectos secundarios no relacionados.

## 3. Riesgos y límites

La prueba no implementa la corrección ni decide el contrato final de claves, IDs o cardinalidad OI↔OT. No ejecuta Apps Script desplegado, Sheets/Drive reales ni Beta. El append en orden fijo puede producir además una fila desalineada bajo encabezados reordenados; se registra como consecuencia del mismo hallazgo, no como una corrección.

## 4. Criterios de aceptación de la caracterización

1. Entorno canónico: devuelve la OT existente y conserva el número de filas.
2. Entorno reordenado: evidencia que no localiza OI_ID por encabezado y agrega fila duplicada.
3. CI SUCCESS y revisión manual del diff/test.
4. Sin cambios productivos ni modificaciones a mocks compartidos.

**Dictamen:** F33-COMP-02 queda caracterizado si CI y Code Review pasan; no libera Gate 0/F-33.
