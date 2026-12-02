# GOS-DATA-102 — Reintento de archivado tras fallo de eliminación

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios productivos ni migración de esquema.

## 1. Evidencia

`handleArchiveOldOrders()` selecciona órdenes Finalizada con más de 30 días, copia cada fila a `Ordenes_Archivo` mediante appendRow y después elimina las filas de Ordenes. La copia y la eliminación son pasos separados; no se observa una clave de operación, búsqueda de duplicado ni compensación ante un fallo de deleteRow. `Ordenes_Archivo` se obtiene sin encabezados cuando no existe.

Si appendRow funciona y deleteRow falla, el origen permanece y la copia ya existe. Al reintentar, la misma orden vuelve a agregarse antes de eliminarse del origen, dejando dos copias archivadas.

## 2. Diseño de prueba

Archivo: `tests/gos/data102-archive-retry-duplicates-runtime.test.js`.

- Crear una OI sintética Finalizada con fecha relativa de 60 días.
- Inyectar un fallo de una sola vez en deleteRow de la hoja fuente.
- Comprobar que el primer intento lanza el error después de crear la primera copia y conserva el origen.
- Restaurar deleteRow y repetir; verificar que el origen se elimina, pero el archivo contiene dos filas idénticas para la misma OI.
- Todo ocurre en FakeSpreadsheet en memoria; no hay Apps Script/Sheets/Drive real.

## 3. Riesgos y límites

El test caracteriza duplicación por fallo parcial/reintento. No define si el archivado debe ser transaccional, idempotente por OI_ID, reversible o mantener múltiples versiones. La regla de ID/clave única, headers de Ordenes_Archivo, ownership y política de borrado siguen pendientes en F-33. No se debe implementar una deduplicación arbitraria sin aprobar cardinalidad y retención.

## 4. Criterios

1. Fallo intermedio reproducible después de copiar y antes de borrar.
2. Reintento reproducible y duplicado detectado.
3. Fuente preservada en primer fallo y eliminada solo en segundo intento exitoso.
4. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-SCH-14 y F33-REC-01/02. La corrección productiva permanece BLOQUEADA por F-33.
