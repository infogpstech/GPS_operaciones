# Auditoría GOS-DATA-74 — cambio directo de estado OT mediante saveOTDetails (2026-12-01)

## 1. Objetivo
Caracterizar si saveOTDetails permite cambiar Estado de OT directamente, sin pasar por handleUpdateOrderStatus ni generar el historial de transición correspondiente.

## 2. Evidencia estática
- handleSaveOTDetails acepta cualquier clave presente en headerMap y ejecuta setValue; Estado es una columna de Ordenes_Trabajo.
- La acción updateOrderStatus es la ruta separada que actualiza Ordenes y agrega Historial_Estados, además de lógica secundaria en ciertos estados.
- saveOTDetails no llama handleUpdateOrderStatus, no crea historial y no valida un conjunto de transiciones/estados.
- El consumidor frontend localizado usa saveOTDetails para firmas/fecha, no para Estado; el endpoint backend genérico permite aun así enviar Estado.
- La matriz FSM sigue siendo propuesta pendiente de aprobación; esta prueba caracteriza el bypass de ruta, no determina por sí sola qué transiciones son válidas.

## 3. Diseño
- Preparar OI sintética en estado Pendiente y OT vinculada en estado Recepción.
- Enviar saveOTDetails con updates.Estado = Finalizada.
- Comprobar API success, Estado OT cambiado, OI sin cambio y ausencia de Historial_Estados.
- No invocar updateOrderStatus ni modificar producción.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos/servicios reales/Beta. No inventar FSM ni clasificar una transición como inválida sin contrato aprobado. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Cambio directo de Estado reproducible.
2. Divergencia OI/OT e historial comprobada por separado.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.