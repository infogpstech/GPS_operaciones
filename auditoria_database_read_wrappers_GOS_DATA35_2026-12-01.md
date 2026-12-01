# GOS-DATA-35 — Caracterización de lecturas que crean hojas

**Fecha:** 2026-12-01  
**Estado:** AUDITORÍA Y DISEÑO DE PRUEBAS COMPLETADOS; caracterización test-only pendiente de CI.  
**Dependencia:** H-132 / GOS-DATA-34, F-33/Gate 0.

## Solicitud
«Continua».

## Problema y evidencia estática
En `services/gos/gos-core.js`, el wrapper `Database` delega:
- `getTableValues(tableName)` → `findOrCreateSheet(tableName)` → `getDataRange().getValues()`.
- `getColHeaders(tableName)` → `findOrCreateSheet(tableName)` → `getHeaderMap(sheet)`.

`findOrCreateSheet` inserta una pestaña cuando no existe. Por tanto, ambos métodos de lectura pueden mutar el Spreadsheet y transformar un recurso ausente en una hoja vacía. La respuesta no distingue “tabla inexistente” de “tabla existente sin registros”.

Los métodos `appendRow`, `updateCell` y `deleteRow` también usan FindOrCreate. Esos métodos son mutadores y deberán continuar bajo contratos de comando; el problema específico de esta tarea son los métodos que se presentan como lecturas.

## Alcance
- Añadir pruebas runtime mock para caracterizar el comportamiento actual de `Database.getTableValues` y `Database.getColHeaders` con nombres de hojas inexistentes.
- Confirmar que la primera llamada crea la hoja y devuelve una estructura vacía.
- No cambiar `gos-core.js`, `Database`, handlers, API, frontend, mocks compartidos ni configuración.
- No ejecutar Sheets/Drive reales ni desplegar Apps Script.

## Diseño futuro, no implementación
La futura interfaz read-only debe:
1. Obtener la hoja existente con `getSheetByName` sin llamar FindOrCreate.
2. Devolver un error estructurado `RESOURCE_NOT_FOUND` si no existe.
3. Validar el esquema existente y devolver `SCHEMA_INVALID` cuando los encabezados no cumplan el contrato.
4. No crear ni reparar pestañas desde rutas QUERY.
5. Reservar FindOrCreate/SchemaInitializer a comandos de inicialización controlados.

No se define todavía el contrato de error final ni se cambia el wrapper. Debe aprobarse junto al SchemaRegistry F-33.

## Respaldo y verificación
- Archivo a ampliar: `tests/gos/runtime-characterization.test.js`.
- Respaldo íntegro previo en Git: blob `4669674615aaf0bd5d8722bae6fd470eede7b496` (1,358 líneas).
- Mocks compartidos: `tests/gos/mocks/apps-script.js`, sin modificación prevista.
- Workflow `gos-static-audit` se activa por cambios en `tests/gos/**`; la CI deberá ejecutarse después del commit de pruebas.
- Comparación manual deberá confirmar únicamente dos pruebas nuevas y documentación; sin cambios productivos.

## Criterios de aceptación
1. Prueba demuestra que `getTableValues` crea una pestaña ausente.
2. Prueba demuestra que `getColHeaders` crea una pestaña ausente.
3. Ambas pruebas comprueban el valor devuelto y la existencia posterior de la hoja.
4. CI completa sin fallos; comparar el archivo contra el blob de respaldo y revisar el diff.
5. Code Review manual aprobado.
6. La tarea queda caracterizada, no corregida; la sustitución del wrapper permanece bloqueada por F-33.

## Dictamen inicial
H-132 queda listo para caracterización test-only. La corrección productiva no se inicia hasta completar el contrato QUERY read-only y el SchemaRegistry.


## Revisión tras CI inicial (2026-12-01)
- Run 46739189754: 83/85 PASS; fallaron únicamente las dos pruebas nuevas por intentar acceder a Database como propiedad de env.context.
- Causa: Database es una declaración const en el contexto VM; sus bindings léxicos se evalúan dentro del contexto y no aparecen como propiedades del objeto global.
- Corrección de prueba: importar node:vm y ejecutar cada método mediante vm.runInContext. No cambiar mocks compartidos ni código productivo.
- Respaldo íntegro antes de corregir: b59ff346aaf00afc0ab5d58df8073f0288de351f. La tarea permanece abierta hasta CI exitosa y Code Review.


## Cierre y validación (2026-12-01)
- Commit inicial de pruebas: 8b7cbb1474ecb95843de8eaa59b2b5e34d82f83c; CI 46739189754: 83/85 PASS. Los fallos correspondían a acceder a `Database` mediante `env.context.Database`, aunque está declarada como `const` léxica en el VM.
- Corrección: commit 6d5e1c1cecc3d84dc88eb51ceb473b43a9d88b84; se importó `node:vm` y se llamó mediante `vm.runInContext`.
- CI final 46739438126: SUCCESS, 85/85 PASS, 0 FAIL, 0 skipped.
- GitHub Pages 46739435199: build, deploy y report-build-status SUCCESS.
- Code Review manual APROBADO: comparación con el blob original confirma dos pruebas nuevas; el único ajuste adicional es el acceso correcto al binding léxico. No se modificaron gos-core.js ni mocks compartidos.
- H-132 queda CARACTERIZADO Y VALIDADO LOCALMENTE, no corregido. El acceso read-only sin creación de hojas sigue siendo correctivo pendiente F-33.
- No se ejecutaron pruebas Beta ni despliegue Apps Script.
