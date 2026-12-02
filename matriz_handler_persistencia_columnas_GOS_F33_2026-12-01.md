# Matriz handler–persistencia–columnas–efectos — GOS F-33

**Fecha:** 2026-12-01  
**Fuente:** `services/gos/gos-core.js` (3,325 líneas), dispatcher `doPost` y helpers.  
**Estado:** análisis estático; no es ejecución runtime ni prueba del Spreadsheet real.

## 1. Cobertura del dispatcher

Se identificaron 50 acciones en el switch de `doPost`. Las 50 tienen handler o función de servicio asociada. Esta matriz amplía `inventario_api_handlers_persistencia_F33_2026-12-01.md` y el catálogo de 28 tablas. Los nombres de columnas corresponden a los encabezados usados en código; los índices físicos se señalan cuando son relevantes.

## 2. Matriz de acciones

| Acción | Recursos / tablas | Columnas / accesos relevantes | Efectos de escritura | Riesgo / condición previa |
|---|---|---|---|---|
| getOTConfig | Configuracion | índices B/C: Clave/Valor; OT_Base_Number, OT_Generation_Method, OT_Auto_Numeration | Ninguno visible | Lectura por posición; configuración sin esquema/clave única |
| updateOTConfig | Configuracion | Clave/Valor; columnas físicas B/C | Actualiza o inserta tres parámetros | Mutación administrativa sin permiso visible |
| saveTechnicianSignature | Firmas_Tecnicos | columnas A/B: Tecnico/Firma | Append o reemplaza firma | Identidad del técnico tomada del payload; sin ID |
| getTechnicianSignature | Firmas_Tecnicos | A/B: Tecnico/Firma | Ninguno | Lectura de firma por nombre; ownership no validado |
| deleteTechnicianSignature | Firmas_Tecnicos | columna A: Tecnico | Elimina todas las filas coincidentes | Borrado destructivo sin ownership/rol visible |
| createOT | Ordenes, Configuracion, Ordenes_Trabajo, Historial_Estados indirecto | Ordenes.ID/VIN; Configuracion B/C; OT.ID/OI_ID | Incrementa contador, append OT, cambia estado OI e historial | Contador se consume antes de deduplicar; OI_ID se compara por índice físico B; multihoja parcial |
| saveOTDetails | Ordenes_Trabajo | ID y cualquier encabezado incluido en updates | Escribe cada campo enviado si existe en headerMap | No hay allowlist de campos ni control por etapa/rol |
| getOTDetails | Ordenes_Trabajo | ID/OI_ID; devuelve todas las columnas | Ninguno | Devuelve IMEI/SIM/Info_Interna y demás campos sin proyección/sector |
| getSavedSignatures | Firmas_Tecnicos | columna A: Tecnico | Ninguno | Enumera técnicos con firma; lectura masiva sin alcance |
| getTechnicalConsultation | Ninguna | categoria, marca, modelo, detallesTecnicos del payload | Ninguno | Heurística local; no consulta CATALOG y no debe ser fuente técnica |
| getSavedLocations | UbicacionesGuardadas | Todos los encabezados de fila; Nombre, Dirección, Coordenadas, División, Usos, Historial | Ninguno | Lectura general; sector no filtrado en backend |
| saveSavedLocation | UbicacionesGuardadas, Configuracion (getNextId) | Nombre, Dirección, Coordenadas, División, Usos, Historial | Append o incrementa Usos/Historial; incrementa contador LOC | Actor/división confiados al payload; unicidad por nombre no formalizada |
| getSpecialTravelHistory | Tecnicos, Historial_Viajes_Especiales | Tecnicos.Nombre/Sector; HVE.Técnico/Tipo Viaje/Fecha/OrdenID | Ninguno | División proviene del payload; sin alcance por actor |
| getTechnicianMetrics | Log_Rendimiento | Técnico, Duración Minutos, Tipo Trabajo, Vehículo Rango, Ubicación Tipo, Retraso, Puntualidad | Ninguno | Devuelve métricas globales sin filtro sectorial |
| generateBackup | 10 tablas fijas + Drive; Auditoria/Logs | Ordenes, Clientes, Configuracion, Sectores, Usuarios_Sectores, RecepcionVehiculos, UbicacionesGuardadas, Indisponibilidad, Ordenes_Trabajo, Historial_Viajes_Especiales | Lee y crea archivo JSON en Backups; registra resultado | Omite 18 de 28; errores por tabla se absorben y puede declarar éxito parcial |
| getDivisionTechniciansCount | Tecnicos, Indisponibilidad | Tecnicos.Sector/Nombre; Indisponibilidad.Técnico/Fecha Inicio/Fecha Fin/Es Parcial/Hora Retorno/Estado | Ninguno | Sector solicitado desde payload; fallback ficticio 4/1 |
| saveUnavailability | Indisponibilidad | ID, Técnico, Fecha Inicio/Fin, Es Parcial, Hora Retorno, División, Estado | Append con ID timestamp | Actor/sector no autenticados; no valida solapes ni FK |
| getUnavailability | Indisponibilidad | Todos los encabezados de ausencia | Ninguno | Devuelve todas las divisiones sin alcance de actor |
| updateOrderTechnician | Ordenes | ID, Técnico Asignado | Actualiza técnico | No valida elegibilidad, sector, rol, FSM ni historial |
| getOvertimeReport | Ordenes, Historial_Estados, Reporte_Horas_Extras y Users externo | Ordenes.ID/Técnico Asignado/Sector; Historial columnas A/B/C/E por posición; Reporte Mes/Técnico/Horas Extras/Fecha Generación | Puede append de registros mensuales | requestorUsername payload define rol/sector; errores de persistencia se capturan; evento/hito/timezone ambiguos |
| getUsersList | Users externo, Usuarios_Sectores, Tecnicos | Users A:G por índices; Usuarios_Sectores.Usuario/Sector/Estado; Tecnicos.Nombre/Sector | Ninguno | Dependencia GPSpedia; rol y username vienen del payload |
| createUser | Users externo, Usuarios_Sectores, Auditoria | Users columnas A:H por posición | Append usuario; upsert relación sector; auditoría | ID = data.length; hash SHA-256 sin salt; actor payload |
| updateUser | Users externo, Usuarios_Sectores, Auditoria | Users A:G; escribe B:G por número de columna | Cambia username, hash, privilegios, contacto y sector | Escalamiento de rol/sector; actor payload; índices fijos |
| deleteUser | Users externo, Usuarios_Sectores, Auditoria | Users.username en columna B; relación sector en A/C | Elimina cuenta externa y marca relación Inactivo | Operación multihoja no atómica; identidad/permiso payload |
| changePassword | Users externo, Auditoria | Users.username B/password C | Escribe hash en columna C | currentPassword es opcional; no sesión autenticada |
| verifyPassword | Users externo | Users.username B/password C | Ninguno | Verificación acepta hash o texto plano; sin rate limit |
| createOrder | Ordenes, Configuracion (getNextId) | 31 campos OI; contador en Configuracion.Clave/Valor | Append OI y contador | Validación/normalización/FK e idempotencia incompletas |
| getOrders | Ordenes, Historial_Estados, Notificaciones indirectas | Devuelve todas las columnas de Ordenes | Ejecuta expiración de borradores y cálculo de retrasos antes de leer | Getter con side-effects; dataset global sin filtro sectorial |
| lockSlot | Ordenes, Usuarios local, Historial_Estados indirecto | Ordenes.ID/Fecha/Hora/Estado/Sector/Cliente/Vendedor/Observaciones; Usuarios.Nombre_Usuario/Sector esperado | Ejecuta expiración y append de fila LOCK | Usuarios local no tiene headers; fallback a San Pedro Sula; username payload |
| unlockSlot | Ordenes | ID/Estado y prefijo LOCK por fecha/hora | Elimina filas Reservando coincidentes | No comprueba propietario, sector ni actor |
| getSystemConfig | Configuracion y 17 tablas en bootstrap | Categoría/Clave/Valor/Estado | Inserta defaults y llama initializeSystem si Configuracion solo tiene encabezado | Consulta mutadora; si Configuracion ya tiene datos no repara otras hojas |
| initializeSystem | 17 tablas declaradas | Encabezados de catálogos, auditoría, recepción, técnicos/sector y OT | Crea tablas faltantes y seeds de Sectores, Usuarios_Sectores, TiposTrabajo, Estados, Prioridades, Servicios y Turnos | Seeds de Usuarios_Sectores son demostrativas; no hay SchemaRegistry/versión |
| getAgendaConfig | Configuracion y bootstrap indirecto | Agenda.HoraTurno/CantidadTecnicos | Puede inicializar y sembrar vía getSystemConfig | Fallbacks hardcodeados; consulta mutadora indirecta |
| autoAssignTechnical | Tecnicos, Configuracion, Ordenes, Historial_Viajes_Especiales | Tecnicos.Nombre/Sector; Configuracion.Clave/Valor; Ordenes.ID/Técnico/Estado/Dirección/Sector/Fecha/Hora | Actualiza contador rotación, asigna técnico/estado, append viaje especial | En asignación normal recorre todos los técnicos sin filtrar sector/indisponibilidad; algoritmo de score no aplicado |
| updateStatistics | Estadisticas | Marca, Modelo, Técnico, Tipo Trabajo, Cantidad, Promedio, Última Act, Zona, Servicio | Incrementa contador/promedio o append | Sin ID/clave única/idempotencia; se puede duplicar |
| getOrCreateOrderFolder | Drive, Configuracion, Auditoria/Logs indirecto | RootFolderId y cliente/orden | Crea jerarquía año/mes/orden y subcarpetas | Destino efectivo no verificado; acción crea recursos aunque sea get |
| generateReport | Ordenes | Fecha y todas las filas | Ninguno | Sin alcance de actor/sector en handler |
| archiveOldOrders | Ordenes, Ordenes_Archivo | Estado/Fecha; copia fila completa | Append archivo y luego deleteRow origen | Ordenes_Archivo no tiene encabezados; sin verificación de copia/rollback/idempotencia |
| updateTechnicianLocation | Tecnicos | ID, Lat, Lng, UltimaAct | Actualiza coordenadas y timestamp | ID técnico no vinculado a sesión; ubicación sin lifecycle contextual validado |
| updateOrderStatus | Ordenes, Historial_Estados, Notificaciones, Log_Rendimiento y Tecnicos indirectos | ID/Estado/Observaciones/Firma Digital/Fecha Instalacion/Técnico/Sector | Actualiza estado, append historial, reprograma y registra rendimiento | No FSM/actor/sector; historial secundario puede fallar sin revertir; repetible |
| getClients | Clientes | Todas las columnas | Ninguno | Devuelve todos los clientes sin sector/rol |
| createClient | Clientes, Auditoria | Nombre, Empresa, Teléfono, Correo, RTN, Dirección, Observaciones, Fecha Registro | Append cliente y auditoría | Sin ID/unique key/dedupe |
| getTechnicians | Tecnicos | Todas las columnas | Ninguno | Devuelve todos los técnicos y ubicación |
| sendNotification | Notificaciones | Fecha, Destinatario, Tipo, Mensaje, Estado | Append notificación | Destinatario/tipo/mensaje payload; no ID ni idempotencia |
| getUserSector | Usuarios_Sectores, Tecnicos | Usuario/Sector/Estado; Tecnicos.Nombre/Sector | Ninguno | Fallback fijo de sector si no hay match |
| updateUserSector | Usuarios_Sectores, Auditoria | Usuario/Sector/Estado | Upsert relación y log | Cambio de privilegio/sector sin autorización confiable |
| saveVehicleReception | RecepcionVehiculos, Ordenes, Ordenes_Trabajo, Historial_Estados, Notificaciones, Log_Rendimiento indirectos | Recepcion 10 columnas; OT.ID/OI_ID/Estado/Firma/fechas/fotos/daños/calidad/observaciones | Append recepción, cambia OI, intenta actualizar OT | No idempotente; resultado secundario OT puede fallar sin impedir éxito |
| getClientPortalData | Ordenes, Ordenes_Trabajo, RecepcionVehiculos | OI.ID/Token/estado/vehículo/servicio/vendedor/técnico; OT.OI_ID/funcionalidades/IMEI/SIM/info; recepción.Fotos/Danos | Ninguno | Token en query; proyección sensible y datos públicos/internos mezclados; XSS frontend |
| getVehicleHistory | Ordenes, RecepcionVehiculos | Ordenes.VIN y datos de vehículo; recepción.OrdenID/Fotos | Ninguno | Consulta por VIN sin autorización/alcance; fotos JSON |
| reassignNextJob | Ordenes, Tecnicos, Historial_Estados | Ordenes.ID/técnico/estado/fecha/hora/sector; Tecnicos.Nombre/Sector | Si force, cambia técnico y append historial | Payload force; elegibilidad limitada; evento de estado anterior/nuevo igual |

## 3. Funciones internas con efectos indirectos no independientes del dispatcher

| Función | Recursos | Efecto | Observación |
|---|---|---|---|
| Database.getTableValues | Tabla dinámica | Puede crear hoja vacía al leer | Getter no puro |
| getNextId | Configuracion | Incrementa contador | No valida colisión en tabla destino |
| logToSheet | Auditoria/Logs | Append de log | Actor fijo SISTEMA; errores absorbidos |
| checkAndExpireDrafts | Ordenes, Historial_Estados | Expira Borrador; elimina locks Reservando vencidos | Se ejecuta desde getOrders/lockSlot; no hay trigger autónomo |
| checkAndUpdateJobDelays | Ordenes, Historial_Estados, Notificaciones | Cambia estado y genera notificación | Se ejecuta desde getOrders; sin idempotencia robusta |
| handleLunchAndRescheduling | Ordenes, Tecnicos, Historial_Estados, Notificaciones | Reasigna órdenes y notifica | Se ejecuta al cambiar estado; side-effects múltiples |
| handleLogPerformance | Ordenes, Ordenes_Trabajo, Log_Rendimiento | Append medición | ID = OI; duplicable |
| getNextRotationTechnician | Historial_Viajes_Especiales | Lee conteo/fecha | Selección basada en nombre |

## 4. Contradicciones de persistencia confirmadas

1. `Usuarios` local no tiene esquema, pero `lockSlot` exige `Nombre_Usuario` y `Sector`; el CRUD de usuarios se dirige a `Users` externo de GPSpedia. El fallback de sector puede ocultar este error de esquema.
2. `getSystemConfig` y `getAgendaConfig` son consultas con bootstrap y seeds; `getOrders` es consulta con mantenimiento/estado/notificaciones; `getOvertimeReport` guarda reportes; `getOrCreateOrderFolder` crea carpetas. El contrato API no diferencia query de command.
3. Las acciones de consulta general devuelven Clientes, Técnicos, Órdenes, métricas, indisponibilidad, firmas y OT sin un filtro de sector/actor consistente.
4. `saveOTDetails` admite cualquier encabezado; `getOTDetails` devuelve todas las columnas. No hay proyección de datos por rol/etapa.
5. Las acciones `createOT`, `saveVehicleReception`, `updateOrderStatus`, `archiveOldOrders`, `updateUser` y `deleteUser` escriben en varias hojas o recursos sin transacción/compensación completa.
6. Las funciones de expiración/retraso/reasignación se disparan por consultas o cambios de estado, no por triggers versionados; las ejecuciones manuales de Apps Script no se pueden descartar sin revisar el proyecto live.
7. El dispatcher no deriva un actor verificado antes de llamar handlers; permisos calculados desde `requestorUsername` o username/sector del payload son manipulables.

## 5. Pendientes para cerrar la matriz

- Confirmar esquema real de usuarios GOS y migración reversible desde GPSpedia.
- Definir SchemaRegistry de 28 tablas con tipos, columnas, IDs/UK/FK, datos sensibles, retención, dueño y operaciones permitidas.
- Mapear cada campo de entrada API a columna, validación, origen y actor.
- Separar queries puras de commands; identificar side-effects y asignar triggers explícitos.
- Resolver las doce acciones sin consumidor UI localizado con propietario/contrato o retiro tras confirmar clientes externos.
- Diseñar harness con mocks de SpreadsheetApp, DriveApp, PropertiesService, LockService y ContentService.
- Ejecutar pruebas aisladas de RBAC, idempotencia, recuperación, backup y portal antes de Beta.

## 6. Dictamen

La matriz cubre las 50 acciones del dispatcher y sus principales recursos/efectos estáticos. No equivale a contrato aprobado ni a Code Review de implementación. Quedan acciones con acceso a datos sensibles y mutaciones sin autorización central. **Gate 0/F-33 continúa BLOQUEADO; no iniciar cambios funcionales.**


## 7. Addendum de evidencia runtime DATA-61 a DATA-80 (2026-12-01)

Las siguientes caracterizaciones se ejecutaron mediante doPost/handlers reales en el harness Apps Script aislado. Cada commit de test ejecutó el workflow GOS static audit completo; no se modificó services/gos/gos-core.js ni mocks compartidos.

| Tarea | Test runtime | Evidencia CI | Resultado caracterizado |
|---|---|---:|---|
| DATA-61 | tests/gos/data61-reception-audit-failure-runtime.test.js | 46766921745 — 142/142 | Fallo appendRow Auditoria se absorbe; recepción/OI persisten y API responde success sin evento Auditoria. |
| DATA-62 | tests/gos/data62-reception-history-failure-runtime.test.js | 46767220990 — 143/143 | Fallo Historial_Estados se absorbe; recepción/OI/Auditoria persisten y API success. |
| DATA-63 | tests/gos/data63-reception-ot-update-failure-runtime.test.js | 46767705443 — 144/144 | Fallo primera escritura OT se absorbe; recepción/OI/historial/Auditoria persisten, OT queda antigua y API success. |
| DATA-64 | tests/gos/data64-reception-partial-ot-write-runtime.test.js | 46768005095 — 145/145 | Fallo segunda escritura OT deja Fotos nueva y campos posteriores antiguos; API success. |
| DATA-65 | tests/gos/data65-identical-reception-retry-runtime.test.js | 46768301919 — 146/146 | Dos solicitudes idénticas generan dos REC; ausencia de idempotencia caracterizada, no defecto confirmado. |
| DATA-66 | tests/gos/data66-create-ot-oi-update-failure-runtime.test.js | 46768586975 — 147/147 | Fallo al actualizar OI tras append OT: API error, OT/contador persisten, OI sin cambio. |
| DATA-67 | tests/gos/data67-create-ot-retry-after-partial-failure-runtime.test.js | 46768824172 — 148/148 | Reintento devuelve success con OT existente sin reparar OI y consume contador adicional. |
| DATA-68 | tests/gos/data68-create-ot-append-failure-runtime.test.js | 46769046668 — 149/149 | Fallo append OT: API error, contador consumido, OT ausente y OI sin cambio. |
| DATA-69 | tests/gos/data69-save-ot-details-partial-write-runtime.test.js | 46769255210 — 150/150 | saveOTDetails falla en segunda escritura: primer campo persiste, posteriores no. |
| DATA-70 | tests/gos/data70-save-ot-details-unknown-fields-runtime.test.js | 46769484448 — 151/151 | Claves desconocidas se ignoran y API success, incluso sin cambios. |
| DATA-71 | tests/gos/data71-save-ot-details-invalid-updates-type-runtime.test.js | 46769714731 — 152/152 | Array/cadena responden success sin cambios; null responde error. |
| DATA-72 | tests/gos/data72-reception-signature-failure-followed-by-success-runtime.test.js | 46770013144 — 153/153 | Error al guardar firmas no impide recepción success; firmas OT quedan vacías. |
| DATA-73 | tests/gos/data73-save-ot-details-identity-mutation-runtime.test.js | 46770242127 — 154/154 | saveOTDetails puede cambiar ID y OI_ID. |
| DATA-74 | tests/gos/data74-save-ot-details-state-bypass-runtime.test.js | 46770472698 — 155/155 | saveOTDetails cambia Estado OT sin sincronizar OI ni generar historial. |
| DATA-75 | tests/gos/data75-get-ot-details-selector-or-runtime.test.js | 46770779396 — 156/156 | getOTDetails usa OR y primera coincidencia con selectores contradictorios/ambiguos. |
| DATA-76 | tests/gos/data76-get-ot-details-missing-sheet-runtime.test.js | 46771032949 — 157/157 | getOTDetails crea Ordenes_Trabajo vacía y responde error si falta. |
| DATA-77 | tests/gos/data77-read-actions-create-sheets-runtime.test.js | 46771297813 — 158/158 | getSavedSignatures/getSpecialTravelHistory crean hojas ausentes. |
| DATA-78 | tests/gos/data78-remaining-read-actions-create-sheets-runtime.test.js | 46771555849 — 159/159 | Cuatro consultas crean hojas vacías o con encabezados. |
| DATA-79 | tests/gos/data79-portal-history-read-create-sheets-runtime.test.js | 46771797094 — 160/160 | Portal/historial VIN crean hojas base ausentes. |
| DATA-80 | tests/gos/data80-read-handlers-create-sheets-defaults-runtime.test.js | 46772072715 — 161/161 | Cinco consultas crean hojas/esquemas y devuelven defaults/listas vacías. |

**Resumen:** 20 nuevos tests de caracterización; la suite completa llegó a 161/161 PASS, 0 FAIL, 0 skipped. Los resultados describen el harness, no una ejecución contra Spreadsheet/Drive de producción.

## 8. Clasificación de hallazgos y decisiones aún abiertas

- **Fallos absorbidos / respuestas engañosas:** DATA-61, DATA-62, DATA-63, DATA-64 y DATA-72. La API puede responder success con evidencia secundaria ausente o incompleta.
- **Persistencia parcial / reintentos:** DATA-66, DATA-67, DATA-68 y DATA-69. No hay rollback general entre escrituras ni reparación completa del estado en reintentos.
- **Contrato de updates OT:** DATA-70, DATA-71, DATA-73 y DATA-74. Se ignoran claves desconocidas, no se valida el tipo de updates, y el endpoint admite ID/OI_ID/Estado.
- **Consultas OT:** DATA-75 y DATA-76. Selectores OR/primera coincidencia y creación de hoja en consulta fallida.
- **Consultas con bootstrap:** DATA-77 a DATA-80. Varias acciones de lectura crean hojas vacías o con encabezados y devuelven defaults.
- **Decisiones no aprobadas:** clave/idempotencia de recepción; cardinalidad OI↔OT; allowlist de saveOTDetails; inmutabilidad de ID/OI_ID; FSM y ownership de Estado; proyecciones por sector/rol; SchemaRegistry y migración de usuarios.

## 9. Alcance del Gate 0/F-33

La evidencia DATA-61 a DATA-80 reduce incertidumbre, pero **no libera Gate 0/F-33**. Continúan pendientes la aprobación del contrato de 28 tablas, tipos/IDs/UK/FK, campos sensibles, propietarios, operaciones permitidas, visibilidad/roles de interfaz según la política vigente, triggers y estrategia reversible de migración. No iniciar cambios productivos ni Beta hasta satisfacer esos criterios.


## Addendum — SchemaRegistry preliminar DATA-83 (2026-12-01)
- Ver schema_registry_preliminar_GOS_F33_2026-12-01.md para 28 tablas y 4 entidades candidatas.
- El registro distingue encabezados observados de candidatos PK/FK/UK; no certifica tipos/nullability/retención ni headers live.
- No se implementa ownership, constraints, bootstrap ni migración en esta etapa.


## Addendum — DATA-84 a DATA-94 (2026-12-02)

| Tarea | Test runtime | CI | Resultado caracterizado |
|---|---|---:|---|
| DATA-84 | tests/gos/data84-lockslot-users-sheet-sector-fallback-runtime.test.js | 46773788524 — 162/162 | lockSlot crea Usuarios local vacía y usa fallback San Pedro Sula. |
| DATA-85 | tests/gos/data85-slot-commands-without-orders-schema-runtime.test.js | 46774055228 — 163/163 | lockSlot/unlockSlot responden success aun sin esquema Ordenes; no garantizan fila estructurada. |
| DATA-86 | tests/gos/data86-unlockslot-cross-sector-runtime.test.js | 46774297053 — 164/164 | unlockSlot elimina locks por fecha/hora cross-user/cross-sector; conserva OI real. |
| DATA-87 | tests/gos/data87-lock-expiry-and-active-collision-runtime.test.js | 46774579488 — 165/165 | LOCK_TS válido vencido se elimina; lock vigente mismo sector/horario bloquea duplicado. |
| DATA-88 | tests/gos/data88-lockslot-cross-sector-runtime.test.js | 46774822162 — 166/166 | lockSlot permite mismo horario en sectores distintos con Usuarios local válido. |
| DATA-89 | tests/gos/data89-get-orders-expires-drafts-runtime.test.js | 46775154045 — 167/167 | getOrders expira Borrador antiguo y registra historial. |
| DATA-90 | tests/gos/data90-get-orders-delay-notification-runtime.test.js | 46775662196 — 168/168 | getOrders marca Trabajo retrasado y crea historial/notificación. |
| DATA-91 | tests/gos/data91-overtime-report-month-cache-runtime.test.js | 46776074771 — 169/169 | Respuesta incluye nuevo técnico, persistencia mensual queda obsoleta. |
| DATA-92 | tests/gos/data92-overtime-report-sector-filter-runtime.test.js | 46776412769 — 170/170 | Jefe recibe solo horas extras de su sector. |
| DATA-93 | tests/gos/data93-overtime-report-admin-global-and-role-denial-runtime.test.js | 46776748811 — 172/172 | Administrador ve todos los sectores; Técnico no autorizado es denegado antes de leer/crear hojas. Dos casos. |
| DATA-94 | tests/gos/data94-overtime-report-save-failure-success-runtime.test.js | 46777049585 — 173/173 | Fallo appendRow absorbido; API devuelve success aunque no persista el reporte. |

**Síntesis:** ciclo lock/unlock asimétrico; Usuarios local auxiliar; esquema Ordenes ausente no siempre produce error; expiración bajo demanda; getOrders muta órdenes/historial/notificaciones; getOvertimeReport tiene caché mensual incompleta, filtro Jefe, acceso global Admin/denegación Técnico y absorbe fallos de persistencia.

**Suite acumulada DATA-61..80 + DATA-84..94:** 32 casos nuevos de caracterización; 173/173 PASS, 0 FAIL, 0 skipped. Resultados solo de harness. Gate 0/F-33 sigue bloqueado; no se autoriza cambio productivo ni Beta.
