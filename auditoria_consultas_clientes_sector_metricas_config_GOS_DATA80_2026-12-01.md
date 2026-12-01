# Auditoría GOS-DATA-80 — efectos de esquema en consultas de clientes, sector, métricas y configuración (2026-12-01)

## 1. Objetivo
Completar caracterización runtime de otras consultas que llaman findOrCreateSheet: getClients, getUserSector, getDivisionTechniciansCount, getTechnicianMetrics y getOTConfig.

## 2. Evidencia estática
- getClients crea Clientes con encabezados y devuelve lista vacía si no hay registros.
- getUserSector crea Usuarios_Sectores y Tecnicos con encabezados; si no encuentra relación/técnico devuelve sector por defecto San Pedro Sula.
- getDivisionTechniciansCount crea Tecnicos sin encabezados; con hoja vacía y sector válido devuelve count 4 por fallback.
- getTechnicianMetrics crea Log_Rendimiento sin encabezados y devuelve metrics vacías.
- getOTConfig crea Configuracion con encabezados y devuelve valores predeterminados de numeración OT.
- Estas son consultas con efectos de creación de esquema/defaults; DATA-80 solo mide el comportamiento, no cambia la política.

## 3. Diseño
- Ejecutar cada acción en FakeSpreadsheet aislado y vacío.
- Verificar respuesta y hojas creadas con estructura exacta.
- Confirmar valores de fallback/default y lock liberado en cada llamada.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, recursos reales ni Beta. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Cinco consultas reproducibles.
2. Estructuras y valores por defecto comprobados.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.