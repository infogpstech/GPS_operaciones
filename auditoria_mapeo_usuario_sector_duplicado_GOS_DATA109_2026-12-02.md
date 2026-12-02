# GOS-DATA-109 — Mapeos duplicados Usuario-Sector

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios en la fuente de identidad ni en el contrato de sectores.

## 1. Evidencia

`handleUpdateUserSector` busca por Usuario normalizado con trim/lowercase y actualiza solo la primera coincidencia. Si no hay coincidencia, agrega una fila Usuario/Sector/Estado. No detecta más de una coincidencia ni declara ID propio. `handleGetUserSector` devuelve el primer registro coincidente cuyo Estado sea Activo; si hay dos mapeos activos, el primero determina el sector.

## 2. Diseño de prueba

Archivo: `tests/gos/data109-user-sector-duplicate-mapping-runtime.test.js`.

- Inicializar el harness y agregar dos mapeos sintéticos del mismo username con distinta capitalización y sectores diferentes.
- Actualizar el usuario a Sector C.
- Verificar que solo se actualiza la primera fila, la segunda conserva Sector B y el lookup normalizado devuelve Sector C.
- Confirmar que Usuarios_Sectores no declara ID.
- Todo en FakeSpreadsheet; no se consultan usuarios reales ni servicios externos.

## 3. Riesgos y límites

La prueba no decide si un usuario puede tener varios sectores; el modelo actual parece una relación usuario→sector singular, pero el contrato de cardinalidad/sector principal debe confirmarse. No se debe asumir unicidad de username local frente a USERS externo. La resolución de identidad y owner permanece pendiente.

## 4. Criterios

1. Dos mapeos activos duplicados reproducibles.
2. Primer match actualizado y seleccionado confirmado.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-SCH-11/F33-REL-03 y contrato de sectores. Implementación funcional bloqueada por F-33/D96.
