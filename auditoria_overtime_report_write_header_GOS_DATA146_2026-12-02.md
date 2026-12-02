# GOS-DATA-146 — escritura de Reporte_Horas_Extras con columnas reordenadas

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `dde46d18822f9a7a9b9071e68b7e5c11b2bef70e`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Continuar F33-COMP-06 después de DATA-130. DATA-130 caracteriza la detección de Mes por columna A; esta tarea comprueba la escritura de Técnico, Horas Extras y Fecha Generación cuando las columnas cambian de posición.

## 2. Evidencia

En `handleGetOvertimeReport` (aprox. líneas 1680–1800):
- La lectura de Ordenes usa getHeaderMap.
- La lectura de Historial_Estados usa posiciones fijas [0], [1], [2], [4].
- La escritura en Reporte_Horas_Extras agrega `[monthStr, item.tecnico, item.horas_extras, timestamp]` con appendRow, sin getHeaderMap.
- La detección de mes compara siempre rData[j][0], ya caracterizada por DATA-130.
- Si Mes permanece en A pero Técnico/Horas Extras cambian, la deduplicación puede encontrar la columna Mes, pero la fila nueva desplaza los campos de reporte. Si Fecha Generación se mueve a A, también falla la detección de mes.

## 3. Prueba

Archivo: `tests/gos/data146-overtime-report-write-header-reorder-runtime.test.js`.

- Genera una medición sintética de dos horas extras para Ana.
- Compara layout canónico con Mes/Horas Extras/Técnico intercambiados y con Fecha Generación en A.
- Comprueba el cálculo de salida por separado de la persistencia y lee las celdas por nombre de encabezado.
- Usa FakeSpreadsheet; rol y sector se sustituyen localmente para aislar el cálculo. No toca producción ni mocks compartidos.

## 4. Hallazgo y riesgo

**H-146-01:** el handler persiste por orden físico fijo. Las columnas Técnico/Horas Extras pueden quedar intercambiadas y Fecha Generación puede recibir el mes, mientras Mes recibe otro dato. Esto corrompe reportes mensuales y dificulta deduplicación posterior.

## 5. Límites

No modifica el cálculo de horas extras ni Historial_Estados. DATA-130 cubre la lectura de Mes; esta tarea no resuelve aún el acceso posicional de Historial_Estados ni el contrato final del reporte. No hay Google runtime ni Beta.

## 6. Criterios

CI SUCCESS, revisión manual, comparación del diff y confirmación de test-only. No corregir producción hasta aprobación del contrato F-33 y del modelo de reportes.


## 7. Cierre

CI 46912342875 SUCCESS: 230/230 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados. El cálculo de horas extras permanece correcto en el fixture; la persistencia por posición física desplaza campos con headers reordenados. DATA-146 queda IMPLEMENTADA (caracterización local); H-146-01 confirmado. No se modifica producción ni mocks compartidos.
