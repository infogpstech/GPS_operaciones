# Auditoría GOS-DATA-77 — efectos de esquema en consultas de firmas y viajes (2026-12-01)

## 1. Objetivo
Caracterizar las hojas que crean las acciones de lectura getSavedSignatures y getSpecialTravelHistory cuando sus recursos no existen.

## 2. Evidencia estática
- handleGetSavedSignatures llama findOrCreateSheet("Firmas_Tecnicos", ["Tecnico", "Firma"]); si falta la hoja, crea el recurso y agrega encabezados, luego devuelve success con lista vacía.
- handleGetSpecialTravelHistory llama findOrCreateSheet("Tecnicos") sin encabezados, lo que puede crear una hoja vacía. getNextRotationTechnician crea Historial_Viajes_Especiales con encabezados al calcular las rotaciones.
- Ambas acciones se exponen como consultas y se serializan por doPost; no separan consulta de bootstrap/creación de recursos.
- DATA-76 ya caracterizó getOTDetails; DATA-77 amplía evidencia runtime a firmas y viajes.

## 3. Diseño
- Ejecutar getSavedSignatures con Spreadsheet vacío y verificar respuesta success y hoja Firmas_Tecnicos con encabezados.
- Ejecutar getSpecialTravelHistory con Spreadsheet vacío y verificar respuesta success, hoja Tecnicos vacía sin encabezados y hoja Historial_Viajes_Especiales con encabezados.
- Comprobar lock adquirido/liberado por cada acción.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, sin servicios reales ni Beta. No cambiar contratos ni crear SchemaRegistry. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Dos consultas ejecutadas con recursos ausentes.
2. Hojas creadas y esquemas resultantes comprobados.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.