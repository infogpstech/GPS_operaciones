# Auditoría GOS-DATA-73 — actualización de identificadores OI/OT mediante saveOTDetails (2026-12-01)

## 1. Objetivo
Caracterizar si el endpoint saveOTDetails permite modificar columnas de identidad y relación de la OT, además de los campos de detalle previstos por el consumidor frontend.

## 2. Evidencia estática
- services/gos/gos-core.js, handleSaveOTDetails: itera cualquier clave de updates que coincida con un encabezado de Ordenes_Trabajo y ejecuta setValue; no existe allowlist por operación.
- Los encabezados ID y OI_ID forman parte del esquema de OT y son aceptados por la misma ruta genérica que Fotos, Danos, firmas y observaciones.
- main.js, único consumidor localizado de saveOTDetails, envía actualmente Firma_Tecnico, Firma_Cliente_Recepcion y FechaHora_Recepcion. No se observó que el frontend actual envíe ID/OI_ID.
- El endpoint, sin embargo, acepta payloads que cambien ID y OI_ID, lo que puede romper identidad/referencia entre OI y OT. Esta auditoría caracteriza el contrato backend; no afirma que el consumidor actual lo haga.

## 3. Diseño
- Preparar una OT sintética vinculada a OI-73.
- Enviar updates con ID y OI_ID distintos mediante doPost saveOTDetails.
- Verificar respuesta success y valores de identidad/referencia modificados en la fila.
- Mantener la prueba aislada y sin cambios de producción.

## 4. Restricciones
Test-only; no introducir allowlist ni modificar frontend/backend/mocks compartidos. No usar recursos reales ni Beta. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Cambios de ID/OI_ID reproducibles.
2. Verificar respuesta y fila final.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.