# GOS-DATA-100 — BackupManager y respaldo parcial

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios en BackupManager ni en el destino Drive.

## 1. Evidencia

`BackupManager.generateBackup()` recorre una lista fija de diez tablas. Cada lectura de `Database.getTableValues(sheetName)` está dentro de un try/catch individual. Si una tabla falla al leerse, se registra una advertencia y el proceso continúa con las restantes. Después se serializa el objeto parcial y se intenta guardar el archivo. Si el guardado del archivo funciona, el handler devuelve `status: success` aunque falte una tabla.

El test runtime existente confirma cobertura de diez tablas frente a los 28 recursos inventariados. DATA-100 amplía la caracterización para un fallo de lectura en una tabla concreta y confirma que el respaldo se guarda con nueve entradas, sin la tabla fallida, mientras la respuesta sigue siendo success.

## 2. Diseño de prueba

Archivo: `tests/gos/data100-backup-partial-read-failure-success-runtime.test.js`.

- Crear Ordenes sintética en el Spreadsheet mock y reemplazar `getDataRange` solo en esa instancia por una excepción controlada.
- Invocar la acción generateBackup mediante doPost para reproducir el punto de entrada de la aplicación; BackupManager es const léxica dentro del VM y no se expone como propiedad global.
- Verificar status success, archivo creado, ausencia de Ordenes en el objeto de respaldo, nueve tablas presentes, advertencia registrada y datos fuente intactos.
- El mock Drive está aislado; no se accede al Drive real ni a GPSpedia/CATALOG.

## 3. Riesgos y límites

- El éxito actual significa que el archivo se guardó, no que el snapshot incluya todas las tablas previstas.
- Un consumidor podría interpretar el resultado como respaldo completo y usar un archivo incompleto para recuperación.
- La corrección funcional requiere contrato de cobertura, exclusiones justificadas, checksum/manifiesto, tratamiento de fallos y política de reintento/restauración. No se decide en esta caracterización.
- El destino oficial de Drive debe mantenerse sin cambios; la prueba utiliza únicamente el mock ya configurado.

## 4. Criterios

1. Fallo de lectura aislado y reproducible.
2. Resultado, archivo parcial, advertencia y preservación de datos verificados.
3. npm test en GitHub Actions SUCCESS.
4. Diff limitado al test y registros; Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-BKP-01/F33-BKP-02. La implementación de manifiesto, cobertura, checksum, restauración o retry sigue BLOQUEADA por F-33 y no se incluye en DATA-100.
