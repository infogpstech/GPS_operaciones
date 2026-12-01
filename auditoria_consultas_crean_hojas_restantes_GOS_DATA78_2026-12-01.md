# Auditoría GOS-DATA-78 — efectos de esquema en otras consultas GOS (2026-12-01)

## 1. Objetivo
Ampliar la caracterización runtime de lecturas que usan findOrCreateSheet y pueden crear recursos ausentes: getTechnicians, getSavedLocations, getUnavailability y getTechnicianSignature.

## 2. Evidencia estática
- handleGetTechnicians llama findOrCreateSheet("Tecnicos") sin encabezados; crea una hoja vacía si falta y responde lista vacía.
- handleGetSavedLocations llama findOrCreateSheet("UbicacionesGuardadas") sin encabezados; crea una hoja vacía y responde lista vacía.
- handleGetUnavailability llama findOrCreateSheet("Indisponibilidad", headers); crea hoja con encabezados al consultar si falta.
- handleGetTechnicianSignature llama findOrCreateSheet("Firmas_Tecnicos", ["Tecnico", "Firma"]); crea hoja con encabezados si falta.
- DATA-77 cubrió getSavedSignatures/getSpecialTravelHistory; DATA-78 amplía a estos cuatro endpoints.

## 3. Diseño
- Ejecutar cada acción en un FakeSpreadsheet aislado y vacío.
- Comprobar respuesta success/data vacío o firma null según el handler.
- Comprobar hoja creada y su estructura exacta: Tecnicos/UbicacionesGuardadas sin encabezados; Indisponibilidad/Firmas_Tecnicos con encabezados.
- Comprobar lock adquirido/liberado por invocación.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, sin servicios reales ni Beta. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Cuatro consultas ejecutadas con recursos ausentes.
2. Efectos de esquema verificados por separado.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.