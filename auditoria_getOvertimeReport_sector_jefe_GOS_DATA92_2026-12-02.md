# Auditoría GOS-DATA-92 — filtrado sectorial de getOvertimeReport (2026-12-02)

## 1. Objetivo
Caracterizar si getOvertimeReport limita los resultados de un usuario con rol Jefe a su propio sector y mantiene la vista global para Administrador/Desarrollador.

## 2. Evidencia estática
- handleGetOvertimeReport obtiene requestorRole mediante getUserRole desde Users externo.
- Jefe/Jefe de división/Gerente activan isJefe; Desarrollador/Administrador activan isDev.
- handleGetUserSector resuelve requestorSector desde Usuarios_Sectores (relación Activo) y luego Tecnicos/fallback.
- Para cada orden, si isJefe y orderInfo.sector !== requestorSector, la orden se omite. orderInfo.sector procede de Ordenes; vacío usa San Pedro Sula.
- Para isDev no se aplica filtro de sector.

## 3. Diseño de prueba
Crear Users externo sintético con usuario-jefe y rol Jefe; crear Usuarios_Sectores con relación activa usuario-jefe→Sector A. Crear Ordenes y eventos de Historial_Estados para Técnico A/Sector A y Técnico B/Sector B, ambos con horas extra en diciembre 2026. Invocar getOvertimeReport como usuario-jefe y comprobar que solo Técnico A aparece en respuesta y reporte persistido. Verificar lock liberado.

## 4. Restricciones
- Users externo únicamente sintético dentro del harness; no leer/modificar GPSpedia real.
- No modificar handler, política de roles, mocks compartidos ni SchemaRegistry.
- Sin Google Sheets/Drive reales, despliegue ni Beta.
- Gate 0/F-33 permanece bloqueado; la prueba no aprueba cambios de RBAC ni nuevas reglas.

## 5. Criterios de aceptación
- requestorRole resuelto como Jefe y requestorSector como Sector A.
- Respuesta y reporte persistido incluyen solo Técnico A; Técnico B/Sector B excluido.
- ScriptLock liberado, CI PASS y Code Review aprobado.
- Diff limitado a test y registros.

**Estado: AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.**

## Prueba runtime añadida (2026-12-02)
- Test: tests/gos/data92-overtime-report-sector-filter-runtime.test.js.
- Prepara Users externo sintético con rol jefe, relación activa a Sector A en Usuarios_Sectores y órdenes/eventos de horas extra para Técnicos A/B en sectores A/B.
- Ejecuta getOvertimeReport y verifica que respuesta y Reporte_Horas_Extras incluyen solo Técnico A; Técnico B queda excluido. ScriptLock liberado.
- Sin cambios productivos/mocks compartidos. CI pendiente.


## Resultado runtime y cierre — DATA-92 (2026-12-02)
- Test: tests/gos/data92-overtime-report-sector-filter-runtime.test.js.
- Con Users externo sintético rol jefe y relación activa a Sector A, getOvertimeReport devuelve y persiste solo Técnico A/Sector A; Técnico B/Sector B queda excluido.
- CI 46776412769 SUCCESS: 170/170 PASS; DATA-92 test 82 PASS. Pages 46776409846 SUCCESS.
- Code Review aprobado. Sin cambios productivos/mocks ni acceso a GPSpedia real.
**Estado: CARACTERIZADA Y VALIDADA EN HARNESS; POLÍTICA DE ROLES NO MODIFICADA.**
