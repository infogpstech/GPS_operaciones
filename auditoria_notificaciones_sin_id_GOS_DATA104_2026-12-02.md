# GOS-DATA-104 — Notificaciones sin identidad de evento/idempotencia

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios en Notificaciones ni en su contrato.

## 1. Evidencia

`handleSendNotification(payload)` crea/obtiene Notificaciones con encabezados Fecha, Destinatario, Tipo, Mensaje y Estado; después ejecuta appendRow y devuelve success. No declara ID de evento, operationId ni clave de deduplicación. Dos invocaciones con el mismo payload insertan dos filas pendientes equivalentes.

La ausencia de idempotency key implica que un reintento de transporte o de cliente puede crear otra notificación. No se asume que todas las notificaciones repetidas sean inválidas; el contrato de deduplicación debe distinguir evento nuevo de reintento.

## 2. Diseño de prueba

Archivo: `tests/gos/data104-notification-retry-duplicates-runtime.test.js`.

- Ejecutar dos veces handleSendNotification con el mismo payload sintético.
- Verificar ambas respuestas success, encabezados sin ID y dos filas con destinatario/tipo/mensaje/estado idénticos.
- Usar FakeSpreadsheet en memoria; sin servicios externos, Apps Script desplegado ni datos reales.

## 3. Riesgos y límites

No se define aún ventana de deduplicación, fuente de operationId, retención, reintento de entrega ni si notificaciones agrupadas deben colapsarse. La corrección requiere decisión de contrato y owner GOS-Admin; no se añade columna ni se cambia handler en DATA-104.

## 4. Criterios

1. Reproducción de dos solicitudes idénticas.
2. Dos filas equivalentes y ausencia de identificador de evento verificados.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura relacionada con F33-SCH-11/F33-SCH-12 y F33-BKP? No aplica. La implementación funcional permanece BLOQUEADA por F-33.
