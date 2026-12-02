# GOS-DATA-134 — Compatibilidad de lookup y actualización de Usuarios_Sectores

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `5f9206edbc2ba5265c52c9fe9ccde40171b85c7a`  
**Estado:** auditoría de cobertura completada; prueba runtime test-only preparada; CI pendiente.

## 1. Cobertura existente

`handleGetUserSector` y `handleUpdateUserSector` resuelven las columnas Usuario, Sector y Estado mediante `getHeaderMap`. DATA-109 ya caracteriza duplicados y selección de la primera relación en el layout canónico, pero no verifica el comportamiento con columnas reordenadas. DATA-133 demuestra que `handleDeleteUser` es un consumidor diferente y continúa usando posiciones físicas.

## 2. Prueba

`tests/gos/data134-user-sector-lookup-update-header-reorder-runtime.test.js` compara:
- Canónico: Usuario/Sector/Estado.
- Reordenado: Estado/Sector/Usuario.

En ambos casos, lookup debe devolver Sector A y update debe cambiarlo a Sector B en la columna identificada por encabezado, sin agregar una fila nueva. Se usa FakeSpreadsheet local y logger sustituido localmente.

## 3. Límites y criterios

- No modifica handlers, esquema ni mocks compartidos.
- No usa Users externo ni Google real.
- CI SUCCESS y Code Review aprobado antes de cerrar.

**Dictamen:** prueba positiva complementaria para F33-COMP-01; no corrige el hallazgo DATA-133 ni libera Gate 0/F-33.
