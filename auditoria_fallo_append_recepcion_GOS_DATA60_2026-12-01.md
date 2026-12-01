# Auditoría GOS-DATA-60 — fallo de appendRow en recepción (2026-12-01)

## Alcance
Prueba runtime aislada que inyecta un fallo controlado en appendRow de RecepcionVehiculos, sin alterar el código productivo.

## Evidencia
handleSaveVehicleReception obtiene nextId mediante getNextId("REC") antes de ejecutar sheet.appendRow(rowData). La excepción de appendRow no se captura en el handler. Por tanto, el contador queda incrementado, la fila no se añade y no se alcanza la actualización de estado de OI ni el registro de auditoría de éxito.

## Reproducción
tests/gos/data60-reception-append-failure-runtime.test.js sustituye temporalmente appendRow por una función que lanza "simulated append failure". Verifica excepción propagada, hoja de recepciones sin fila nueva, Counter_REC incrementado y OI en estado original.

## Dictamen
La persistencia de recepción no tiene compensación para el identificador reservado cuando appendRow falla; el fallo también interrumpe el resto del flujo. Se trata de una operación no atómica, caracterizada en entorno aislado.

**Estado:** CARACTERIZACIÓN; corrección productiva pendiente de Gate 0/F-33.
