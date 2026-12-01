# Auditoría GOS-DATA-79 — efectos de esquema en consultas de portal e historial VIN (2026-12-01)

## 1. Objetivo
Caracterizar los efectos de lectura de getClientPortalData y getVehicleHistory cuando faltan sus hojas base.

## 2. Evidencia estática
- handleGetClientPortalData usa findOrCreateSheet("Ordenes") para localizar la OI; si no existe, crea la hoja antes de devolver acceso denegado por orden inexistente.
- handleGetVehicleHistory usa findOrCreateSheet("Ordenes") y, si continúa la consulta, findOrCreateSheet("RecepcionVehiculos"); puede crear ambos recursos aunque sea una consulta.
- La respuesta de portal y la consulta de historial no separan lectura de creación de esquema.
- DATA-76 a DATA-78 ya caracterizaron otras consultas directas; DATA-79 cubre portal/historial VIN.

## 3. Diseño
- Ejecutar getClientPortalData con Ordenes ausente y token sintético; comprobar respuesta y hoja creada.
- Ejecutar getVehicleHistory con VIN sintético y Spreadsheet vacío; comprobar respuesta y recursos creados por el handler según el flujo real.
- Comprobar locks liberados.
- No inferir seguridad del token ni comportamiento de deployment; usar únicamente harness.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, recursos reales ni Beta. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Estado inicial y efectos de ambas consultas reproducibles.
2. Respuestas/hojas comprobadas.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.