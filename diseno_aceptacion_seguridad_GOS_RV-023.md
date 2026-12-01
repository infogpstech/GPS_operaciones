# Diseño de aceptación de seguridad GOS — GOS-RV-023

**Fecha:** 2026-12-01  
**Rama:** v1_work  
**Estado:** diseño preparatorio; no prueba implementación ni constituye aprobación de seguridad.

## Alcance
Preparar escenarios reproducibles para seguridad básica de sesión, actor, roles, sector y acciones sensibles, según las decisiones del proyecto. Se conserva el requisito de no revalidar identidad por cada servicio ni introducir tokens complejos/refresh/revocación distribuida. La sesión frontend es para UX, no autorización. Gate 0 sigue cerrado.

## Principios de test
- Datos, cuentas, sectores y órdenes sintéticos.
- No endpoints, Apps Script, Google Sheets/Drive, deployments ni GPSpedia.
- No aceptar la identidad, rol o sector del payload como fuente autoritativa.
- Validación una vez por entrada al deployment; acciones autorizadas según alcance.
- Defaults deny cuando la política de acción no esté definida.
- El contrato objetivo no se simula mediante un stub que simplemente devuelve el resultado esperado: los tests deberán invocar código real o una capa de producción importable.

## Matriz de escenarios
| ID | Caso | Resultado objetivo | Estado |
|---|---|---|---|
| SEC-01 | Sin contexto de sesión al ejecutar command | Rechazo; sin cambios persistidos | Diseñado |
| SEC-02 | Contexto alterado / firma inválida (PoC pendiente) | Rechazo antes de handler | BLOQUEADO algoritmo PoC |
| SEC-03 | Actor del payload contradice actor validado | Ignorar payload actor o rechazar; usar actor validado | Diseñado |
| SEC-04 | Rol del payload se eleva a developer/admin | Rechazo y ninguna mutación | Diseñado |
| SEC-05 | Sector payload manipulado para acceder a otro sector | Rechazo / resultado filtrado por alcance | Diseñado |
| SEC-06 | Usuario autenticado intenta acción sin permiso | Rechazo, sin efectos secundarios | Diseñado |
| SEC-07 | Permiso válido y sector asignado | Operación permitida solo dentro del alcance | Diseñado |
| SEC-08 | Orden de sector ajeno en consulta | No revelar datos ajenos | Diseñado |
| SEC-09 | Cambio de contraseña omite contraseña actual cuando aplica | Rechazo conforme política aprobada | Diseñado |
| SEC-10 | Intentos de login exceden límite | Bloqueo temporal, respuesta genérica | BLOQUEADO implementación Auth |
| SEC-11 | Cuenta desactivada o sector revocado | Rechazo de comandos posteriores | Diseñado; mecanismo de sesión por decidir |
| SEC-12 | Acción destructiva sin confirmación/validación backend | Rechazo; no confiar en UI | Diseñado |
| SEC-13 | Duplicado/reintento de comando | Sin duplicación de efectos cuando idempotencia requerida | F-33 dependiente |
| SEC-14 | Solicitud inválida / esquema no permitido | Rechazo, no escritura parcial | Diseñado |

## Prerrequisitos y orden
1. Contrato de sesión y actor: emitir/verificar contexto, algoritmo y compatibilidad Apps Script, expiración/alcance acordados; sin PoC aún.
2. Matriz de permisos por acción, rol y sector; documentar excepciones explícitas.
3. Capa de autorización importable/testable; fixtures sintéticos aislados.
4. Pruebas negativas de actor/rol/sector y positivas de acciones/alcance.
5. Pruebas de mutación/no-mutación, idempotencia y fallos parciales.
6. Code Review y comparación con respaldo; después, registrar escenarios de deployment en pruebas_beta.md y mantener Gate 0.

## Bloqueos actuales
Dispatcher aún carece de validación central de contexto; routeAction no adjunta sesión validada; el frontend conserva sesión en localStorage; AUTH/Users externo continúa activo; firma/KDF compatibles con Apps Script no cuentan con PoC. Los marcadores de caracterización existentes muestran riesgos y no sirven como pruebas de aceptación aprobadas.

## Criterio de salida
La matriz puede convertirse en tests ejecutables únicamente cuando el código de autorización real y el contrato de sesión estén definidos. En ningún caso el test de fixture/documentación por sí solo se considerará implementación o conformidad.
