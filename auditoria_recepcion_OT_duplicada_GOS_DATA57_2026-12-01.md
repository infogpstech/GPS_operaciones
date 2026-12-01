# GOS-DATA-57 — identificadores OT duplicados al registrar recepción

## Auditoría
handleSaveVehicleReception localiza la OT por ID y termina al encontrar la primera coincidencia. No detecta cardinalidad mayor que uno, por lo que un ID OT duplicado puede hacer que solo una fila reciba fotos, daños, checklist y cambio de estado.

## Prueba runtime
Con dos filas Ordenes_Trabajo que comparten OT-DUP y apuntan a la misma OI, la prueba ejecuta el handler real y comprueba que únicamente la primera fila se modifica; la segunda conserva sus valores anteriores. La recepción se registra y la API responde success.

## Límites
Caracterización test-only en harness aislado. No se modifica producción ni datos reales. Gate 0/F-33 bloqueado.
