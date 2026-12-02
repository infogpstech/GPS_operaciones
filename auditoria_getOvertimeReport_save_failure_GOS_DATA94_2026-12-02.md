# Auditoría GOS-DATA-94 — error de persistencia absorbido en getOvertimeReport (2026-12-02)

## 1. Objetivo
Verificar si un fallo al guardar Reporte_Horas_Extras se propaga al cliente o queda absorbido mientras el handler devuelve success con el cálculo en memoria.

## 2. Evidencia estática
- handleGetOvertimeReport calcula reportList antes de persistir.
- La escritura en Reporte_Horas_Extras está dentro de try/catch.
- El catch solo ejecuta console.error y no modifica un indicador de error.
- El handler devuelve success con reportList después del catch, aunque appendRow no haya persistido los datos.

## 3. Diseño de prueba
Preparar Users externo sintético con rol administrador y datos de Ordenes/Historial_Estados que generen horas extras. Crear Reporte_Horas_Extras con encabezados y sustituir appendRow en esa instancia FakeSheet por una función que lance Error sintético. Ejecutar getOvertimeReport. Verificar status success y reportList calculado, ausencia de filas persistidas, log console.error y liberación de ScriptLock.

## 4. Restricciones
- Inyectar el fallo solo en la instancia FakeSheet local del test.
- No modificar mocks compartidos, handlers ni política de roles.
- Users solo sintético; sin acceso a GPSpedia real, Sheets/Drive reales ni Beta.
- Gate 0/F-33 permanece bloqueado.

## 5. Criterios de aceptación
- appendRow falla de forma reproducible.
- Respuesta success/data, ausencia de persistencia y log de error verificados.
- ScriptLock liberado.
- CI PASS, Code Review aprobado y diff limitado a test/registros.

**Estado: AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.**

## Prueba runtime añadida (2026-12-02)
- Test: tests/gos/data94-overtime-report-save-failure-success-runtime.test.js.
- Users externo sintético admin; se prepara una hora extra y Reporte_Horas_Extras con encabezados. appendRow se reemplaza solo en esa FakeSheet por una función que lanza error.
- Verifica response success con reportList, hoja sin fila persistida, console.error y ScriptLock liberado.
- Sin cambios productivos/mocks compartidos. CI pendiente.


## Resultado runtime y cierre — DATA-94 (2026-12-02)
- Test: tests/gos/data94-overtime-report-save-failure-success-runtime.test.js.
- appendRow falla en la instancia FakeSheet de Reporte_Horas_Extras; getOvertimeReport registra console.error y devuelve success con reportList calculado, pero no persiste ninguna fila. ScriptLock liberado.
- CI 46777049585 SUCCESS: 173/173 PASS; DATA-94 test 85 PASS. Pages 46777048525 SUCCESS.
- Code Review aprobado. Solo test/registros; sin cambios productivos/mocks ni acceso a GPSpedia real.
**Estado: CARACTERIZADA Y VALIDADA EN HARNESS; CONTRATO DE ERROR NO CORREGIDO.**
