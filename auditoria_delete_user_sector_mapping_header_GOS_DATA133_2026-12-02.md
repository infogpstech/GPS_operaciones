# GOS-DATA-133 — Desactivación de relación Usuario-Sector durante eliminación de usuario

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `d37803e48649581963626fdef56806e032f95f57`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-01; no autoriza corregir producción ni migrar Users.

## 1. Estado actual y evidencia

`handleDeleteUser` elimina el registro de la hoja Users externa y después intenta marcar la relación correspondiente en `Usuarios_Sectores` como `Inactivo`. La búsqueda compara `usData[i][0]` con username y escribe en la columna física 3. No usa `getHeaderMap`.

En contraste, `handleGetUserSector` y `handleUpdateUserSector` obtienen Usuario/Sector/Estado mediante encabezados. DATA-109 caracteriza duplicados en update/lookup, pero no el camino de desactivación ejecutado por delete.

## 2. Riesgo

Con Usuario/Sector/Estado en A/B/C, la relación se desactiva. Si se reordenan los encabezados a Sector/Usuario/Estado, el handler no encuentra el username en A y deja la relación activa, aunque la cuenta Users ya fue eliminada. Esto permite una asociación sectorial residual y demuestra que la escritura secundaria no es compatible con el contrato de encabezados.

## 3. Prueba

`tests/gos/data133-delete-user-sector-mapping-header-reorder-runtime.test.js` ejecuta el handler real en FakeSpreadsheet:
- Canónico: elimina la fila Users y marca la relación como Inactivo.
- Reordenado: elimina la fila Users pero la relación permanece Activo.

Los helpers de rol, sector y logger se sustituyen localmente para aislar el acceso a las hojas. No se modifican mocks compartidos ni se usan datos reales.

## 4. Criterios de aceptación

1. El caso canónico confirma la desactivación.
2. El caso reordenado reproduce la relación activa residual.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos, ni migración, ni despliegue.

**Dictamen:** caracterización adicional F33-COMP-01. H-101 y Gate 0/F-33 siguen bloqueando la migración; no se corrige el handler en DATA-133.
