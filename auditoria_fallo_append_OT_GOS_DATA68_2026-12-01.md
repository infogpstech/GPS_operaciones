# Auditoría GOS-DATA-68 — fallo al anexar OT después de reservar contador (2026-12-01)

## 1. Objetivo
Caracterizar el fallo de appendRow en Ordenes_Trabajo después de que handleCreateOT incremente el contador automático y antes de actualizar el estado OI.

## 2. Evidencia estática
- handleCreateOT calcula el siguiente número y actualiza Configuracion antes de obtener/validar la fila de OT existente y antes de appendRow.
- Si appendRow de Ordenes_Trabajo falla, la excepción llega a doPost y se devuelve status error.
- No existe compensación del contador; la OT no queda insertada y la OI no llega a actualizarse.
- DATA-66 cubre fallo posterior a appendRow OT durante actualización OI; DATA-68 cubre el límite anterior, fallo del appendRow OT tras reservar el ID.

## 3. Diseño de prueba
- Preparar OI/VIN, configuración automática y hoja Ordenes_Trabajo existente con encabezados.
- Inyectar excepción solo en appendRow de Ordenes_Trabajo, sin afectar la creación inicial de la hoja ni el resto de operaciones.
- Invocar doPost createOT; comprobar respuesta error, contador incrementado, OT sin fila nueva, OI sin cambio, historial ausente y lock liberado.

## 4. Restricciones
Test-only; sin cambios productivos ni mocks compartidos, sin servicios reales ni Beta. Gate 0/F-33 sigue bloqueado.

## 5. Criterios
1. Fallo localizado en appendRow de OT.
2. Efectos parciales comprobados por separado.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.