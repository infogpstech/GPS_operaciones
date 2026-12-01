# Auditoría GOS-DATA-59 — fallo de serialización tras reservar ID de recepción (2026-12-01)

## Alcance
Caracterización runtime de `handleSaveVehicleReception` en el harness Apps Script aislado.

## Evidencia
El handler ejecuta `getNextId("REC")` antes de construir `rowData`. Después serializa `clienteInfo`, `vehiculoInfo`, `fotos`, `danos` y `calidadCheck` con `JSON.stringify`. Un valor no serializable como `BigInt` hace que JSON.stringify lance una excepción después de incrementar el contador y antes de `appendRow`.

## Reproducción
`tests/gos/data59-reception-serialization-partial-failure-runtime.test.js` pasa `clienteInfo: {referencia: 1n}`. Verifica que el handler lanza, no se crea recepción, el contador `Counter_REC` queda incrementado y el estado de la OI permanece intacto.

## Dictamen
La operación no es atómica: una entrada no serializable consume un identificador aunque no se persista la recepción ni se devuelva una respuesta controlada. Puede producir huecos en la secuencia de IDs y errores no gestionados por el handler.

**Estado:** CARACTERIZACIÓN; no corregido. Solo test y auditoría, sujeto a Gate 0/F-33.
