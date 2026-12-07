# Plan de implementación controlada DATA-169-R2 — Admin/Auth
Fecha: 2026-12-07 · Rama: v1_work
Estado: IMPLEMENTACIÓN CONTROLADA COMPLETADA EN HARNESS; DISEÑO LÓGICO PENDIENTE DE APROBACIÓN DEL USUARIO.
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


## Revisión cruzada adicional — propiedad Tecnicos y FK D25 (2026-12-07)
1. Alinear matriz F-33 y SchemaRegistry con Instrucciones.md D26: Tecnicos pertenece a GOS-Admin.
2. Mantener GOS-Dispatch como consumidor de TecnicoID/SectorID; la ubicación legacy se documenta como columna mezclada, no como autorización de doble escritura.
3. Proponer Tecnicos_Ubicacion como entidad candidata de alta frecuencia bajo GOS-Dispatch, sujeta a aprobación de ownership antes de DATA-170. No crear tabla ni endpoint en R2.
4. Corregir todas las referencias históricas de Asignaciones_Temporales_Sector que usen UsuarioID: sujeto/FK/anti-solape por TecnicoID.
5. Revalidar modelo, matriz, SchemaRegistry, arquitectura y panel Admin; marcar cualquier decisión de propiedad adicional como pendiente de aprobación según Instrucciones.md.


## Resultado de ejecución por fases (2026-12-07)
- Fase 0: límites respetados; backups Git blob y checkpoint en cada commit; ningún runtime/endpoint/dato real tocado.
- Fase 1: COMPLETADA. Roles configurables por RoleID; rechazo desconocido/inactivo; validación en prepare/activate; recuperación tras desactivación intermedia.
- Fase 2: COMPLETADA. Auditor Admin/Auth; ACTIVE requiere credencial activa; PROVISIONING recuperable; credenciales huérfanas/duplicadas rechazadas; CredentialID PK, UsuarioID UNIQUE; allowlists y DTO sin secretos; D26/D27.
- Fase 3: COMPLETADA A NIVEL DE DISEÑO/HARNESS. PK/FK/UK lógicas, estados, desactivación, NFC+trim+toLowerCase y colisión canónica probada. No hay constraints físicas ni preflight sobre datos reales.
- Fase 4: COMPLETADA. CI run 47937175409 sobre a8a3a7bd1c7e55f1898259b8ff2c4ab844b9dfd0 SUCCESS, 324/324 PASS, 0 FAIL, 0 skipped. Code Review y comparación con backup completados.
- Revisión cruzada: Tecnicos perfil bajo GOS-Admin conforme D26; D25 por TecnicoID; matriz/SchemaRegistry/arquitectura/modelo alineados; Users externo prohibido y sin migración.

## Estado de salida y decisiones pendientes
R2 queda PREPARADA PARA APROBACIÓN, no se marca como cerrada sin aprobación del usuario del paquete de claves/restricciones lógicas. Tecnicos_Ubicacion (GOS-Dispatch) queda como entidad/owner propuesto para telemetría, pendiente de aprobación separada antes de DATA-170. No crear tabla, endpoint ni mover columnas sin aprobación. DATA-170, DATA-171, Gate 0, F-33, despliegue y Beta siguen bloqueados hasta sus propios criterios.
