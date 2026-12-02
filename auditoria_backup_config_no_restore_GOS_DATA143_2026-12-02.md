# GOS-DATA-143 — respaldo de Configuracion y ausencia de restauración

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `ab7e5d634a71be483637ba670587cc1ded4b2202`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Completar la auditoría del uso indirecto de Configuracion por BackupManager. Verificar si el respaldo transforma datos por posición y si existe una operación de restauración expuesta en el servicio revisado.

## 2. Evidencia de código

- `BackupManager.generateBackup` enumera Configuracion entre las diez tablas respaldadas.
- Para cada tabla usa `Database.getTableValues(sheetName)`; el wrapper devuelve la matriz de valores sin interpretar las claves ni mapear columnas.
- La matriz se serializa a JSON y se guarda mediante `BackupStorageDestination.save`.
- En `services/gos/gos-core.js` no existe un caso `restoreBackup` en el dispatcher `doPost`; la acción sintética devuelve “Acción no soportada”.
- En la inspección de `main.js` y `Utilidades/api-config.js` no se encontraron referencias de backup/restore. Esto no equivale a validar restauración de otros deployments o sistemas externos.

## 3. Hallazgo

**H-143-01:** el respaldo conserva la matriz de Configuracion como está, pero el código revisado no expone una operación inversa de restauración. Existe capacidad de snapshot, no un ciclo backup/restore completo certificado. No se debe presentar el respaldo como recuperación probada.

## 4. Prueba

Archivo: `tests/gos/data143-backup-config-raw-matrix-no-restore-runtime.test.js`.

- Ejecuta generateBackup con Configuracion canónica y reordenada.
- Comprueba que backup.data.Configuracion conserva exactamente encabezados y fila en el orden original.
- Comprueba que la acción restoreBackup no está disponible en el dispatcher GOS_CORE.
- Usa FakeSpreadsheet, FakeDrive y datos sintéticos; no escribe en Drive real.
- No modifica producción ni mocks compartidos.

## 5. Límites y decisiones pendientes

La prueba no acredita integridad de archivos en Drive real, restauración, verificación criptográfica, recuperación parcial, versionado ni compatibilidad entre versiones de esquema. El diseño de BackupManager/RestoreManager y sus criterios de aceptación quedan pendientes de F-33 y del plan de recuperación; no implementar un restaurador antes de definir propiedad de tablas, esquema y migraciones.

## 6. Criterios de cierre

CI SUCCESS, revisión manual y comparación aprobadas. Mantener Gate 0/F-33/Beta bloqueados; no ejecutar operaciones Google reales ni despliegues.


## 7. Cierre

CI R2 46911014602 SUCCESS: 228/228 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados. La prueba confirma que BackupManager conserva la matriz Configuracion sin transformarla y que la acción restoreBackup no está disponible en doPost. DATA-143 queda IMPLEMENTADA (caracterización local); H-143-01 permanece como dependencia de diseño. No se ejecutó Drive real ni restauración.
