# GOS-DATA-82 — Paquete de decisiones de contrato OT/recepción y Gate 0/F-33

**Fecha:** 2026-12-01  
**Estado:** PROPUESTA TÉCNICA PRELIMINAR — NINGUNA DECISIÓN APROBADA  
**Base:** DATA-61 a DATA-80; DATA-33, DATA-43, DATA-44, DATA-47; auditoría FSM/firma OI/OT; matriz F-33; Instrucciones.md vigente.

## 1. Propósito

Reunir las decisiones que bloquean cualquier corrección productiva de OT, OI, recepción, firmas, historial y consultas. Los tests recientes caracterizan comportamientos, pero no autorizan cambios de esquema ni contratos. Este paquete propone opciones y un punto de partida para revisión; no modifica handlers ni datos.

## 2. Decisiones que requieren aprobación

| ID | Tema | Evidencia | Opciones | Recomendación preliminar | Estado |
|---|---|---|---|---|---|
| D82-01 | Cardinalidad OI↔OT | DATA-44/75; múltiples OT por OI devuelven primera coincidencia | 1:0..1 / 1:N | No imponer UNIQUE en OI_ID hasta confirmar si hay retrabajos/OT históricas; si 1:N, consultas deben exigir OT_ID o devolver colección | Pendiente |
| D82-02 | Identidad OT | DATA-73 permite cambiar ID y OI_ID por saveOTDetails | Mutables / inmutables | ID y OI_ID inmutables después de crear; reasignación solo mediante comando explícito auditado | Pendiente |
| D82-03 | Campos de saveOTDetails | DATA-70/71/72/73/74 | Genérico / allowlist por etapa | Allowlist explícita; el consumidor UI localizado necesita Firma_Tecnico, Firma_Cliente_Recepcion y FechaHora_Recepcion. Confirmar otros consumidores antes de retirar campos legacy | Pendiente |
| D82-04 | Estado OT | DATA-74 permite cambiar Estado sin historial ni sincronización OI | Libre / FSM | Estado no debe modificarse por saveOTDetails; usar comando de transición. FSM OI/OT debe aprobarse antes de fijar valores/transiciones | Pendiente |
| D82-05 | Idempotencia createOT | DATA-66/67/68; reintento puede consumir contador o devolver success sin reparar OI | Sin clave / dedupe por OI / clave de operación | Clave de operación por intento lógico; no deduplicar solo por OI_ID mientras cardinalidad no esté aprobada | Pendiente |
| D82-06 | Idempotencia recepción | DATA-65; dos payloads idénticos generan dos recepciones | Dedupe por payload / clave de operación / eventos siempre nuevos | operationId único generado por UI y conservado en reintentos; payload idéntico sin la misma clave puede ser una recepción nueva | Pendiente |
| D82-07 | Enlace recepción→OT | DATA-47; DATA-63/64/72 | OT opcional sin validar / validar OI_ID / exigir OT | Si otId viene informado, validar existencia única y que OT.OI_ID coincida con orderId; no usar VIN como sustituto de ID | Pendiente |
| D82-08 | Firma de recepción | DATA-72 y auditoría de firmas | Guardado best-effort / bloqueante / etapa aparte | La recepción no debería presentarse como completa si falló el guardado requerido de firmas; respuesta parcial explícita o precondición antes del comprobante | Pendiente |
| D82-09 | Fallos parciales | DATA-61 a DATA-69 | Best-effort / rollback / estado parcial durable | Definir resultados por etapa y una estrategia de reconciliación; no simular atomicidad que Sheets no ofrece | Pendiente |
| D82-10 | Consultas con bootstrap | DATA-76 a DATA-80; DATA-33 | Mantener findOrCreate / QUERY puro + bootstrap command | Lecturas no crean hojas ni seeds; bootstrap explícito e idempotente, comandos separados y alias legacy hasta inventario externo | Pendiente |
| D82-11 | Proyección de portal | Matriz F-33 / matriz funcional | Retornar fila completa / DTO público | Proyección mínima: vehículo, estado, servicio y campos de visita autorizados; excluir IMEI/SIM, notas internas, datos operativos y firmas internas | Pendiente |
| D82-12 | Propiedad de tablas | Matriz servicios F-33 | Escritura distribuida / owner por tabla | Un único servicio propietario por tabla; otros servicios usan contratos/API y no escriben directamente | Pendiente |
| D82-13 | Roles de interfaz | Matriz funcional RBAC reconciliada | Visibilidad amplia / reglas por rol y división | Aplicar roles/visibilidad en frontend según Instrucciones.md; no introducir middleware, sesiones firmadas ni autorización RBAC de servidor | Pendiente |
| D82-14 | Migración de usuarios | DATA-43 y plan AUTH/ADMIN | Migración directa / snapshot + staging / rollback | Solo staging aislado, IDs estables, conteos y excepciones; no exportar datos reales ni escribir en GPSpedia sin autorización | Pendiente |
| D82-15 | Triggers y tareas programadas | Auditoría infraestructura Apps Script | Asumir triggers / inventario real | No crear ni cambiar triggers hasta obtener inventario autorizado del proyecto live | Pendiente |

## 3. Contrato preliminar de entidades

| Entidad | Identidad propuesta | Relaciones propuestas | Notas |
|---|---|---|---|
| Ordenes (OI) | ID estable | 0..N OT sujeto a D82-01; historial por ID | OI representa solicitud/planificación |
| Ordenes_Trabajo (OT) | ID estable | OI_ID obligatorio; 0..N recepciones según D82-01/07 | OT representa ejecución |
| RecepcionVehiculos | ID de evento | OrdenID obligatorio; OT_ID opcional o requerido según D82-07 | Varias recepciones/eventos pueden ser válidas |
| Historial_Estados | ID de evento | entidad + ID de entidad | Incluir estado anterior/nuevo, fecha UTC, actor UI, clave idempotente si se aprueba |
| Firmas_Tecnicos | ID estable o clave de técnico confirmada | técnico | Fuente canónica de firma técnica requiere decisión |
| Credenciales | ID estable | UsuarioID | Separada de Usuarios; SHA-256 simple conforme a política vigente, sin almacenar texto claro |
| Usuarios_Sectores | ID estable | UsuarioID + SectorID | Relación explícita; no usar nombre como FK |
| Sectores | ID estable | relaciones de usuarios/técnicos/órdenes | Catálogo controlado |

## 4. Reglas mínimas de datos propuestas

1. No modificar IDs primarios ni FKs mediante actualizaciones genéricas.
2. No aceptar updates con claves desconocidas: devolver error de validación que identifique campos no admitidos.
3. Validar tipo y forma del objeto updates antes de iterar.
4. Validar que OT y OI existan y estén relacionadas cuando la operación requiera ambos.
5. Las lecturas no crean hojas, no inicializan seeds, no generan reportes ni crean carpetas.
6. Los comandos mutadores deben devolver un resultado explícito: success, error o partial; no ocultar errores secundarios que cambien la semántica de la operación.
7. La política de roles y visibilidad corresponde a la interfaz; no añadir middleware de autorización de servidor ni sesiones avanzadas.
8. Mantener la compatibilidad legacy hasta identificar consumidores externos y aprobar migración.

## 5. Orden recomendado para implementación posterior

1. Aprobar cardinalidad, IDs, FKs y propietario de cada tabla.
2. Crear SchemaRegistry de las 28 tablas y validar headers reales en entorno aislado.
3. Acordar allowlist de saveOTDetails, campos inmutables y transición de estado.
4. Acordar claves idempotentes y semántica de recuperación parcial para createOT/recepción.
5. Separar QUERY/COMMAND y retirar efectos de esquema de lecturas.
6. Definir proyecciones de portal y de consultas administrativas.
7. Implementar en ramas aisladas, pruebas de regresión y migración reversible.
8. Gate 0/F-33 y Beta solo después de aprobar todos los bloqueos.

## 6. Límites y dictamen

- Las recomendaciones son propuestas, no autorización para implementarlas.
- Los resultados DATA-61 a DATA-80 provienen de harness; no son prueba de Apps Script/Spreadsheet/Drive productivo.
- No se inspeccionaron ni alteraron datos reales, triggers live ni CATALOG.
- No se modificó producción ni mocks compartidos.
- Gate 0/F-33 permanece BLOQUEADO. Beta no se ejecuta.

**Siguiente actividad:** DATA-83 — preparar SchemaRegistry preliminar de 28 tablas usando el catálogo existente, sin migrar ni escribir en Google Sheets.

## Addendum DATA-96 — decisiones de contrato para locks, agenda y horas extras (2026-12-02)

Todas las decisiones siguientes permanecen **PENDIENTES DE APROBACIÓN**. Las recomendaciones son propuestas; no autorizan cambios productivos.

| ID | Decisión | Evidencia | Opciones | Propuesta técnica para revisión | Estado |
|---|---|---|---|---|---|
| D96-01 | Fuente canónica de sector | DATA-84/88/89: lockSlot usa Usuarios local; getUserSector/updateUserSector usan Usuarios_Sectores | Usuarios local / Usuarios_Sectores / Tecnicos | Una única relación aprobada en Usuarios_Sectores; lockSlot debe consumir el mismo resolver que getUserSector. No mantener una segunda hoja sin owner | Pendiente |
| D96-02 | Propiedad y esquema de bloqueos | DATA-84/85: Usuarios no registrada; Ordenes sin headers puede devolver success sin fila estructurada | Locks dentro de Ordenes / entidad separada / tabla auxiliar existente | Definir owner y esquema antes de escribir; no crear una tabla nueva hasta revisar las 28 tablas y 4 candidatas del SchemaRegistry | Pendiente |
| D96-03 | Alcance de colisión | DATA-87/88: lockSlot bloquea por fecha/hora/sector y permite mismo horario entre sectores | Global / por sector | Confirmar regla operativa: capacidad global o cupo independiente por sector. Mantener el comportamiento actual solo como caracterización | Pendiente |
| D96-04 | Ownership de unlockSlot | DATA-86: unlockSlot elimina todos los locks por fecha/hora, incluso de otros usuarios/sectores | Fecha/hora / lockId / lockId+usuario+sector | Liberar exclusivamente el lock creado por la operación/usuario, usando ID estable y sector si la regla aprobada lo requiere | Pendiente |
| D96-05 | TTL y recuperación | DATA-87; auditorías LOCK_TS | Cinco minutos / otro TTL; cleanup bajo demanda / tarea programada | Mantener 5 min solo si se confirma; definir tratamiento explícito para LOCK_TS inválido/ausente. No crear triggers sin inventario live | Pendiente |
| D96-06 | Esquema ausente | DATA-85 | Crear hoja vacía y continuar / error fail-closed / bootstrap explícito | Validar headers obligatorios; no responder success si no se pudo persistir una fila estructurada. Bootstrap debe ser comando separado | Pendiente |
| D96-07 | Efectos secundarios de getOrders | DATA-89/90 | Consulta mutadora / QUERY pura + COMMAND de mantenimiento | Separar lectura de expiración y detección de retrasos; definir invocación programada solo después de inventariar triggers y aprobar owner | Pendiente |
| D96-08 | Consistencia del reporte mensual | DATA-91 | Insertar solo si no existe el mes / upsert por mes+técnico / reconstrucción completa | Upsert por clave única (Mes,Técnico) o reconstrucción transaccionalmente reconciliable; la respuesta y el reporte persistido deben coincidir | Pendiente |
| D96-09 | Fallo de persistencia del reporte | DATA-94 | Devolver success / error / partial | Propagar error o resultado partial cuando no se persista; no ocultar el fallo detrás de success | Pendiente |
| D96-10 | Fuente de verdad de horas extras | DATA-91/94 | Reporte persistido / historial como fuente y reporte derivado / snapshot versionado | Definir si Reporte_Horas_Extras es caché regenerable o dato oficial; registrar versión/fecha de cálculo si es snapshot | Pendiente |
| D96-11 | Visibilidad y autorización | DATA-92/93 + Instrucciones.md §3 | Mantener checks de servidor / visibilidad frontend según norma | El comportamiento actual de roles en servidor contradice la norma vigente; alinear con visibilidad frontend, sin añadir RBAC de servidor. DATA-92/93 solo caracterizan el estado actual | Pendiente |
| D96-12 | Idempotencia y auditoría | DATA-84..94 | Operaciones sin clave / operationId y registro de resultado | Definir clave de operación para reintentos de lock/unlock y persistencia de reportes, sin deduplicar por nombre/fecha/hora solamente | Pendiente |

### Secuencia propuesta (no autorizada)
1. Aprobar D96-01 a D96-06 (modelo de locks, ownership, scope, TTL y error de esquema).
2. Aprobar D96-07 (separación QUERY/COMMAND y owner de mantenimiento).
3. Aprobar D96-08 a D96-10 (persistencia, caché y errores de horas extras).
4. Reconciliar roles/visibilidad con Instrucciones.md y decisiones existentes D82-13; no añadir RBAC de servidor.
5. Actualizar SchemaRegistry, contratos y matriz; luego diseñar migración reversible y pruebas de aceptación.

**Estado general:** DATA-96 documenta decisiones; ninguna queda aprobada. Gate 0/F-33 y Beta siguen bloqueados.
| D96-13 | Ownership de usuarios | DATA-97 H-101 | Users externo GPSpedia / almacenamiento GOS propio aprobado / identidad externa solo como dato de referencia | GOS no debe escribir AUTH/USERS heredado. Definir owner y eventual migración reversible a recurso GOS aprobado antes de retirar handlers | Pendiente |
| D96-14 | Autorización de servidor | DATA-97 H-102 + Instrucciones.md §3 | Mantener getUserRole/guards / mover visibilidad a frontend conforme a norma | No autenticar ni validar roles/permisos en handlers GOS; cualquier proyección de datos debe derivarse de contrato aprobado, no de RBAC nuevo | Pendiente |

### Bloqueadores normativos DATA-97
H-101 (GOS escribe en Users externo) y H-102 (handlers validan roles en servidor) contradicen README.MD e Instrucciones.md. Las pruebas DATA-92/93 describen el comportamiento existente y no constituyen aprobación. No usar ni modificar estas rutas hasta resolver el contrato y obtener aprobación explícita.
