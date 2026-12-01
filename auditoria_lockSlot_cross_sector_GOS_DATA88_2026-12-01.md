# Auditoría GOS-DATA-88 — reservas simultáneas de mismo horario en sectores distintos (2026-12-01)

## 1. Objetivo
Caracterizar si lockSlot permite reservar el mismo horario para sectores distintos cuando Usuarios contiene una relación Nombre_Usuario/Sector válida.

## 2. Evidencia estática
- lockSlot resuelve userSector mediante la hoja Usuarios y compara Fecha/Hora/Sector para detectar conflicto.
- Si fecha y hora coinciden pero Sector difiere, la fila existente no bloquea la nueva reserva.
- DATA-87 confirmó bloqueo para mismo sector; DATA-86 confirmó que unlockSlot posteriormente elimina locks por fecha/hora sin sector.
- DATA-88 verifica la mitad complementaria del contrato de reservas por sector.

## 3. Diseño
- Preparar Ordenes con lock vigente del Sector A.
- Preparar Usuarios con user-b asignado al Sector B.
- Ejecutar lockSlot para user-b en la misma fecha/hora.
- Verificar success y dos locks vigentes, uno por sector; comprobar lock liberado.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, sin recursos reales ni Beta. No decidir política multi-sector ni añadir autorización backend. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Relación usuario-sector válida.
2. Mismo horario en sectores diferentes aceptado y filas verificadas.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.