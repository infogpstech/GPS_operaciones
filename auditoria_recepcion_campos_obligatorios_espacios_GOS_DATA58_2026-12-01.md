# Auditoría GOS-DATA-58 — campos obligatorios de recepción con espacios (2026-12-01)

## Alcance
Caracterización runtime aislada de `handleSaveVehicleReception`. No modifica lógica productiva ni accede a Google Sheets/Drive reales.

## Evidencia de código
El handler valida `if (!orderId || !tecnico)`. La condición rechaza valores vacíos, pero no normaliza ni aplica `trim()`; las cadenas compuestas por espacios se consideran verdaderas. Posteriormente ambas cadenas se serializan/persisten directamente en `RecepcionVehiculos`.

## Reproducción
La prueba `tests/gos/data58-reception-whitespace-required-fields-runtime.test.js` ejecuta el handler real en el harness Apps Script aislado con `orderId: '   '` y `tecnico: '   '`. Comprueba que la respuesta sea success, se añada la recepción con ambos valores en blanco visual y la OI válida de control permanezca sin cambios.

## Dictamen
Hallazgo de validación de integridad: campos obligatorios que contienen únicamente espacios pasan la validación y generan un registro de recepción sin identificador/ técnico utilizable. El estado de una OI válida no cambia porque el identificador recibido no coincide.

**Estado:** CARACTERIZACIÓN AÑADIDA; corrección productiva pendiente de Gate 0/F-33. No se debilitaron asserts ni se alteró producción.
