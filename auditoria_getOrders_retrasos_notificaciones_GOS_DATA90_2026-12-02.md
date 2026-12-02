# Auditoría GOS-DATA-90 — retrasos y notificaciones generados por getOrders (2026-12-02)

## 1. Objetivo
Caracterizar si getOrders, además de expirar borradores, cambia estados de trabajo atrasados y crea notificaciones durante una consulta.

## 2. Evidencia estática
- handleGetOrders llama checkAndUpdateJobDelays antes de leer los registros.
- checkAndUpdateJobDelays identifica estados en progreso, calcula tiempo transcurrido y duración estimada.
- Si se supera la duración, cambia Estado a Trabajo retrasado, agrega Historial_Estados y crea Notificaciones con evento Retraso.
- Para revisión por falla sin intervención, la función omite el cálculo por duración indeterminada.
- DATA-89 confirmó expiración de borradores desde GET; DATA-90 cubre la rama de retrasos/notificaciones.

## 3. Diseño
- Preparar OI en estado Instalando, tipo Instalación nueva, fecha/hora 3 horas en el pasado y técnico asignado.
- Ejecutar doPost getOrders.
- Verificar Estado Trabajo retrasado en respuesta/fila, transición histórica y notificación Retraso.
- Comprobar lock liberado.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, sin servicios reales ni Beta. No cambiar estimaciones ni estados; Gate 0/F-33 bloqueado.

## 5. Criterios
1. Tiempo transcurrido supera duración estimada.
2. Cambio de estado, historial y notificación comprobados.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.

## Prueba runtime añadida (2026-12-02)
- Test: tests/gos/data90-getOrders-delay-notification-runtime.test.js.
- Prepara una orden Instalando, tipo Instalación nueva, con fecha/hora 3 horas antes y técnico asignado; ejecuta getOrders mediante doPost.
- Verifica Estado Trabajo retrasado en fila y respuesta, transición Historial_Estados y Notificación de tipo Retraso dirigida al técnico. ScriptLock liberado.
- Sin cambios productivos/mocks compartidos. CI pendiente.


## GOS-DATA-90 — deduplicación del test (2026-12-02)
- Se detectaron dos archivos que caracterizaban el mismo escenario por una carrera de commits concurrentes.
- Se conserva el test canónico tests/gos/data90-get-orders-delay-notification-runtime.test.js y se elimina tests/gos/data90-getOrders-delay-notification-runtime.test.js para evitar ejecutar dos veces la misma prueba.
- El resultado CI previo incluía ambos tests idénticos; se ejecutará nuevamente la suite tras la deduplicación.
