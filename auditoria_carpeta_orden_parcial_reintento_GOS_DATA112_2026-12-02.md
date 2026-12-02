# GOS-DATA-112 — Reintento de carpeta de orden incompleta

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios en Drive ni en BackupStorageDestination.

## 1. Evidencia

`handleGetOrCreateOrderFolder(payload)` crea jerarquía Año/Mes/Orden y, solo cuando la carpeta de orden es nueva, crea las subcarpetas Fotografías, PDF, Documentación y Evidencias. Si falla la creación intermedia de una subcarpeta, devuelve error, pero la carpeta de orden y las subcarpetas anteriores permanecen. En el reintento encuentra la carpeta existente y omite toda la creación de subestructura; devuelve success aunque falten carpetas.

## 2. Diseño de prueba

Archivo: `tests/gos/data112-drive-order-folder-partial-retry-runtime.test.js`.

- Envolver el método createFolder del mock para inyectar un fallo de una sola vez al crear PDF dentro de la carpeta Orden.
- Ejecutar handleGetOrCreateOrderFolder con payload sintético.
- Primer intento: error explícito y carpeta creada con solo Fotografías.
- Segundo intento: success, pero la carpeta sigue incompleta y no contiene PDF/Documentación/Evidencias.
- Todo en FakeFolder/FakeSpreadsheet; no se crea nada en Drive real.

## 3. Riesgos y límites

El resultado success del reintento no demuestra que la estructura esté completa. Una operación posterior que espere PDF/Documentación/Evidencias puede fallar o guardar en ubicación ausente. La reparación requiere manifiesto de subcarpetas, verificación de existencia en cada ejecución, idempotencia y registro de fase; no se implementa en DATA-112.

## 4. Criterios

1. Fallo intermedio reproducible.
2. Primer intento devuelve error y conserva estructura parcial.
3. Reintento devuelve success sin completar estructura, reproduciendo la brecha.
4. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-DRV-04/F33-REC-01/02. Implementación funcional bloqueada por contrato F-33.
