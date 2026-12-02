# GOS-DATA-127 — Reasignación automática y columnas de Técnicos

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-04; complemento a DATA-118.

## 1. Evidencia

`handleReassignNextJob` lee el nombre del técnico con `techData[k][1]` y el sector con `techData[k][5]`. Estos accesos presuponen el orden físico ID/Nombre/Lat/Lng/UltimaAct/Sector. DATA-118 cubre el listado y la reasignación directa, no esta ruta automática.

## 2. Diseño

El test `tests/gos/data127-reassign-next-job-technician-header-runtime.test.js` crea dos órdenes del mismo técnico en el mismo día y un técnico alternativo libre:
- Canónico: Nombre en B y Sector en F; con `force=true` reasigna la siguiente orden al técnico disponible.
- Reordenado: Sector en B y Nombre en F; la función no identifica al candidato y devuelve `no_tech_available`.

Solo se utilizan órdenes/técnicos sintéticos en FakeSpreadsheet.

## 3. Límites

No se modifica el algoritmo, la elegibilidad ni el contrato de identidad. No se modifican producción ni mocks compartidos; no hay datos reales, despliegue ni Beta.

## 4. Criterios

1. Canónico reasigna a Beto.
2. Reordenado reproduce ausencia de técnico elegible.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos.

**Dictamen:** caracterización adicional F33-COMP-04; Gate 0/F-33 continúa bloqueado.
