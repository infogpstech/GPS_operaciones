# GOS-DATA-110 — Bootstrap crea mapeos Usuario-Sector de demostración

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambiar seeds ni el esquema.

## 1. Evidencia

`initializeSystem()` crea Usuarios_Sectores con Usuario/Sector/Estado y, cuando está vacía, agrega tres filas fijas: tecnico→San Pedro Sula, tecnico_exterior→Tegucigalpa y supervisor→La Ceiba. La segunda ejecución no duplica esas filas porque el seed solo se aplica cuando getLastRow() <= 1.

El criterio F33-SEED-02 establece que Usuarios_Sectores no debe recibir relaciones de usuarios de demostración y que los seeds se limiten a catálogos aprobados. Por tanto, el bootstrap actual introduce mapeos de usuarios no verificados en un Spreadsheet vacío. La idempotencia de la segunda ejecución no convierte esos valores en seeds válidos.

## 2. Diseño de prueba

Archivo: `tests/gos/data110-bootstrap-seeds-demo-user-sector-runtime.test.js`.

- Ejecutar initializeSystem sobre un entorno vacío.
- Comprobar exactamente los tres mapeos de demostración actuales.
- Ejecutar initializeSystem por segunda vez y verificar que conserva los mismos datos sin duplicarlos.
- Todo en FakeSpreadsheet; no usa usuarios reales ni Apps Script desplegado.

## 3. Riesgos y límites

Los mapeos pueden asignar sectores a usernames inexistentes o incorrectos. No se deben reemplazar por otros usuarios de ejemplo ni inferir identidad desde USERS externo. La solución debe retirar seeds de personas y mantener solo catálogos aprobados; el origen/ownership de usuarios y sectores requiere contrato F-33/D96.

## 4. Criterios

1. El test reproduce las tres filas actuales.
2. La segunda ejecución es idempotente.
3. CI SUCCESS y Code Review aprobado.
4. La corrección funcional se implementa solo tras el contrato de bootstrap y fuente de identidad.

**Dictamen:** caracterización de una no conformidad F33-SEED-02/SEED-03. La corrección productiva permanece pendiente de revisión de contrato y aprobación F-33.
