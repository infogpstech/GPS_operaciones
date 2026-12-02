# GOS-DATA-96 — Paquete de decisiones de contrato para locks, agenda y horas extras (2026-12-02)

## Objetivo
Convertir los hallazgos DATA-84..94 en decisiones explícitas de contrato para que las correcciones futuras no se hagan por inferencia.

## Decisiones
- D96-01 Fuente canónica usuario-sector: resolver una sola fuente; propuesta Usuarios_Sectores y resolver compartido.
- D96-02 Owner/esquema de locks: definir si los bloqueos pertenecen a Ordenes o a una entidad registrada; no crear tablas sin revisar SchemaRegistry.
- D96-03 Scope: confirmar si la colisión es global o por sector.
- D96-04 Unlock: liberar por lockId/ownership, no solo por fecha/hora, si se aprueba.
- D96-05 TTL: confirmar 5 minutos y política de LOCK_TS inválido/ausente; no crear triggers sin inventario live.
- D96-06 Esquema ausente: fail-closed o bootstrap explícito; no success sin persistencia estructurada.
- D96-07 getOrders: separar QUERY pura de comandos de expiración/retraso.
- D96-08 Reporte mensual: definir upsert por mes+técnico o reconstrucción reconciliable.
- D96-09 Error de persistencia: definir error/partial; no ocultar appendRow fallido.
- D96-10 Fuente de verdad horas extras: definir Reporte_Horas_Extras como caché o snapshot oficial.
- D96-11 Visibilidad: conservar como evidencia actual Jefe por sector, Admin/Dev global, Técnico denegado; no ampliar política.
- D96-12 Idempotencia/auditoría: operationId para reintentos lock/unlock/reportes.

## Estado
Las doce decisiones están pendientes de aprobación. El addendum está integrado en paquete_decisiones_contrato_GOS_DATA82_2026-12-01.md. No se cambia código productivo, mocks ni SchemaRegistry. Gate 0/F-33 y Beta permanecen bloqueados.

**Siguiente:** registrar el cierre documental y presentar las decisiones para aprobación antes de cualquier implementación.