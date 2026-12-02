# GOS-DATA-114 — Bootstrap dentro de doPost y ScriptLock

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza introducir nuevos locks ni modificar doPost.

## 1. Evidencia

`doPost` adquiere ScriptLock para todas las acciones salvo getTechnicalConsultation y lo libera en finally. La acción getSystemConfig ejecuta handleGetSystemConfig; cuando Configuracion está vacía, esa función inserta parámetros iniciales y llama a initializeSystem dentro de la misma llamada. initializeSystem no solicita otro ScriptLock, por lo que el flujo actual adquiere uno solo.

F33-LOCK-03 requiere evitar lock anidado/deadlock cuando un inicializador se invoca desde doPost ya bloqueado. El test confirma el comportamiento actual, no justifica agregar lock interno.

## 2. Diseño de prueba

Archivo: `tests/gos/data114-bootstrap-inside-doPost-single-lock-runtime.test.js`.

- Ejecutar doPost action getSystemConfig sobre entorno vacío.
- Verificar que bootstrap crea hojas/semillas y que waitAttempts/acquired/released son exactamente uno.
- Comprobar timeout 10000 ms y liberación.
- Usa Spreadsheet/Lock mocks en memoria; sin Apps Script real.

## 3. Riesgos y límites

La prueba no cubre inicializaciones concurrentes reales ni distribución de locks entre deployments. La solución de ocho servicios independientes debe definir un único owner/escritor y coordinación externa. No se añade lock en initializeSystem ni se modifica el dispatcher.

## 4. Criterios

1. Bootstrap disparado desde doPost.
2. Una sola adquisición y liberación en el flujo actual.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización de conformidad parcial F33-LOCK-03. Concurrencia real y ownership siguen pendientes de F-33.
