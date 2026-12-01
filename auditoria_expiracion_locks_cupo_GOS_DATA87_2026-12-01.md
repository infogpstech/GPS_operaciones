# Auditoría GOS-DATA-87 — expiración de locks y bloqueo de cupo (2026-12-01)

## 1. Objetivo
Caracterizar la expiración de locks temporales a los cinco minutos y la prevención de un segundo lock activo para el mismo horario/sector.

## 2. Evidencia estática
- checkAndExpireDrafts inspecciona filas con Estado reservando y Observaciones que comienzan LOCK_TS:.
- Calcula expiración en LOCK_TS + 5 minutos y elimina la fila si now > lockExp.
- handleLockSlot llama checkAndExpireDrafts antes de buscar colisiones; luego compara Fecha/Hora/Sector y bloquea si Estado no es cancelada/expirada.
- Los locks expirados se eliminan sin evento Historial_Estados específico; los locks activos producen error de cupo ocupado.

## 3. Diseño
- Caso expirado: insertar lock con LOCK_TS relativo a Date.now()-10min y volver a reservar el mismo horario/sector; verificar eliminación del anterior y creación del nuevo.
- Caso vigente: insertar lock con LOCK_TS actual y volver a reservar mismo horario/sector; verificar error y que la fila original permanece sin duplicado.
- Verificar respuesta, filas, historial auxiliar y liberación de locks.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, servicios reales ni Beta. No cambiar duración de 5 minutos ni política de expiración sin contrato. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Ambos escenarios reproducibles con tiempos relativos.
2. Expiración y colisión comprobadas por separado.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.