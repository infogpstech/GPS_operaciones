# GOS-DATA-45 — Matriz de pruebas de aceptación de contrato (mock)

**Estado:** matriz previa a aprobación; los casos no sustituyen pruebas de sistema ni Gate 0.

| Dominio | Caso | Resultado esperado | Estado |
|---|---|---|---|
| OI-OT | OI sin OT | 0 relaciones, no fabricar OT | Mock DATA-43/44 parcial |
| OI-OT | OI con OT duplicadas | conflicto de cardinalidad, no elegir arbitrariamente | Simulado |
| OT lookup | OT ID y OI ID contradictorios | contrato debe rechazar/definir prioridad; no first-match silencioso | pendiente ampliación |
| Recepción | OT pertenece a otra OI | rechazar vínculo cruzado bajo contrato | Helper sintético, no handler |
| Recepción | múltiples recepciones | conservar eventos y asociar por ID | colección mock |
| Historial VIN | VIN repetido en órdenes | devolver historia de todas las órdenes asociadas; VIN no es key | colección mock |
| Sector | usuario duplicado tras normalización | marcar ambigüedad, no first-match | sintético |
| Migración | referencias inexistentes | exception list, sin autofill | DATA-43 |
| Migración | rollback | snapshot intacto | DATA-43 |
| Seguridad | actor/ownership | contrato por separado; pruebas sin actor no pasan | pendiente |
| Concurrencia | dos escrituras simultáneas | lock/idempotencia/transaction contract | pendiente |

## Riesgos de interpretación
La evidencia actual es lectura estática y mock helper; no se ha probado el dispatcher real ni los handlers con fixture integral. En el futuro test runtime, adaptar mock de SpreadsheetApp y aislar IDs de destino; no añadir datos sensibles. No transformar pruebas de riesgo en pass/fail de comportamiento deseado sin distinguir baseline de acceptance.

## Gates de ejecución
- Sintaxis, suites npm y CI confirmados.
- Test fixtures reproducibles y sin destinos externos.
- Code review de los contratos y mapping de todas las referencias.
- Gate 0/F-33 aprobado antes de SchemaRegistry/migración.
- Rollback con respaldo verificado, aprobación de datos reales y deployment controlado.
