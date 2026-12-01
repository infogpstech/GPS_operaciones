

## GOS-DATA-27 — cierre de caracterización (2026-12-01)
- Commit de pruebas: ea27abc60cdb46270e07a09233edc3d417ecaf55; respaldo previo runtime test: 2e9f29b80da4b7f530c27fef0996d2a5bcb54a82.
- CI 46726691165: SUCCESS, 66/66 PASS, 0 FAIL, 0 skipped. Tests 52/53 confirman el comportamiento de updateOTConfig y deleteTechnicianSignature con columnas reordenadas.
- Code Review aprobado; diff solo añade dos tests, sin cambios a gos-core.js ni mocks.
- GitHub Pages run 46726688820: SUCCESS. No se ejecutó despliegue Apps Script ni se accedió a hojas reales.
- H-124 queda caracterizada, no corregida; correctivo por SchemaRegistry pendiente F-33.
- Siguiente: GOS-DATA-28 — revisar getOTConfig y el resto del contrato de Firmas_Tecnicos (get/save/delete) para identificar lecturas/escrituras inconsistentes ante encabezados faltantes, duplicados o reordenados.
