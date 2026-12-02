# Auditoría GOS-DATA-89 — mutaciones de estado durante getOrders (2026-12-01)

## 1. Objetivo
Caracterizar si la consulta getOrders ejecuta tareas de mantenimiento que modifican Ordenes/Historial_Estados antes de devolver los datos.

## 2. Evidencia estática
- handleGetOrders ejecuta checkAndExpireDrafts() y checkAndUpdateJobDelays() antes de leer y mapear las filas.
- checkAndExpireDrafts cambia Borrador a Expirada después de 60 minutos y registra Historial_Estados; también elimina locks con LOCK_TS vencido.
- checkAndUpdateJobDelays puede modificar Estado/Observaciones y registrar historial cuando detecta retrasos.
- La acción nominalmente de lectura tiene efectos de comando/mantenimiento. DATA-32 documentó esta separación pendiente; DATA-89 la verifica runtime.

## 3. Diseño
- Preparar una OI en estado Borrador con fecha/hora más de 60 minutos en el pasado.
- Ejecutar doPost getOrders.
- Verificar que la respuesta success ya contiene Estado Expirada, que la fila fue mutada y que Historial_Estados contiene transición Borrador→Expirada.
- Comprobar lock liberado.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, sin servicios reales ni Beta. No cambiar umbral de 60 minutos ni separar QUERY/COMMAND en esta tarea. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Estado previo/fecha reproducibles.
2. Mutación por GET y evento histórico comprobados.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.