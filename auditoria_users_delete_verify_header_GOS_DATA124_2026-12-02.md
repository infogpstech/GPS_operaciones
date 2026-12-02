# GOS-DATA-124 — Dependencia posicional de eliminación y verificación Users

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-01; caracterización de lectura sobre Users sintética.

## 1. Evidencia

`handleDeleteUser` y `handleVerifyPassword` localizan username mediante `data[i][1]`. `handleVerifyPassword` lee la contraseña desde `data[i][2]`. Ninguno usa encabezados para resolver los campos.

## 2. Diseño

El test `tests/gos/data124-users-delete-verify-header-reorder-runtime.test.js` compara:
- Canónico: ID, username, password, privilegios; verificación exitosa y eliminación de la cuenta.
- Reordenado: ID, privilegios, username, password; el código no encuentra el username en B y devuelve error tanto al verificar como al eliminar.

Se sustituyen getUserRole, handleGetUserSector y verifyPassword localmente para aislar el mapeo de columnas. Solo se usa FakeSpreadsheet externo.

## 3. Riesgos y límites

La prueba no autoriza migración ni escrituras en GPSpedia. H-101 y el contrato de propiedad/identidad GOS siguen bloqueando cambios productivos. No se usan cuentas reales, no se despliega y no se modifican mocks compartidos.

## 4. Criterios

1. Layout canónico verifica y elimina.
2. Layout reordenado reproduce fallos de búsqueda.
3. CI SUCCESS y Code Review aprobado.
4. Sin datos reales ni cambios productivos.

**Dictamen:** caracterización adicional F33-COMP-01; no libera Gate 0/F-33.
