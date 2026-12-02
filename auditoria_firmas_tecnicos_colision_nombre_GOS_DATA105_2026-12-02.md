# GOS-DATA-105 — Firmas de técnicos identificadas por nombre visible

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios en Firmas_Tecnicos ni en sus consumidores.

## 1. Evidencia

`handleSaveTechnicianSignature` crea/obtiene Firmas_Tecnicos con dos columnas: Tecnico y Firma. Busca coincidencias comparando el nombre convertido a minúsculas; si encuentra una, sobrescribe la firma en esa fila. Si no, agrega una fila. No usa ID de técnico ni una relación estable con Tecnicos.ID.

Por tanto, dos técnicos distintos que compartan el mismo nombre tras normalización no pueden tener firmas independientes. El segundo guardado reemplaza el primero. La consulta y eliminación también usan el nombre visible.

## 2. Diseño de prueba

Archivo: `tests/gos/data105-technician-signature-name-collision-runtime.test.js`.

- Guardar una firma sintética para “Alex Rivera”.
- Guardar otra firma para “alex rivera”.
- Comprobar que la hoja conserva una sola fila de datos, no tiene ID, y que la segunda firma sobrescribe la primera.
- Consultar con mayúsculas diferentes y comprobar que devuelve la segunda firma.
- Todo en FakeSpreadsheet en memoria; sin imágenes/firma reales, Apps Script desplegado ni datos personales.

## 3. Riesgos y límites

La prueba no afirma que existan homónimos reales; demuestra el comportamiento del código si hay dos identidades con el mismo nombre normalizado. La solución requiere ID estable de Técnico, FK/relación y migración de firmas, así como revisar save/get/delete/getSavedSignatures. No se infiere que el nombre sea único.

## 4. Criterios

1. Colisión por nombre normalizado reproducible.
2. Sobrescritura confirmada y ausencia de ID/FK verificada.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-SCH-11/F33-REL-03. Implementación funcional bloqueada por F-33.
