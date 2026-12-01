# GOS-DATA-51 — validación runtime de colisiones de ID OT

## Auditoría del alcance
Se contrastó la caracterización sintética DATA-50 con el handler real handleCreateOT y el harness Apps Script aislado. El handler obtiene baseNum desde Configuracion con parseInt(val) || 1000, genera el ID automático y actualiza el contador antes de recorrer Ordenes_Trabajo. La búsqueda posterior solo evita recuperar una OT existente para el mismo OI; no comprueba la unicidad global del ID generado.

## Hallazgo
Un contador atrasado o un valor no numérico puede producir un ID que ya pertenece a otra OI. El handler no lo rechaza y agrega una segunda fila con el mismo ID. La condición de idempotencia por OI no protege la unicidad de ID OT.

## Verificación
Se agregan dos pruebas runtime sobre createAppsScriptEnvironment, ejecutando handleCreateOT real dentro del VM con hojas sintéticas:
- contador automático atrasado frente a una OT de otra OI;
- contador no numérico que activa el fallback a 1000 y colisiona con OT-1001.

## Límites y decisión
Trabajo de caracterización únicamente. No se modifica gos-core.js, datos reales, Sheets/Drive, despliegues ni configuración operativa. La corrección productiva permanece bloqueada por Gate 0/F-33 y requiere contrato de unicidad/migración aprobado.
