# GOS-DATA-95 — Consolidación runtime DATA-84 a DATA-94 (2026-12-02)

## Objetivo
Integrar en la matriz F-33 las caracterizaciones de locks, efectos secundarios de getOrders y reporte de horas extras, sin modificar código productivo.

## Síntesis
- DATA-84..88: lockSlot/unlockSlot, esquema Ordenes, colisión por sector y expiración.
- DATA-89..90: getOrders muta estados y genera historial/notificaciones.
- DATA-91..94: getOvertimeReport tiene caché mensual incompleta, filtro sectorial Jefe, acceso global Admin/denegación Técnico y persistencia fallida absorbida.
- DATA-61..80 aportó 20 casos; DATA-84..94 aportó 12 casos; total 32 casos nuevos. Suite global 173/173 PASS, 0 FAIL, 0 skipped.

## Decisiones pendientes
Ownership/fuente canónica usuario-sector; alcance y ownership de lockSlot/unlockSlot; esquema de locks, TTL y recuperación de LOCK_TS; separación query/command y scheduling de mantenimiento; estrategia de actualización mensual, consistencia y contrato de error/reintento de getOvertimeReport.

## Restricciones
No modificar handlers, SchemaRegistry contractual ni mocks compartidos; no desplegar ni ejecutar Beta. Gate 0/F-33 permanece bloqueado hasta aprobación de contratos, owners, tipos/IDs/UK/FK, permisos/visibilidad y migración reversible.

**Estado: CONSOLIDACIÓN DOCUMENTAL COMPLETADA; DECISIONES DE CONTRATO PENDIENTES.**