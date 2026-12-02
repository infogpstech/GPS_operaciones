# GOS-DATA-101 — Fallo del destino oficial de respaldos

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios en configuración ni destino Drive.

## 1. Evidencia

`BackupStorageDestination.save` obtiene la carpeta indicada por `CONFIG.ROOT_FOLDER_ID` y crea/usa su subcarpeta Backups. Si `DriveApp.getFolderById` falla, el método registra error y devuelve false. `BackupManager.generateBackup` convierte ese false en error y devuelve `status: error`; registra el fallo en Logs. La prueba existente del harness configura un destino Drive sintético permitido y rechaza otros IDs.

## 2. Diseño

Archivo: `tests/gos/data101-backup-destination-failure-runtime.test.js`.

- Crear entorno Apps Script aislado.
- Sustituir `DriveApp.getFolderById` solo en el contexto del test por una función que registre el ID recibido y lance una excepción sintética.
- Invocar la acción generateBackup mediante doPost; BackupManager es const léxica dentro del contexto VM y no es propiedad global accesible desde el test.
- Comprobar status error, mensaje, una única solicitud al destino oficial sintético, ausencia de carpeta/backup alternativo y registro de error en consola/Logs.
- No hay conexión a Drive real, CATALOG ni servicios desplegados.

## 3. Riesgos y límites

La prueba confirma el comportamiento de error cuando el destino oficial no está disponible; no acredita permisos, creación real de carpetas, restauración ni reintentos. La configuración oficial debe permanecer explícita y no puede usar fallback a una ubicación alternativa. El test no modifica el destino ni sus propiedades.

## 4. Criterios

1. Fallo de destino reproducible en el mock.
2. No se intenta una segunda ubicación ni se crea backup alternativo.
3. Error devuelto y log de diagnóstico verificados.
4. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-BKP-03/F33-DRV-03/05. La prueba no libera Gate 0 ni sustituye validación Beta del destino aislado autorizado.
