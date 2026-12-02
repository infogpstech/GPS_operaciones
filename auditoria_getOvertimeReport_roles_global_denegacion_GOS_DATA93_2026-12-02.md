# Auditoría GOS-DATA-93 — acceso global y denegación en getOvertimeReport (2026-12-02)

## 1. Objetivo
Verificar los extremos del control de acceso ya implementado en handleGetOvertimeReport: vista global para Administrador/Desarrollador y denegación para roles no autorizados.

## 2. Evidencia estática
- getUserRole lee privilegios desde Users externo.
- isDev incluye los roles desarrollador y administrador; para ellos no se filtra por sector.
- isJefe incluye jefe, jefe de division y gerente; DATA-92 confirmó el filtro al sector del solicitante.
- Para cualquier otro rol, handleGetOvertimeReport devuelve error de permisos antes de crear Reporte_Horas_Extras o consultar datos de órdenes/historial.

## 3. Diseño de prueba
**Caso A — Administrador:** Users externo sintético con rol administrador; preparar órdenes y eventos de horas extras de dos técnicos en sectores distintos. Invocar getOvertimeReport y verificar que respuesta/reporte contienen ambos técnicos.
**Caso B — Técnico:** Users externo sintético con rol tecnico; invocar getOvertimeReport y verificar error de permisos, ausencia de Reporte_Horas_Extras y ausencia de mutaciones en hojas de negocio.
Verificar liberación de ScriptLock en ambos casos.

## 4. Restricciones
- Users externo solo sintético dentro del harness; no leer ni modificar GPSpedia real.
- No cambiar handler, roles, mocks compartidos ni política de acceso.
- Sin servicios reales, despliegues ni Beta.
- Gate 0/F-33 permanece bloqueado.

## 5. Criterios de aceptación
- Administrador obtiene datos de ambos sectores.
- Técnico no autorizado recibe error y no obtiene reporte ni provoca persistencia.
- Ambos ScriptLock se liberan.
- CI PASS, Code Review aprobado y diff limitado a test/registros.

**Estado: AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.**

## Prueba runtime añadida (2026-12-02)
- Test: tests/gos/data93-overtime-report-admin-global-and-role-denial-runtime.test.js; contiene dos casos independientes.
- Administrador sintético: obtiene Técnicos A+B en sectores distintos y ambos quedan en Reporte_Horas_Extras.
- Técnico sintético: recibe error de permisos; no se crean Ordenes, Historial_Estados ni Reporte_Horas_Extras.
- En ambos casos ScriptLock se libera. Users solo sintético en harness. CI pendiente.


## Resultado runtime y cierre — DATA-93 (2026-12-02)
- Test: tests/gos/data93-overtime-report-admin-global-and-role-denial-runtime.test.js.
- Caso Administrador: getOvertimeReport devuelve técnicos A+B de sectores distintos y los persiste. Caso Técnico: error de permisos antes de crear/leer Ordenes, Historial_Estados o Reporte_Horas_Extras.
- CI 46776748811 SUCCESS: 172/172 PASS; casos 83 y 84 PASS. Pages 46776747688 SUCCESS.
- Code Review aprobado. Users solo sintético en harness; sin cambios productivos/mocks ni acceso a GPSpedia real.
**Estado: CARACTERIZADA Y VALIDADA EN HARNESS; POLÍTICA DE ROLES NO MODIFICADA.**
