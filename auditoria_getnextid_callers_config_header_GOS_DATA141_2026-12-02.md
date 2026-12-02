# GOS-DATA-141 — propagación de getNextId a operaciones consumidoras

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `1afa7927db18696f6ecffce10021ea1aa7b1974b`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI y revisión pendientes.

## 1. Solicitud y alcance

Continuar F33-COMP-05 después de DATA-138..140, verificando que el defecto de creación de contadores de `getNextId` no se limite al helper aislado y se propague a operaciones reales que generan identificadores. El alcance se limita a consumidores con harness local y datos sintéticos.

## 2. Evidencia estática

En `services/gos/gos-core.js`:
- `getNextId(prefix)`, líneas 286–315, busca `Counter_<prefix>` mediante `getHeaderMap`, pero crea el contador con `appendRow([Sistema, clave, valor, Activo])` en orden físico fijo.
- `handleCreateOrder`, línea 505, consume el prefijo OI.
- `handleAutoAssignTechnical`, línea 808, consume HVE cuando registra un viaje especial; DATA-137 ya caracteriza la escritura del historial, mientras DATA-138 caracteriza el helper.
- `handleSaveVehicleReception`, línea 1152, consume el prefijo REC.
- `handleSaveSavedLocation`, línea 2053, consume el prefijo LOC.
- En esquema canónico, los contadores se leen y actualizan. Con encabezados `Valor / Estado / Clave / Categoría`, la fila nueva queda desplazada: el campo leído como Clave no contiene `Counter_<prefix>`; llamadas posteriores vuelven a generar el mismo identificador.

## 3. Consumidores directos e indirectos de Configuracion

La búsqueda completa de referencias literales en el archivo identifica seis puntos directos: `getNextId`, `handleGetSystemConfig`, `handleAutoAssignTechnical`, `handleGetOTConfig`, `handleUpdateOTConfig` y `handleCreateOT`. DATA-122/131/138/139/140 ya caracterizan las rutas directas pertinentes.

`BackupManager.generateBackup` incluye Configuracion mediante `Database.getTableValues` y serializa la matriz sin interpretar claves ni columnas. En el código revisado no se encontró un restaurador de ese respaldo; su compatibilidad semántica y recuperación son un riesgo separado de F-33/BackupManager, no se declara resuelto por esta tarea.

Los consumidores de `getNextId` detectados son OI, HVE, REC y LOC. Esta prueba añade cobertura de extremo a extremo mock para OI, REC y LOC. HVE queda relacionado con DATA-137 y requiere una prueba específica del camino especial si la auditoría posterior encuentra una brecha no cubierta.

## 4. Prueba diseñada

Archivo: `tests/gos/data141-getnextid-callers-config-header-reorder-runtime.test.js`.

- Compara encabezados canónicos `Categoría / Clave / Valor / Estado` y reordenados `Valor / Estado / Clave / Categoría`.
- Ejecuta dos creaciones OI, dos recepciones REC y dos ubicaciones LOC por entorno.
- Verifica que el esquema canónico genera identificadores secuenciales distintos.
- Verifica que el esquema reordenado repite el primer identificador y crea filas de contador desplazadas.
- Usa FakeSpreadsheet y datos sintéticos. La actualización de estado de recepción se sustituye localmente para aislar la ruta.
- No modifica código productivo, mocks compartidos, recursos reales, Drive, CATALOG ni Apps Script desplegado.

## 5. Riesgos y límites

La repetición de IDs puede provocar colisiones en tablas destino y relaciones ambiguas. La prueba demuestra propagación local, no concurrencia real ni colisiones en Google Sheets. No define el formato definitivo de ID, unicidad global, recuperación de contadores ni el contrato SchemaRegistry. No autoriza una corrección productiva.

## 6. Criterios de cierre

1. CI SUCCESS con todos los tests.
2. Comparación manual del diff contra los blobs previos.
3. Code Review sin observaciones que requieran cambios.
4. Confirmar que solo se añadieron pruebas y registros.
5. Mantener Gate 0/F-33 y BETA-GOS-001..009 bloqueados hasta resolver esquema, IDs, relaciones, ownership y migración.


## 7. Cierre

CI 46909717947 SUCCESS: 226/226 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación del diff aprobados. El test nuevo y los registros son los únicos cambios; no se modificaron servicios productivos ni mocks compartidos. DATA-141 queda IMPLEMENTADA (caracterización local), con H-141-01 confirmado. No se acredita concurrencia ni runtime Google. HVE y BackupManager continúan como tareas específicas; Gate 0/F-33/Beta permanecen bloqueados.
