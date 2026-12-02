# Registro de pruebas Beta — GPS Operations Suite (GOS)

Este documento concentra exclusivamente las pruebas que requieren desplegar servicios de Google Apps Script o validar su integración desplegada. Las pruebas locales, unitarias, estáticas y con mocks se registran en los documentos de auditoría/tareas correspondientes.

## Reglas
- Registrar aquí cada prueba de despliegue antes de ejecutarla.
- No usar datos operativos reales: emplear proyecto, Spreadsheet y Drive de prueba aislados, salvo autorización expresa y plan de reversión aprobado.
- Identificar servicio y deployment por nombre/versión sin copiar URLs, IDs de hojas ni IDs de carpetas de Google Drive.
- Una tarea con pruebas locales aprobadas, comparación con respaldo aprobada y Code Review aprobado puede marcarse como **IMPLEMENTADA (validación local)**. Si necesita despliegue, conservar además el estado **BETA PENDIENTE** hasta completar su caso aquí.
- Registrar evidencia reproducible, resultado real, incidencias y decisión de aprobación/rechazo.
- Un fallo de GitHub Actions, GitHub CLI, CLI o Node.js no autoriza omitir controles: buscar alternativas seguras y documentar cualquier bloqueo residual.

## Plantilla de caso Beta
| Campo | Registro |
|---|---|
| ID | BETA-GOS-XXX |
| Fecha | AAAA-MM-DD |
| Tarea / hallazgo | Referencia a tarea y auditoría |
| Servicio Apps Script | Nombre del servicio |
| Versión / commit | SHA o versión desplegada |
| Entorno | Proyecto y datos aislados de prueba |
| Objetivo | Qué contrato o flujo se valida |
| Precondiciones | Configuración, permisos y estado inicial |
| Datos de prueba | Datos sintéticos; nunca secretos ni IDs externos |
| Procedimiento | Pasos reproducibles |
| Resultado esperado | Comportamiento y controles esperados |
| Resultado real | Completar después de ejecutar |
| Evidencia | Logs saneados, capturas o resultado automatizado |
| Estado | PENDIENTE / APROBADA / RECHAZADA / BLOQUEADA |
| Observaciones y reversión | Incidencias, limpieza y recuperación |

## Casos pendientes de planificación — Gate 0 / F-33

Estos casos se registran como pendientes de diseño detallado y ejecución. No representan despliegues realizados ni pruebas aprobadas.

| ID | Alcance | Servicio(s) Apps Script | Objetivo principal | Estado |
|---|---|---|---|---|
| BETA-GOS-001 | Login básico y credenciales GOS | GOS-Auth y GOS-Admin | Validar hash sencillo, separación de Credenciales/perfil y ausencia de credenciales en respuestas; sin sesión, actor firmado, token de identidad ni RBAC backend | PENDIENTE — Gate 0 |
| BETA-GOS-002 | Persistencia y esquema F-33 | Servicio propietario de persistencia | Validar esquema, encabezados, IDs, relaciones, inicialización idempotente y ausencia de hojas duplicadas | PENDIENTE — Gate 0 |
| BETA-GOS-003 | OI/OT y recepción | GOS-Orders / GOS-Reception | Validar creación, recepción, duplicados, idempotencia, fallos parciales y compensación | PENDIENTE — Gate 0 |
| BETA-GOS-004 | Agenda y bloqueos | GOS-Scheduler / GOS-Dispatch | Validar concurrencia, propiedad de reservas, sector y rotación | PENDIENTE — Gate 0 |
| BETA-GOS-005 | Archivos, Drive y respaldos | GOS-Files | Validar destino aislado, permisos, backup íntegro, restauración y recuperación | PENDIENTE — Gate 0 |
| BETA-GOS-006 | Portal QR F-44 | GOS-Orders / GOS-Reception / GOS-Files según proyección | Validar token no predecible limitado a una orden, protección contra enumeración/manipulación y privacidad por campos autorizados; no es sesión ni token de usuario | PENDIENTE — Gate 0 |
| BETA-GOS-007 | Reportes y métricas | GOS-Reports | Validar filtros sectoriales, agregaciones, consistencia e idempotencia | PENDIENTE — Gate 0 |
| BETA-GOS-008 | Integración CATALOG read-only | Adaptador GOS-ReadOnly | Validar contrato real, minimización de campos, errores y ausencia de escrituras en GPSpedia | PENDIENTE — Gate 0 |
| BETA-GOS-009 | Integración entre los ocho servicios | Ocho servicios GOS | Validar contratos, ownership único, idempotencia, coordinación de escrituras y fallos parciales; sin sesión, claims, middleware ni RBAC backend | PENDIENTE — Gate 0 |

## Historial de ejecución

No se han ejecutado pruebas Beta ni despliegues registrados en esta fecha. Gate 0 permanece bloqueado; los casos anteriores son planificación, no evidencia de aprobación.


---

## Addendum normativo de alineación — DATA-167 (2026-12-02)

La política vigente de `Instrucciones.md` prevalece sobre la plantilla histórica. No se deben ejecutar casos Beta que contradigan la seguridad simple o la topología de ocho servicios.

### Corrección de alcance de BETA-GOS-001
La descripción anterior que exigía “sesión, actor de servidor, roles y rechazo de identidad manipulada” queda **SUPERSEDIDA**. El caso validará:
- Login básico en GOS-Auth y hash sencillo de credenciales.
- Separación de Credenciales (Auth) y perfil/roles/sectores (Admin).
- Ausencia de contraseñas/hash en respuestas, logs y perfil.
- No se requieren sesiones, actor firmado, tokens de identidad, claims, middleware ni autorización backend por rol/sector.

### Aclaración de BETA-GOS-006 — portal QR F-44
- El token es una capacidad aleatoria por orden, no sesión ni token de usuario.
- Debe ser no predecible, limitar acceso a una sola orden y evitar enumeración/manipulación.
- Verificar privacidad por campos autorizados.
- H-166-01 (fallback `tok_<orderId>`) es un incumplimiento pendiente; no marcar aprobado mientras exista.
- La generación debe ser server-side y no aceptar un valor predecible suministrado por el cliente.

### Aclaración de BETA-GOS-009
Validar contratos, propiedad única, idempotencia, fallos parciales y coordinación de los ocho deployments. No introducir verificación de sesión, claims, middleware ni autorización backend.

No hay pruebas Beta ejecutadas ni deployments aprobados. Todos los casos permanecen PENDIENTES — Gate 0/F-33.
