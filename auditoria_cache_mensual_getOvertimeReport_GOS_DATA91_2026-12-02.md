# Auditoría GOS-DATA-91 — persistencia mensual de getOvertimeReport (2026-12-02)

## 1. Objetivo
Caracterizar si getOvertimeReport actualiza el reporte persistido cuando aparecen nuevas órdenes/técnicos para un mes que ya tiene al menos una fila.

## 2. Evidencia estática
- handleGetOvertimeReport calcula reportList desde Historial_Estados y Ordenes para el mes solicitado.
- En Reporte_Horas_Extras comprueba exists buscando solo monthStr en columna A.
- Si encuentra cualquier fila del mes, no agrega ninguna fila de reportList, aunque existan técnicos nuevos o datos corregidos.
- La respuesta retorna el reportList recién calculado, que puede diferir del reporte persistido.
- La acción también crea Reporte_Horas_Extras al consultar si no existe y requiere rol existente en Users externo.

## 3. Diseño
- Configurar Users externo sintético con usuario administrador para pasar la validación actual.
- Crear OI/Historial para Técnico A con 1 hora extra en diciembre 2026; primera consulta debe persistir fila del técnico.
- Añadir OI/Historial de Técnico B para el mismo mes; segunda consulta debe devolver A y B, pero el reporte persistido no agrega B porque ya existe una fila del mes.
- Verificar respuesta, filas del reporte y locks.

## 4. Restricciones
Test-only; usar solo Users sintético dentro del harness, sin leer/modificar GPSpedia real. No modificar handler ni política de roles. Sin Beta ni servicios reales. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Dos consultas y cambios de datos reproducibles.
2. Diferencia entre reportList y reporte persistido comprobada.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.

## Resultado runtime y cierre — DATA-91 (2026-12-02)
- Test: tests/gos/data91-overtime-report-month-cache-runtime.test.js.
- Primera consulta devuelve y persiste Técnico-A con una hora extra. Tras añadir Técnico-B para el mismo mes, la segunda respuesta incluye A+B, pero Reporte_Horas_Extras mantiene solo la fila A porque exists se comprueba por monthStr.
- CI 46776074771 SUCCESS: 169/169 PASS; DATA-91 test 81 PASS. Pages 46776072587 SUCCESS.
- Code Review aprobado. Users solo sintético en harness; sin cambios productivos/mocks ni acceso a GPSpedia real.
**Estado: CARACTERIZADA Y VALIDADA EN HARNESS; PERSISTENCIA MENSUAL NO CORREGIDA.**
