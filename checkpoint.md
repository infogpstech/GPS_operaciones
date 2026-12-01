

## GOS-DATA-27 — cierre de caracterización (2026-12-01)
- Commit de pruebas: ea27abc60cdb46270e07a09233edc3d417ecaf55; respaldo previo runtime test: 2e9f29b80da4b7f530c27fef0996d2a5bcb54a82.
- CI 46726691165: SUCCESS, 66/66 PASS, 0 FAIL, 0 skipped. Tests 52/53 confirman el comportamiento de updateOTConfig y deleteTechnicianSignature con columnas reordenadas.
- Code Review aprobado; diff solo añade dos tests, sin cambios a gos-core.js ni mocks.
- GitHub Pages run 46726688820: SUCCESS. No se ejecutó despliegue Apps Script ni se accedió a hojas reales.
- H-124 queda caracterizada, no corregida; correctivo por SchemaRegistry pendiente F-33.
- Siguiente: GOS-DATA-28 — revisar getOTConfig y el resto del contrato de Firmas_Tecnicos (get/save/delete) para identificar lecturas/escrituras inconsistentes ante encabezados faltantes, duplicados o reordenados.


## GOS-DATA-28 — getOTConfig y firmas, caracterización añadida
- HEAD de partida: 3784a514530e651cf9f00b70d25de69e2c9b13a8; rama v1_work.
- H-125: getOTConfig ignora claves bajo encabezados reordenados y devuelve defaults; saveTechnicianSignature anexa una fila con campos intercambiados; getTechnicianSignature devuelve null aunque exista firma.
- Se añaden tres pruebas runtime mock por doPost para esos escenarios; H-124 ya cubre updateOTConfig/deleteTechnicianSignature.
- Solo tests y documentación; sin cambios productivos ni datos reales. CI/Review pendientes.


## GOS-DATA-28 — cierre de caracterización (2026-12-01)
- Commit de pruebas: 60202cc4fe798927c0a5dc0fc059fe3ae688365d; respaldo previo runtime test: 759f8c79f4065c72c574b7293843052325acf7f4.
- CI 46727128523: SUCCESS, 69/69 PASS, 0 FAIL, 0 skipped. Tests 54-56 confirman los tres escenarios de OT y firmas con columnas reordenadas.
- Code Review aprobado; diff añade solo tres pruebas, sin cambios productivos ni mocks.
- GitHub Pages run 46727125443: SUCCESS. Sin despliegue Apps Script ni acceso a hojas reales.
- H-125 caracterizado, no corregido. Siguiente: GOS-DATA-29 — revisar los otros handlers de configuración que acceden a Configuracion por índices físicos y sus interacciones con getHeaderMap/SchemaRegistry.
