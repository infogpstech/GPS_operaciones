# Auditoría GOS-DATA-65 — reenvío de solicitud de recepción e idempotencia (2026-12-01)

## 1. Objetivo
Caracterizar el comportamiento al reenviar una solicitud idéntica saveVehicleReception. Determinar si el handler distingue un reintento de una segunda recepción legítima y documentar el contrato existente sin presuponer que ambas situaciones sean equivalentes.

## 2. Evidencia estática
- handleSaveVehicleReception reserva un nuevo ID REC mediante getNextId en cada invocación y ejecuta appendRow en RecepcionVehiculos.
- El payload no incluye ni valida una clave de idempotencia; el handler no busca una recepción previa equivalente antes de insertar.
- doPost serializa cada invocación y el ScriptLock evita concurrencia simultánea en las acciones de escritura, pero no deduplica solicitudes secuenciales.
- La arquitectura permite múltiples recepciones por OI; por tanto, dos filas para un mismo orderId no constituyen automáticamente un defecto. Sin identificador de operación no se puede diferenciar reintento de una segunda recepción real.
- La caracterización debe medir el comportamiento y dejar pendiente la decisión de contrato/UX; no implementar deduplicación automática.

## 3. Diseño de prueba
- Enviar dos veces el mismo payload sintético a doPost, secuencialmente, dentro del mismo harness.
- Verificar que cada llamada responde success, crea un ID REC distinto y añade una fila; comprobar eventos de historial y auditoría por invocación.
- Confirmar que no hay clave de idempotencia en el contrato actual y que el lock se adquiere/libera por llamada.

## 4. Restricciones
Test-only; sin cambios productivos, mocks compartidos, esquema ni servicios reales. No inferir que la segunda recepción sea incorrecta. No diseñar/implementar idempotency key sin contrato aprobado. Gate 0/F-33 bloqueado y Beta pendiente.

## 5. Criterios
1. Dos envíos idénticos reproducibles.
2. IDs/filas y eventos resultantes comprobados.
3. Dictamen distingue ausencia de deduplicación de un defecto funcional confirmado.
4. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.