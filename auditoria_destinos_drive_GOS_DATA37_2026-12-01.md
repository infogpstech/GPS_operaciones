# GOS-DATA-37 — Caracterización de destinos Drive redirigibles

**Fecha:** 2026-12-01  
**Estado:** AUDITORÍA COMPLETADA; pruebas mock pendientes de CI.  
**Dependencia:** H-134 / GOS-DATA-34 y política de almacenamiento de `Instrucciones.md`.

## 1. Solicitud
«Continua».

## 2. Evidencia estática

En `services/gos/gos-core.js` se identifican dos rutas que resuelven la raíz Drive:

1. `CONFIG.ROOT_FOLDER_ID` consulta Script Properties y usa un valor fallback si la propiedad no está definida.
2. `BackupStorageDestination.save` llama a `DriveApp.getFolderById(CONFIG.ROOT_FOLDER_ID)`; el valor efectivo de Script Properties puede dirigir la carpeta de respaldos.
3. `handleGetOrCreateOrderFolder` obtiene `RootFolderId` desde `handleGetSystemConfig()` y prioriza ese parámetro de la hoja `Configuracion` sobre `CONFIG.ROOT_FOLDER_ID`.

La política vigente exige que la raíz oficial GOS sea estructural, declarada explícitamente en código/configuración confiable, y que no se redirija desde parámetros operativos ni overrides de Script Properties desconocidos. Si el destino oficial no está disponible/verificado, la operación debe fallar de forma segura; CATALOG nunca es fallback.

No se verificó el valor real de Script Properties ni la carpeta Drive; no se afirma cuál es el destino efectivo en producción.

## 3. Alcance de caracterización

Se prevén dos pruebas runtime mock:
- Cambiar la propiedad sintética `ROOT_FOLDER_ID` y registrar el ID solicitado por `BackupStorageDestination.save`.
- Añadir `RootFolderId` sintético a Configuracion y registrar el ID solicitado por `handleGetOrCreateOrderFolder`.

Las pruebas deben demostrar que ambos valores externos a la configuración estructural prevalecen en el código actual. No se valida ningún ID real ni se realiza acceso Google.

## 4. Diseño correctivo futuro

- Declarar una sola constante/configuración estructural oficial de raíz GOS, con el valor autorizado por el propietario del proyecto.
- No aceptar `RootFolderId` desde la hoja operativa `Configuracion`.
- No permitir overrides arbitrarios desde Script Properties. Si se conserva la propiedad, su valor debe estar explícitamente aprobado/validado contra el destino oficial; si no hay configuración oficial, devolver error.
- Usar la misma resolución estructural para BackupStorageDestination, carpetas de órdenes, inicializadores y demás operaciones Drive.
- No utilizar CATALOG, carpetas GPSpedia ni ubicaciones personales como fallback.
- Mantener FindOrCreateFolder dentro de la raíz oficial y verificar el padre esperado.

No se modifica el código productivo en esta tarea porque el valor oficial no ha sido verificado en el entorno autorizado.

## 5. Respaldo y aceptación

- Archivo a ampliar: `tests/gos/runtime-characterization.test.js`.
- Respaldo íntegro previo: blob `e71d37ae5c718e08efa8c854137c990e5c5e8d56`.
- No modificar mocks compartidos ni `gos-core.js`.
- CI `gos-static-audit` se activa por `tests/gos/**`.
- Criterios: dos pruebas confirman ambas rutas de redirección; CI completa; diff comparado contra backup; Code Review aprobado.
- No usar Drive real ni desplegar Apps Script.

## 6. Dictamen inicial

H-134 se amplía: no solo la creación de carpetas de órdenes acepta `RootFolderId` operativo; el destino de respaldos también acepta overrides desde Script Properties. GOS-DATA-37 caracteriza ambas rutas. La corrección queda pendiente de confirmar el destino oficial y cerrar Gate 0/F-33.


## Cierre y validación (2026-12-01)
- Commit de pruebas: 484e87be9be22df3863b7d00ae9724b7af11fc92.
- CI 46741474298: SUCCESS, 87/87 PASS, 0 FAIL, 0 skipped.
- GitHub Pages 46741471844: build, deploy y report-build-status SUCCESS.
- Code Review manual APROBADO: las dos pruebas agregadas capturan el ID que solicita cada ruta; no se modificaron `gos-core.js` ni mocks compartidos.
- Backup íntegro previo: e71d37ae5c718e08efa8c854137c990e5c5e8d56.
- H-134 queda caracterizado en mocks. No se corrige producción hasta que el propietario confirme el destino oficial; no se consultó Script Properties ni Drive real.
- No se ejecutaron pruebas Beta ni despliegue Apps Script.
