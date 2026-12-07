# Plan de implementación controlada DATA-169-R2 — Admin/Auth
Fecha: 2026-12-07 · Rama: v1_work
Estado: diseño preparado; implementación por fases.
Precondición: auditoría focalizada DATA-169-R2.

## Objetivo y límites
Completar contratos de identidad GOS manteniendo Admin como owner de perfiles/catálogos y Auth como owner de credenciales. Conservar D25/D26/D27 y optimizar latencia. Primera ejecución solo en tests Node sintéticos. Prohibido tocar main.js, gos-core.js, endpoints, URLs, deployments, Sheets/Drive, GPSpedia o SchemaRegistry físico. Cada edición debe tener blob SHA de respaldo, comparación manual y checkpoint en el commit.

## Fase 1 — Catálogo RoleID en GOS-Admin
1. Modelar catálogo Roles en fixture Admin con RoleID opaco, etiqueta y estado.
2. Validar existencia/estado ACTIVE al preparar y activar; nunca codificar nombres/IDs en consumidores.
3. Si el rol se desactiva entre ambos pasos, dejar cuenta/técnico PROVISIONING; reintentar con la misma clave después de reactivar sin duplicados.
Aceptación: ID desconocido/inactivo rechazado; ID activo aceptado; desactivación intermedia bloquea activación; recuperación idempotente demostrada.

## Fase 2 — Integridad Admin/Auth y contratos
1. Añadir auditor transversal de fixture: ACTIVE requiere credencial confirmada; PROVISIONING puede no tenerla; credencial debe referir a cuenta existente; una sola credencial por UsuarioID.
2. Mantener integridad bidireccional D26 y RoleID escalar D27.
3. Fijar allowlists: Admin no recibe password/hash; Auth recibe solo requestId, usuarioId, password; Auth no recibe RoleID/permisos. DTO frontend excluye secretos.
Aceptación: positivos y negativos para huérfanos, duplicados, ACTIVE sin credencial, PROVISIONING sin credencial y fuga de campos.

## Fase 3 — Constraints lógicas
Propuesta: PK estables/opacas UsuarioID, TecnicoID, RoleID, PermissionID, SectorID, CredencialID y AsignacionTemporalID. FK Usuarios.RoleID→Roles.RoleID; Tecnicos.UsuarioID→Usuarios.UsuarioID; Tecnicos.SectorBaseID→Sectores.SectorID; Credenciales.UsuarioID→Usuarios.UsuarioID; Permisos.RoleID→Roles.RoleID; asignaciones temporales por TecnicoID y SectorDestinoID. UK Tecnicos.UsuarioID y Credenciales.UsuarioID; Permisos UNIQUE(RoleID,Módulo,Acción); anti-solape por TecnicoID. Nombre_Usuario requiere normalización canónica y preflight de colisiones antes de UK. No Usuario_Roles. Desactivar registros referenciados, no borrado físico. Sheets no garantiza FK/UK cross-sheet ni transacción distribuida; validar en el owner con locks locales, idempotencia y reconciliación. Tipos/nullability físicos quedan sujetos a evidencia F-33.

## Fase 4 — Verificación
Ejecutar npm test por GitHub Actions; revisar suite completa; corregir fallos sin quitar aserciones; comparar con blobs de respaldo; Code Review completo; repetir ciclo si hay observaciones. Confirmar main intacta.

## Salida
DATA-169-R2 solo cierra tras resolver H-R2-01..05, reconciliar modelo/matriz/SchemaRegistry, CI verde y Code Review. Después DATA-170; Gate 0/F-33/Beta conservan sus propios bloqueos.


## Fase 3 — constraints lógicas y normalización (diseño actualizado 2026-12-07)
- Propuesta consolidada en la sección 15 de modelo_logico_catalogos_GOS_DATA169_R2_2026-12-07.md: PK opacas, FK/UK, estados, desactivación lógica y límites de Sheets.
- Normalización de Nombre_Usuario: NFC + trim + toLowerCase; clave canónica única en Admin. Ejecutar preflight de colisiones antes de imponer UK; no NFKC sin evidencia.
- Implementación inmediata permitida solo en harness: probar colisión case/espacios/Unicode canónicamente equivalente. La representación física de clave y tipos se determina en DATA-170/F-33.
- Auth conserva CredentialID PK y UsuarioID UNIQUE; Admin mantiene RoleID escalar y D26.
