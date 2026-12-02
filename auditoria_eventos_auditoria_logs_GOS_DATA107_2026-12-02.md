# GOS-DATA-107 — Auditoría y Logs sin ID de evento ni actor contextual

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios en logToSheet ni en esquema.

## 1. Evidencia

`logToSheet(sheetName, module, action, level, message, details)` agrega registros a Auditoria o Logs. El esquema de inicialización contiene seis columnas y ninguna ID. El actor se fija en el literal `SISTEMA`; no se recibe actor contextual. Cada llamada ejecuta appendRow y el error de logging se captura sin propagarse.

Esto limita la correlación inequívoca de eventos y la atribución de acciones a un actor real. No se debe inventar actor desde datos no confiables ni introducir autorización de servidor; la política de GOS reserva la organización de roles al frontend. La identidad/actor para auditoría debe definirse en el contrato de datos.

## 2. Diseño de prueba

Archivo: `tests/gos/data107-audit-log-event-id-runtime.test.js`.

- Ejecutar initializeSystem en el harness.
- Registrar una entrada Auditoria y otra Logs mediante logToSheet.
- Verificar headers sin ID, una fila de evento, actor SISTEMA y persistencia de los datos sintéticos.
- FakeSpreadsheet únicamente; sin servicios externos ni información real.

## 3. Riesgos y límites

La prueba no define cómo obtener identidad de usuario, ni recomienda autenticar o validar roles en el servidor. Solo caracteriza que la auditoría actual no tiene ID propio y atribuye todos los eventos a SISTEMA. Se requiere decisión de owner, identidad permitida, privacidad, redacción y retención.

## 4. Criterios

1. Inicialización y logging reproducibles.
2. Ausencia de ID y actor fijo verificados.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-SCH-11 y contrato de eventos/auditoría. Implementación funcional bloqueada por F-33.
