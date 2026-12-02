# GOS-DATA-120 — Dependencia posicional de Users externo

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-01, caracterización de lectura; no autoriza migrar ni escribir en GPSpedia.

## 1. Evidencia

`getGpsPediaUsersSheet` abre la hoja externa `Users`. `getUserRole` identifica username en `row[1]` y privilegios en `row[3]`. `handleGetUsersList` construye el resultado desde índices fijos `row[0]`, `row[1]`, `row[3]`, `row[4]`, `row[5]` y `row[6]`. No utiliza encabezados para localizar esos campos.

## 2. Diseño de prueba

El test `tests/gos/data120-users-header-reorder-runtime.test.js` usa exclusivamente `env.users`, el Spreadsheet externo sintético aislado por `createAppsScriptEnvironment`. Comprueba:
- Encabezados canónicos: reconoce el rol Jefe y lista el usuario.
- Encabezados reordenados: deja de reconocer el username/rol y no lista el usuario.
- Encabezado de privilegios ausente: el índice fijo interpreta otro campo como rol.

Se reemplaza localmente la consulta de sector para aislar el contrato de lectura Users. No se escribe en la hoja externa.

## 3. Riesgos y límites

La prueba caracteriza un consumidor heredado; no justifica mantener Users como fuente GOS. H-101 y la decisión de propiedad/identidad siguen pendientes. No modificar AUTH/USERS/GPSpedia, no migrar cuentas, no desplegar y no acceder a datos reales.

## 4. Criterios

1. El layout canónico conserva el comportamiento observado.
2. El reordenamiento y la ausencia de privilegios evidencian la dependencia posicional.
3. Solo lectura mock; CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos ni modificaciones a mocks compartidos.

**Dictamen:** caracterización parcial F33-COMP-01; no libera Gate 0/F-33 ni autoriza migración.
