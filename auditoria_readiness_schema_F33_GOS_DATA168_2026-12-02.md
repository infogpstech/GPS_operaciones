# GOS-DATA-168 — auditoría de readiness del SchemaRegistry F-33

**Fecha:** 2026-12-02 · **Rama:** `v1_work` · **Estado:** auditoría estática completada; SchemaRegistry sigue como BORRADOR NO APROBADO.

## 1. Alcance
Evaluar si el inventario preliminar permite convertir F-33 en contrato de persistencia, sin validar hojas reales ni aprobar claves. Se revisaron SchemaRegistry, matriz de propiedad, arquitectura, Instrucciones y hallazgos DATA-160..167. No se accedió a Sheets/Drive ni se exportaron datos.

## 2. Inventario reconciliado
- 28 recursos actuales del catálogo: 27 tablas locales GOS + Users externo GPSpedia.
- Users externo permanece fuera del ownership GOS y bloqueado por H-101.
- La hoja local `Usuarios` usada por `handleLockSlot` es auxiliar no registrada; no forma parte de las 28 hasta decidir si se elimina o formaliza.
- Cuatro entidades candidatas no aprobadas: Credenciales (Auth), Archivos (Files), Reservas (Scheduler), EventosRecepcion (Reception).
- `initializeSystem` declara 17 tablas; `findOrCreateSheet` tiene 24 nombres locales literales; BackupManager lee 10 tablas. La lista de 28 no equivale a un esquema validado en producción.

## 3. Bloqueos transversales del SchemaRegistry

| Dimensión | Estado observado | Cierre requerido |
|---|---|---|
| Headers | Observados en código, no contrastados con snapshot live autorizado | Verificar en entorno aislado; no asumir posiciones |
| Tipos/formato | No definidos campo por campo | Tipo, formato, longitud y normalización |
| Nullability/defaults | Pendientes | Reglas de requerido/opcional, defaults y compatibilidad |
| PK/UK | Muchos candidatos; unicidad no probada | Clave estable por entidad y constraints |
| FK/cardinalidad | Varias relaciones textuales por nombre | IDs estables, FK y cardinalidad aprobada |
| Idempotencia | Falta en eventos/notifications/reporting | eventId/idempotency key por operación |
| Sensibilidad | Marcada de forma general | Clasificación de campos, proyecciones y retención |
| Migración | Users externo y credenciales sin procedencia | Export read-only autorizado, reconciliación y rollback |
| Ownership | Propuesta técnica, no implementada | Aprobación de matriz F-33 y comandos cross-owner |
| Bootstrap | Inicializador central multi-owner | Bootstrap por servicio, idempotente y sin seeds demo |

## 4. Gaps prioritarios por entidad

### 4.1 OI / OT / recepción
- `Ordenes.ID` es PK candidata, pero Cliente, Técnico, Sector, Servicio, Estado y Prioridad siguen representados en varios campos como texto. Definir IDs de referencia y proyecciones.
- `Ordenes_Trabajo.ID` y `OI_ID` son candidatos; no está aprobada la cardinalidad OI↔OT (1:1 o 1:N), ni la regla de creación/actualización.
- `RecepcionVehiculos.ID` y `OrdenID` son candidatos; no existe OT_ID observado. Definir si la recepción se vincula a OI, OT o ambas.
- `Historial_Estados` carece de PK/event ID. Requiere ID estable, evento, relación con OI, idempotencia y orden temporal.
- `Ordenes_Archivo` copia el ID de Ordenes y usa append/delete separados; definir snapshot, versión, integridad, verificación y retención antes de borrar origen.
- Fotos, daños, checklist y firmas están en columnas JSON/texto; dividir metadatos de Reception y binarios de Files.

### 4.2 Identidad y catálogos
- `Usuarios_Sectores` no tiene PK y enlaza Usuario/Sector por texto. Definir UsuarioID/SectorID, unicidad compuesta y cardinalidad (un sector principal o múltiples sectores).
- `Roles` y `Permisos` usan Role/Nombre textual. Definir RoleID, PermissionID y unicidad de módulo+acción sin convertirlo en RBAC backend.
- `Tecnicos` e `Indisponibilidad` enlazan técnico/sector por nombre. Definir TecnicoID/SectorID y reglas de solape de intervalos.
- `Clientes` no tiene PK; RTN es solo candidato de unicidad, no asumir que siempre existe o es único. Definir ClienteID.
- `Usuarios` local está fuera del inventario y `Users` externo no puede convertirse en owner GOS. Reconciliar identidad sin datos reales.

### 4.3 Configuración, eventos y reportes
- `Configuracion` no tiene PK; Clave única es candidata, pero puede haber claves repetidas por categoría. Definir clave compuesta Categoría+Clave; retirar contadores/OTConfig de configuración global.
- `Notificaciones` carece de ID e idempotency key; definir eventId, deduplicación y estados.
- `Auditoria` y `Logs` carecen de event ID; definir correlación, redacción PII y retención sin registrar credenciales.
- `Log_Rendimiento.ID` usa actualmente OI_ID; un OI puede generar varios eventos. Requiere eventId propio y FK OI_ID.
- `Reporte_Horas_Extras` usa Mes+Técnico como clave candidata; definir cierre/versionado y evitar inserciones al consultar.
- `Estadisticas` usa clave compuesta candidata; definir upsert idempotente o ID de agregado.
- `Historial_Viajes_Especiales` requiere FK a OI y TecnicoID estable.

### 4.4 Archivos, reservas y entidades nuevas
- `Credenciales`: UsuarioID único, hash sencillo, timestamps/metadatos mínimos; sin sesión, token, claims, salt obligatorio ni KDF costosa. Hashes legacy sin procedencia verificable → ResetRequerido.
- `Archivos`: ID, owner/entity reference, tipo, MIME, tamaño, referencia Drive, estado y retención; definir si hash se usa solo para integridad.
- `Reservas`: ID, fecha/turno/sector, solicitante, estado, expiración e idempotency key; no usar filas artificiales en Ordenes.
- `EventosRecepcion`: opcional; definir si checklist/evidencias se mantienen en RecepcionVehiculos/Ordenes_Trabajo o se normalizan. No crear entidad duplicada sin necesidad aprobada.

## 5. Decisiones necesarias antes de aprobar F-33
1. Confirmar cardinalidad OI↔OT y relación Recepcion↔OI/OT.
2. Confirmar Usuario↔Sector (principal/múltiple), Roles↔Permisos y Tecnico↔Sector.
3. Definir PK/UK/FK para las tablas sin PK y para eventos.
4. Definir tipos, nullability, defaults, longitud, normalización, retención y sensibilidad por columna.
5. Cerrar propiedad/configuración/backup/archivos según DATA-165/167.
6. Aprobar bootstrap por servicio y retirar seeds demostrativos.
7. Definir proyecciones de lectura para portal/reportes sin compartir filas completas.
8. Definir procedimiento de snapshot autorizado de Users externo y rollback, sin almacenar datos reales en GitHub.

## 6. Secuencia de cierre
- DATA-169: taller de decisiones de cardinalidad/IDs/constraints, una vez aprobado el paquete DATA-167.
- DATA-170: SchemaRegistry v1 aprobado y pruebas sintéticas de headers/constraints.
- DATA-171: backup/restore y bootstrap por propietario en mocks aislados.
- Después: Gate 0/F-33 y pruebas Beta BETA-GOS-001..009 en proyectos aislados. No desplegar hasta aprobación y registro Beta.

## 7. Dictamen
El SchemaRegistry es un inventario estático útil, pero no está listo para implementarse: tipos/nullability, claves, cardinalidades, idempotencia, sensibilidad y ownership siguen abiertos. DATA-168 cierra la auditoría de readiness; no aprueba el esquema ni habilita migración, despliegue o Beta.
