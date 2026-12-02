# GOS-DATA-118 — Compatibilidad de técnicos y reasignación con columnas reordenadas

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de conformidad preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambiar el contrato de técnicos ni de órdenes.

## 1. Evidencia

`handleGetTechnicians` construye objetos usando los nombres de encabezado normalizados, y `handleUpdateOrderTechnician` utiliza getHeaderMap para localizar ID y Técnico Asignado. A diferencia de otros handlers posicionales, estos dos flujos deberían tolerar el reordenamiento de columnas.

F33-COMP-04 exige que reordenar Nombre/Sector no seleccione un técnico incorrecto ni escriba en una columna equivocada.

## 2. Diseño de prueba

Archivo: `tests/gos/data118-technician-reassignment-header-reorder-runtime.test.js`.

- Crear Tecnicos con encabezados Sector/Nombre/Estado y una fila sintética.
- Verificar que handleGetTechnicians mapea nombre y sector correctamente.
- Crear Ordenes con encabezados Estado/Técnico Asignado/ID/Sector y reasignar la OI.
- Verificar que solo Técnico Asignado cambia; ID/Estado permanecen.
- FakeSpreadsheet únicamente; sin usuarios/técnicos reales.

## 3. Riesgos y límites

La prueba valida compatibilidad de encabezados, no autenticación, autorización, asignación automática ni relación estable entre Técnico y su ID. El esquema/relación de persona sigue pendiente en F-33.

## 4. Criterios
1. Lectura correcta de Nombre/Sector reordenados.
2. Reasignación escribe la columna correcta.
3. CI SUCCESS y Code Review aprobado.

**Dictamen:** prueba de conformidad parcial F33-COMP-04. No libera Gate 0/F-33.
