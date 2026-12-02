# GOS-DATA-98 — Identidad e idempotencia de eventos

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría estática completada; test runtime de caracterización preparado; CI pendiente.  
**Alcance:** test-only; no autoriza cambios productivos.

## 1. Evidencia de código

### Log_Rendimiento
`handleLogPerformance(orderId, status)` obtiene la OI y su OT, calcula la medición y ejecuta `appendRow` sobre `Log_Rendimiento`. El primer campo de la fila es `orderId`, aunque el encabezado se denomina `ID`. No se genera un identificador distinto para cada medición ni se comprueba si ya existe una medición equivalente. Repetir la función para la misma OI añade otra fila con el mismo valor ID.

### Historial_Estados
`handleUpdateOrderStatus(payload)` actualiza el estado de Ordenes y agrega una fila con Fecha, Hora, OrdenID, Estado Anterior, Estado Nuevo, Usuario y Observaciones. No existe ID de evento ni operationId/idempotency key. La misma solicitud puede volver a insertar un evento; si el estado ya coincide, se registra una transición de un estado hacia sí mismo.

### Contrato documental
El inventario de columnas F-33 marca Historial_Estados sin PK/event ID y Log_Rendimiento con ID reutilizado de OI. El SchemaRegistry sigue siendo preliminar. F33-SCH-12 pide identidad propia e idempotencia para eventos, pero no están aprobados formato, unicidad, retención, semántica de repetición ni clave natural.

## 2. Diseño de prueba

Archivo: `tests/gos/data98-event-idempotency-runtime.test.js`.

- Caso A: preparar Ordenes y Ordenes_Trabajo sintéticas; invocar dos veces `handleLogPerformance` para la misma OI; comprobar que se agregan dos filas con el mismo ID de orden y que no existe columna de evento/idempotencia.
- Caso B: preparar una OI sintética y ejecutar dos veces `handleUpdateOrderStatus` con el mismo payload; comprobar que se agregan dos filas en Historial_Estados y que la segunda refleja En camino → En camino, sin ID/operationId.
- Ambas pruebas usan exclusivamente `createAppsScriptEnvironment`, con Spreadsheet en memoria. No usan endpoints externos, Apps Script desplegado, GPSpedia real ni datos operativos.

## 3. Riesgos y límites

- El ID de orden no identifica de forma única una medición/evento 1:N.
- Los reintentos del cliente pueden duplicar historial y métricas; no se debe asumir que la repetición es intencional o segura.
- No se define todavía si la idempotencia será por operationId, clave compuesta o política de deduplicación. Tampoco se puede deducir una cardinalidad final sin aprobación.
- No implementar solución funcional hasta aprobar F-33/D96 y resolver ownership de escritura.

## 4. Criterios

1. Reproducción de ambos escenarios en el harness.
2. Datos sintéticos y aislamiento de almacenamiento comprobados.
3. npm test en GitHub Actions SUCCESS.
4. Diff manual limitado al test y documentación de DATA-98.
5. Code Review sin observaciones que requieran cambios.

**Dictamen:** caracterización segura para continuar en paralelo. La corrección productiva queda BLOQUEADA por contrato pendiente.
