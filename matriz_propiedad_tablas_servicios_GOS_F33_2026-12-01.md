# Matriz de propiedad única de datos por servicio — GOS F-33

**Fecha:** 2026-12-01  
**Base:** arquitectura_servicios_GOS.md, inventario de 28 tablas, matriz de 50 acciones.  
**Estado:** propuesta técnica consolidada para revisión; no implementada ni certificada.

## 1. Regla de propiedad

Cada tabla/entidad tendrá un solo servicio escritor. Los demás servicios solo leen por contratos o solicitan comandos al propietario. Ningún deployment independiente modifica directamente una entidad que pertenece a otro deployment. Un mismo Spreadsheet no convierte los locks de proyectos distintos en un lock compartido.

## 2. Propietario de las 28 tablas actuales

| Tabla actual | Servicio propietario/escritor | Lectores autorizados / consumidores | Regla de escritura |
|---|---|---|---|
| Roles | GOS-Admin | GOS-Auth, dominios GOS | Admin administra catálogo |
| Estados | GOS-Admin | GOS-Orders, GOS-Reception, GOS-Reports | Catálogo FSM; Orders ejecuta transiciones, no edita catálogo |
| Prioridades | GOS-Admin | GOS-Orders, GOS-Scheduler, GOS-Dispatch | Admin administra valores |
| TiposTrabajo | GOS-Admin | GOS-Orders, GOS-Scheduler, GOS-Dispatch, GOS-Reports | Admin administra catálogo |
| Servicios | GOS-Admin | GOS-Orders, GOS-Reception, GOS-Reports | Admin administra catálogo |
| Turnos | GOS-Scheduler | GOS-Dispatch, GOS-Orders, GOS-Admin | Scheduler es único escritor |
| Permisos | GOS-Admin | Frontend GOS | Admin administra el catálogo; UI consume permisos para organizar visibilidad; no se emiten claims |
| Auditoria | GOS-Admin | Auditoría transversal | Otros servicios envían eventos al propietario; no escriben la hoja |
| Logs | GOS-Admin para registro central persistente | Operaciones de soporte | Otros servicios envían lotes/eventos; logs técnicos locales pueden permanecer en consola de cada deployment |
| Sectores | GOS-Admin | Auth, Orders, Scheduler, Dispatch, Reports | Admin administra catálogo |
| Usuarios_Sectores | GOS-Admin | Frontend y operaciones de datos GOS | Admin administra asignaciones; no se leen relaciones para emitir claims |
| RecepcionVehiculos | GOS-Reception | Orders, Files, Reports | Reception escribe la recepción y evidencias/metadatos; no actualiza directamente OI/OT |
| UbicacionesGuardadas | GOS-Dispatch | Scheduler, Orders, Reception | Dispatch administra ubicaciones |
| Indisponibilidad | GOS-Scheduler | Dispatch, Admin, Reports | Scheduler valida y escribe ausencias |
| Ordenes_Trabajo | GOS-Orders | Reception, Dispatch, Reports, Portal | Orders es único escritor de OT y sus estados; Reception solicita comandos de etapa |
| Firmas_Tecnicos | GOS-Reception | Orders (solo proyección/validación), Files | Reception administra firma del técnico y evidencia de firma |
| Historial_Viajes_Especiales | GOS-Dispatch | Reports, Admin | Dispatch registra asignaciones de viaje |
| Configuracion | GOS-Admin (solo configuración global compartida) | Todos los servicios | Configuración operativa se actualiza por comandos de Admin; no usarla como contador compartido |
| Ordenes | GOS-Orders | Scheduler, Dispatch, Reception, Reports, Portal | Orders es único escritor de OI, estados y reservas heredadas durante migración |
| Historial_Estados | GOS-Orders | Reports, Reception, Admin | Orders escribe eventos de estado con ID e idempotencia |
| Tecnicos | GOS-Admin | GOS-Dispatch, Scheduler, Orders, Reports | Admin es único escritor del perfil de identidad (TecnicoID, UsuarioID, Nombre, SectorBaseID, Estado); Dispatch consume IDs estables y no escribe esta entidad |
| Estadisticas | GOS-Reports | Admin, Dashboard | Reports escribe agregados |
| Ordenes_Archivo | GOS-Orders | Reports, Admin | Orders archiva y verifica; no borrar origen hasta comprobar copia |
| Notificaciones | GOS-Admin como propietario del registro/entrega | Todos los dominios | Otros servicios solicitan creación/deduplicación a Admin |
| Clientes | GOS-Orders | Reception, Portal, Reports | Orders mantiene el directorio utilizado por OI; definir ID estable |
| Reporte_Horas_Extras | GOS-Reports | Admin, Jefes autorizados | Reports genera y versiona cierres |
| Usuarios (local GOS) | GOS-Admin como perfil de usuario | GOS-Auth, todos los dominios | Sustituye la dependencia externa; esquema debe definirse |
| Log_Rendimiento | GOS-Reports | Admin, Dashboard | Reports registra un evento con ID propio e idempotency key |

## 3. Entidades nuevas necesarias

Las siguientes entidades no aparecen en el inventario de 28 y deberán incorporarse al SchemaRegistry como parte de la migración, con aprobación de campos y retención:

| Entidad nueva | Propietario | Propósito mínimo |
|---|---|---|
| Credenciales | GOS-Auth | UsuarioID, hash sencillo de contraseña y metadatos mínimos de actualización; sin sesión/token/claims |
| Archivos | GOS-Files | ID, entidad/registro propietario, tipo, referencia Drive, MIME, tamaño, hash, fecha, actor y estado |
| Reservas | GOS-Scheduler | ID, fecha/turno/sector, usuario solicitante, estado, expiración e idempotency key; evita usar Ordenes como lock temporal |
| Eventos de recepción/checklist | GOS-Reception, si se requiere separar el contenido de OT | ID, OT_ID, versión checklist, estado, actor, fecha y evidencia; OT sigue siendo propiedad de Orders |
| Tecnicos_Ubicacion | GOS-Dispatch (propuesto; aprobación pendiente) | Ubicación contextual/telemetría por TecnicoID (Lat, Lng, UltimaAct); no replica nombre, rol, sector base ni credenciales |

Las secuencias de IDs deben generarse dentro del servicio propietario, usando un mecanismo local a su deployment (por ejemplo PropertiesService + ScriptLock del mismo proyecto) y comprobación de colisión. No usar una tabla global de contadores escrita por ocho deployments.

## 4. Límites entre servicios y comandos

| Caso | Servicio que ejecuta el comando | Servicio propietario que persiste |
|---|---|---|
| Crear OI/OT o cambiar estado | UI → GOS-Orders | GOS-Orders |
| Asignar técnico | GOS-Dispatch calcula; solicita asignación | GOS-Orders persiste la asignación en OI/OT; GOS-Dispatch persiste historial propio de viajes |
| Consultar disponibilidad/crear reserva | UI → GOS-Scheduler | GOS-Scheduler; al confirmar, solicita a Orders crear OI |
| Recepción, fotos, checklist y firmas | UI → GOS-Reception | GOS-Reception guarda recepción; GOS-Files guarda binarios; Orders actualiza OT/estado por comando |
| Guardar foto/PDF/firma binaria | Dominio solicitante → GOS-Files | GOS-Files en Drive GOS y tabla Archivos |
| Consultar capacidades técnicas | GPSpedia-ReadOnly | Solo lectura CATALOG; GOS guarda snapshot operativo en su entidad propietaria si aplica |
| Generar reporte/métricas | UI → GOS-Reports | GOS-Reports; solo lectura de fuentes de otros dominios |
| Crear notificación/auditoría central | Dominio solicitante → GOS-Admin | GOS-Admin |
| Login | UI → GOS-Auth; perfil/roles consumidos por frontend | GOS-Auth verifica contraseña y devuelve resultado/perfil; no escribe sesión ni claims |

## 5. Reglas de coordinación

1. No permitir que GOS-Reception escriba directamente en Ordenes_Trabajo ni que GOS-Dispatch actualice Ordenes directamente; deben solicitar comandos al propietario.
2. GOS-Scheduler debe dejar de representar reservas temporales como filas artificiales dentro de Ordenes; migrar a Reservas.
3. GOS-Reports no escribe en tablas de Orders/Dispatch/Reception; conserva solo sus métricas y reportes.
4. GOS-Files es propietario de binarios y metadatos de archivos; ningún otro dominio almacena Base64 en Sheets como persistencia normal.
5. GOS-Auth es propietario de credenciales; GOS-Admin es propietario del perfil, rol, permiso, técnico y sector. No se migran ni consultan cuentas de Users externo; las cuentas GOS se crean nativamente.
6. GOS-Admin es propietario de auditoría/logs/notificaciones centrales; las llamadas se pueden agrupar para evitar round-trips por evento. No se permite que ocho deployments escriban directamente la misma tabla central.
7. Configuracion queda limitada a parámetros globales administrados por Admin. Las secuencias y parámetros altamente específicos deben vivir bajo el servicio propietario, no en un contador compartido.
8. Las lecturas entre dominios usan proyecciones mínimas; no se expone toda la fila de una tabla por conveniencia.
9. Fallos entre servicios usan idempotency key, estado de operación, reintento y compensación/reconciliación. No afirmar transacción distribuida ACID.
10. Cada servicio tiene deployment independiente; los locks son locales. La propiedad única evita escrituras concurrentes no coordinadas.

## 6. Riesgos y decisiones de diseño cerradas para la siguiente fase

- La tabla Ordenes_Trabajo pertenece a GOS-Orders aunque Reception captura los datos; Reception no debe escribirla directamente.
- La entidad Usuarios se separa de Credenciales; Admin no almacena hash/salt y Auth no administra roles/sectores.
- Configuracion y contadores no se comparten como recurso mutable entre deployments.
- Reservas temporales salen de Ordenes hacia una entidad propia de Scheduler.
- Auditoria/Logs/Notificaciones centrales tienen un solo escritor (GOS-Admin).
- Binarios y metadatos de archivos pertenecen a GOS-Files.
- Clientes queda dentro de GOS-Orders por su vínculo directo con OI; si se crea dominio de clientes en el futuro, requiere migración formal.

## 7. Pendientes de aprobación técnica antes de SchemaRegistry

1. Validar que la propiedad propuesta coincide con las responsabilidades aprobadas en arquitectura_servicios_GOS.md.
2. Definir contratos de comandos entre dominios y las proyecciones de lectura.
3. Definir columnas y claves de Credenciales, Archivos, Reservas y Eventos de recepción/checklist.
4. Definir la creación nativa de Usuarios GOS y retiro de dependencias legacy; queda prohibido exportar/importar/migrar Users externo. Reconciliar firmas y reservas sin pérdida.
5. Definir manejo de fallos si GOS-Admin (auditoría/notificaciones) no está disponible; no bloquear una escritura operativa crítica por logging no esencial, pero registrar el evento pendiente de forma segura.
6. Probar la topología de ocho deployments y permisos de lectura/escritura con mocks antes de crear deployments reales.

## 8. Dictamen

Esta matriz establece una propuesta de propietario único para las 28 tablas actuales y cinco entidades nuevas candidatas (Tecnicos_Ubicacion queda sujeta a aprobación). No significa que los ocho servicios existan ni que los contratos estén aprobados/implementados. Gate 0/F-33 sigue bloqueado hasta completar esquema, ownership, pruebas mock, Code Review y comparación con respaldos.


---

## Addendum de propiedad de Usuarios y Credenciales según política vigente (2026-12-01)

- GOS-Admin mantiene propiedad de Usuarios, Roles, Permisos, Sectores y Usuarios_Sectores.
- GOS-Auth mantiene propiedad de Credenciales y se limita a login/verificación/cambio de contraseña con hash sencillo.
- No se crea entidad de Sesiones ni se emiten claims/contextos firmados; las secciones de propiedad de sesión/contexto quedan supersedidas.
- No se asigna a servicios consumidores verificación de sesión ni autorización de rol/sector. La UI administra permisos funcionales.
- FKs, IDs estables, unicidad de username y consistencia de sector continúan como reglas de integridad de datos.
- La dependencia de Users externo debe retirarse del código GOS sin consultar ni migrar la hoja externa. Las cuentas se crean nativamente en GOS-Admin/GOS-Auth; GPSpedia permanece intacta y CATALOG read-only.


## Addendum normativo DATA-135 — propiedad de identidad y credenciales (2026-12-02)
Roles, Permisos, Sectores y Usuarios_Sectores son datos de GOS-Admin consumidos por el frontend. Credenciales pertenece a GOS-Auth y guarda únicamente hash sencillo y metadatos mínimos; no hay entidad Sesiones, tokens, claims, salt obligatorio ni KDF costosa. Los servidores no leen roles/sectores para autorizar cada petición. H-101 (DATA-97) sigue bloqueando el retiro de la dependencia legacy Users; no autoriza ni contempla migración de cuentas externas. H-102-SEC identifica legado de roles en servidor; H-102/GOS-RV-080 es consulta vehicular.


## Addendum DATA-169-R2 — propiedad de Tecnicos (2026-12-07)
La directiva D26 de Instrucciones.md asigna Usuarios, Tecnicos, Roles, Permisos UI, Sectores y asignaciones temporales a GOS-Admin. La fila histórica que asignaba Tecnicos a GOS-Dispatch queda supersedida. GOS-Dispatch consume TecnicoID/SectorID y no escribe el perfil de identidad. La hoja legacy mezcla ID/Nombre con Lat/Lng/UltimaAct; se propone separar estos últimos campos en Tecnicos_Ubicacion bajo GOS-Dispatch, pendiente de aprobación de esa nueva entidad antes de DATA-170. No se aprueba doble escritura ni se crea tabla/endpoints en esta etapa.


## Addendum de identidad y migración prohibida (2026-12-07)
D26 asigna Tecnicos a GOS-Admin y D25 referencia TecnicoID. GOS-Dispatch consume TecnicoID/SectorID. La hoja Tecnicos legacy mezcla identidad y ubicación; Tecnicos_Ubicacion queda como propuesta pendiente de aprobación. Users externo no se inspecciona, exporta, importa, sincroniza ni migra; el inventario histórico solo documenta evidencia de código heredado y su retiro se prueba con fixtures sintéticos.
