# Auditoría GOS-DATA-86 — desbloqueo de locks entre sectores/usuarios (2026-12-01)

## 1. Objetivo
Caracterizar si unlockSlot limita la eliminación al usuario/sector que creó el lock o si elimina todos los locks con la misma fecha y hora.

## 2. Evidencia estática
- handleUnlockSlot recibe solo date y slot.
- Busca IDs que comienzan con LOCK-date-slot y Estado reservando; no compara username ni Sector.
- lockSlot sí permite reservas concurrentes por sector porque compara Fecha/Hora/Sector.
- Por tanto, unlockSlot puede eliminar locks de otros sectores/usuarios para la misma fecha/hora. Esta auditoría caracteriza el comportamiento; el alcance funcional de desbloqueo debe definirse.

## 3. Diseño
- Preparar Ordenes con dos locks de misma fecha/hora en sectores y usuarios distintos, más una OI real.
- Ejecutar unlockSlot con fecha/hora.
- Comprobar que se eliminan ambos locks independientemente de sector/usuario y que la OI real permanece.
- Comprobar respuesta y lock liberado.

## 4. Restricciones
Test-only; no modificar handlers/mocks compartidos; sin recursos reales ni Beta. No añadir autorización backend ni roles avanzados; documentar alcance de comando para decisión de contrato. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Dos locks cross-sector reproducibles.
2. Resultado de eliminación por fila verificado.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.