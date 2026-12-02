# GOS-DATA-126 — Dependencia posicional de cambio de contraseña

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-01; caracterización de Users sintética.

## 1. Evidencia

`handleChangePassword` localiza username en `data[i][1]`, verifica la contraseña actual contra `data[i][2]` y escribe el hash nuevo en la columna física 3. No resuelve estos campos mediante encabezados.

## 2. Diseño

El test `tests/gos/data126-change-password-header-reorder-runtime.test.js` compara:
- Canónico: ID, username, password; localiza y actualiza el hash.
- Reordenado: ID, password, username; no encuentra el username en B y devuelve error sin modificar la fila.

Se sustituye verifyPassword en el contexto de prueba para aislar la búsqueda; el hash nuevo se genera con Utilities mock.

## 3. Límites

Solo FakeSpreadsheet externo sintético. No hay acceso ni escritura a GPSpedia real, no se modifican handlers/mocks compartidos, no se despliega ni se ejecuta Beta. H-101 permanece bloqueante.

## 4. Criterios

1. Canónico actualiza password.
2. Reordenado no localiza username y conserva la fila.
3. CI SUCCESS y Code Review aprobado.
4. Sin datos reales ni cambios productivos.

**Dictamen:** caracterización adicional F33-COMP-01; no libera Gate 0/F-33.
