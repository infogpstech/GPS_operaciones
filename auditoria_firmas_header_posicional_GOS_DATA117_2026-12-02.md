# GOS-DATA-117 — Guardado de firmas depende del orden físico de columnas

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza modificar Firmas_Tecnicos ni sus consumidores.

## 1. Evidencia

`handleSaveTechnicianSignature` busca el técnico en `data[i][0]` y actualiza la columna 2. Esto presupone que el encabezado Tecnico está en A y Firma en B. Si las mismas columnas se reordenan a Firma/Tecnico, no encuentra el registro existente y agrega una fila posicional [tecnico, firma] bajo encabezados invertidos.

F33-COMP-05 exige que reordenar Técnico/Firma no provoque escrituras en columnas equivocadas ni duplicación.

## 2. Diseño de prueba

Archivo: `tests/gos/data117-technician-signature-header-reorder-runtime.test.js`.
- Crear Firmas_Tecnicos con encabezados Firma/Tecnico y una fila existente para Alex Rivera.
- Guardar otra firma para el mismo técnico.
- Verificar que la fila original no se actualiza y se agrega una segunda fila [Alex Rivera, firma-nueva], demostrando la dependencia posicional.
- FakeSpreadsheet únicamente; sin firmas reales ni Apps Script desplegado.

## 3. Riesgos y límites

La prueba no define migración ni clave primaria de técnico; DATA-105 ya caracteriza colisión por nombre. La corrección debe usar headerMap y un ID técnico estable aprobado, y revisar save/get/delete/list. No modificar el handler en DATA-117.

## 4. Criterios
1. Reordenamiento reproducible.
2. Append incorrecto y conservación de fila anterior verificados.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización de no conformidad F33-COMP-05/F33-REL-03. Implementación funcional bloqueada por F-33.
