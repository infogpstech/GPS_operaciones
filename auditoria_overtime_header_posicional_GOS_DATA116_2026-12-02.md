# GOS-DATA-116 — Reporte de horas extras depende del orden físico de Historial_Estados

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza modificar el handler ni las decisiones DATA-96.

## 1. Evidencia

`handleGetOvertimeReport` construye cada evento leyendo posiciones fijas de la fila de Historial_Estados: row[0] como fecha, row[1] como hora, row[2] como OrdenID y row[4] como Estado Nuevo. No utiliza getHeaderMap para ese historial. Si se reordenan las columnas manteniendo los mismos nombres y valores, el handler interpreta campos incorrectos y puede devolver un reporte vacío.

F33-COMP-03 exige que el reporte de horas extras lea campos canónicos y no posiciones físicas tras reordenar A-E.

## 2. Diseño de prueba

Archivo: `tests/gos/data116-overtime-report-history-header-reorder-runtime.test.js`.

- Crear dos entornos sintéticos con el mismo usuario administrador, orden y eventos.
- Entorno A usa encabezados canónicos: 17:30 Instalando, 18:30 Finalizada; devuelve 1 hora extra.
- Entorno B contiene exactamente los mismos datos con encabezados reordenados; el handler devuelve lista vacía.
- Se invoca getOvertimeReport por doPost; USERS/Sheets son mocks en memoria.

## 3. Riesgos y límites

La prueba caracteriza dependencia posicional, no resuelve el contrato de horas extras ni las decisiones DATA-96 sobre locks/agenda/sector. No cambiar el handler ni aprobar el cálculo a partir de este test. La corrección requiere headerMap y validación de esquema, además de revisar todos los consumidores del historial.

## 4. Criterios

1. Reporte canónico produce 1 hora extra.
2. Reordenamiento equivalente pierde el evento y devuelve vacío.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-COMP-03. Implementación funcional bloqueada por F-33/D96.
