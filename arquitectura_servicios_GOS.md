# Arquitectura objetivo de servicios — GPS Operations Suite (GOS)

**Fecha:** 2026-11-30  
**Rama de diseño:** `v1_work`  
**Estado:** diseño de dominios recuperado y detallado; pendiente de aprobación de contratos, Gate 0 y ejecución.  
**Normativa:** `Instrucciones.md` es la única fuente normativa vigente.

## 1. Decisión arquitectónica recuperada

La auditoría integral del 2026-11-29 ya había propuesto ocho dominios propios de GOS:

1. GOS-Auth
2. GOS-Admin
3. GOS-Orders
4. GOS-Scheduler
5. GOS-Dispatch
6. GOS-Reception
7. GOS-Files
8. GOS-Reports

La integración externa se limita a un adaptador **GPSpedia-ReadOnly**, que consume exclusivamente CATALOG. Este adaptador no cuenta como servicio operativo de GOS y no recibe escrituras.

Esta estructura recupera y desarrolla la propuesta previa de Auditoria.txt. La decisión vigente del usuario exige que los ocho dominios sean servicios independientes, cada uno con su propio proyecto/deployment de Google Apps Script y su ciclo de configuración y versión. No se afirma que esos ocho deployments ya existan: su implementación sigue pendiente y respeta las puertas Gate 0, F-33 y las dependencias de seguridad/datos. La coordinación de escrituras se resuelve mediante propiedad única de datos, contratos e idempotencia; no se aplaza la independencia física como arquitectura final.

## 2. Reglas que no pueden romperse

- GOS mantiene su propio Spreadsheet, carpeta Drive, datos, usuarios, autenticación, servicios y configuración.
- CATALOG es exclusivamente de consulta. No se registra, modifica, corrige ni elimina información en GPSpedia.
- GOS no utiliza AUTH, WRITE, USERS ni FEEDBACK de GPSpedia.
- El adaptador CATALOG devuelve a GOS únicamente la información de vehículo necesaria: marca/modelo, nombre visible, imagen y capacidades técnicas expresadas de forma simplificada Sí/No según el contrato real.
- No se muestran notas internas, cableados, colores, tipos de corte ni datos técnicos que no sean necesarios para decidir la capacidad.
- Los resultados operativos que GOS necesite conservar se registran únicamente en el Spreadsheet GOS, nunca en CATALOG.
- Ningún servicio de dominio debe acceder directamente a hojas de GPSpedia.
- Los identificadores y URLs de recursos se mantienen exclusivamente en código/configuración, nunca en esta documentación.
- No se despliegan servicios nuevos ni se cambia código funcional mientras Gate 0 siga abierto. F-33 continúa como primer gate técnico después de Gate 0.

## 3. Responsabilidad de cada servicio

### 3.1 GOS-Auth — autenticación y credenciales

**Responsabilidad**
- Flujo básico de acceso y verificación/cambio de contraseña; el estado de sesión, si la UI lo usa, permanece en frontend y no se valida en servidor.
- Verificación de credenciales.
- Hash sencillo de contraseña conforme a Instrucciones.md; no añadir KDF costosa ni salt obligatorio.
- No añadir mecanismos avanzados de bloqueo o sesiones; aplicar únicamente el flujo básico de contraseña definido por Instrucciones.md.
- Cambio de contraseña propia y flujo administrativo de restablecimiento separado.

**No debe**
- Consultar AUTH/USERS de GPSpedia.
- Consultar la hoja Users de GPSpedia.
- Repetir validaciones de identidad innecesarias entre cada módulo.
- No introducir tokens, refresh, sesiones ni revocación distribuida; la política vigente de Instrucciones.md excluye estos mecanismos.

**Origen actual que debe migrarse**
- `main.js`: acción `AUTH/login`.
- `services/gos/gos-core.js`: `handleVerifyPassword`, `handleChangePassword` y dependencias de `getGpsPediaUsersSheet`.

**Persistencia objetivo:** credenciales propias GOS con hash sencillo y metadatos mínimos definidos en F-33; no se almacena sesión ni contexto firmado.

### 3.2 GOS-Admin — usuarios, roles, permisos y sectores

**Responsabilidad**
- Alta, consulta, edición y baja lógica de usuarios.
- Perfiles, roles, privilegios y permisos.
- Asignación de usuarios a sectores/divisiones.
- Directorio administrativo y datos de rol/sector para que el frontend organice visibilidad y acciones.
- Catálogos administrativos necesarios para construir formularios.

**No debe**
- Guardar ni verificar contraseñas por su cuenta; delega las operaciones de credenciales a GOS-Auth.
- Leer o escribir usuarios de GPSpedia.
- Implementar autenticación, sesión, RBAC o validación de identidad/rol en el servidor; la UI organiza permisos y visibilidad.

**Origen actual que debe migrarse**
- `getUsersList`, `createUser`, `updateUser`, `deleteUser`.
- `getUserSector`, `updateUserSector`, `getUserRole`.
- Hojas GOS objetivo: Usuarios, Roles, Permisos, Sectores y Usuarios_Sectores, según el esquema definitivo F-33.

### 3.3 GOS-Orders — órdenes y ciclo de vida OI/OT

**Responsabilidad**
- Crear y consultar Órdenes de Instalación (OI).
- Crear y consultar Órdenes de Trabajo (OT) vinculadas por IDs estables.
- Mantener el ciclo de vida operativo de las órdenes.
- Aplicar comandos y transiciones permitidas por la matriz FSM aprobada.
- Mantener relación con cliente, vehículo, técnico asignado, servicio y sector.
- Proporcionar una proyección de datos autorizados para el portal del cliente.
- Exponer historial de órdenes sin duplicar fuentes de verdad.

**No debe**
- Permitir que el frontend escriba estados arbitrarios.
- Mezclar el hito técnico de instalación completada con el cierre administrativo/entrega.
- Repetir efectos secundarios ante reintentos.
- Resolver la recepción o almacenar binarios directamente; coordina con GOS-Reception y GOS-Files.

**Origen actual que debe migrarse**
- `createOrder`, `getOrders`, `updateOrderStatus`.
- `createOT`, `getOTDetails`, `saveOTDetails`.
- `getClientPortalData`, `getVehicleHistory`, `archiveOldOrders`.

**Dependencia crítica:** GOS-RV-069 y GOS-RV-071..075, además de F-33 e integridad OI/OT.

### 3.4 GOS-Scheduler — agenda, cupos y disponibilidad

**Responsabilidad**
- Calendario, turnos y cupos.
- Bloqueo temporal, confirmación y liberación de espacios.
- Consulta y registro de indisponibilidad, ausencias y descansos.
- Capacidad disponible por sector y ventana horaria.
- Validación de solapamientos y reservas extraordinarias.
- Proveer al despachador la disponibilidad calculada.

**No debe**
- Elegir o reasignar por sí solo al técnico final; esa decisión corresponde a GOS-Dispatch.
- Alterar OI/OT fuera de los comandos autorizados por GOS-Orders.
- Mantener una segunda fuente de verdad de turnos o indisponibilidades.

**Origen actual que debe migrarse**
- `getAgendaConfig`, `lockSlot`, `unlockSlot`.
- `saveUnavailability`, `getUnavailability`, `getDivisionTechniciansCount`.

### 3.5 GOS-Dispatch — asignación y coordinación de técnicos

**Responsabilidad**
- Elegibilidad de técnicos según rol, sector, habilidades, turno, descanso e indisponibilidad.
- Rotación y asignación explicable.
- Reasignación de trabajos y manejo de excepciones.
- Actualización contextual de ubicación, solo con permiso y cuando sea necesaria para la operación.
- Cálculo de distancias/tiempos y coordinación de desplazamientos.
- Coordinación de notificaciones operativas relacionadas con asignaciones.

**No debe**
- Asignar personal no elegible.
- Realizar seguimiento permanente ni utilizar ubicación como mecanismo punitivo.
- Modificar estados de OI/OT saltándose GOS-Orders.
- Mantener una agenda paralela a GOS-Scheduler.

**Origen actual que debe migrarse**
- `autoAssignTechnical`, `reassignNextJob`, `updateOrderTechnician`.
- `getTechnicians`: consulta perfil en GOS-Admin; ubicación agregada solo si se aprueba Tecnicos_Ubicacion.
- `updateTechnicianLocation`: GOS-Dispatch, únicamente sobre Tecnicos_Ubicacion propuesta; no escribir Tecnicos de Admin.
- `getSavedLocations`, `saveSavedLocation`, `getSpecialTravelHistory`.

### 3.6 GOS-Reception — recepción, inspección y entrega

**Responsabilidad**
- Recepción física del vehículo y sus evidencias.
- Checklists de inspección y pruebas, versionados por servicio/etapa cuando F-37 esté implementado.
- Registro de daños, fotografías y firmas.
- Inicio y seguimiento de la ejecución técnica de la OT.
- Confirmación de entrega y firma del cliente.
- Validación de precondiciones de recepción y entrega antes de solicitar el cambio de estado correspondiente a GOS-Orders.

**No debe**
- Cerrar administrativamente una orden sin las evidencias obligatorias.
- Duplicar binarios en Sheets; coordina almacenamiento con GOS-Files.
- Confundir firma de recepción, firma del técnico y firma de entrega.

**Origen actual que debe migrarse**
- `saveVehicleReception`.
- `saveTechnicianSignature`, `getTechnicianSignature`, `deleteTechnicianSignature`, `getSavedSignatures`.
- Parte de `saveOTDetails), que deberá separarse según propiedad del dato y ciclo FSM.

### 3.7 GOS-Files — archivos, evidencias y respaldos

**Responsabilidad**
- Crear y localizar carpetas por año/mes/orden.
- Guardar fotografías, PDF, firmas y documentos como archivos en Drive oficial GOS.
- Guardar en Spreadsheet únicamente IDs, metadatos y relaciones.
- Generar respaldos, verificar integridad, informar fallos parciales y permitir restauración controlada.
- Aplicar retención y organización de archivos.

**No debe**
- Guardar archivos en carpetas o recursos de GPSpedia/CATALOG.
- Guardar Base64 de fotografías/documentos como mecanismo de persistencia normal en Sheets.
- Marcar un respaldo como exitoso si faltan hojas/archivos críticos o hubo errores parciales no resueltos.

**Origen actual que debe migrarse**
- `getOrCreateOrderFolder`.
- `BackupStorageDestination`, `BackupManager` y `generateBackup`.
- Funciones de archivos/fotografías/firmas identificadas durante la auditoría de consumidores.

### 3.8 GOS-Reports — métricas, indicadores y reportes

**Responsabilidad**
- Métricas incrementales y agregados.
- Dashboard e indicadores por periodo, técnico, servicio, tipo de trabajo y zona.
- Reportes de horas extra y cierres periódicos.
- Exportaciones y consultas históricas autorizadas.
- Separar ejecución técnica completada, pendiente de entrega y cierre administrativo.

**No debe**
- Recalcular todo el historial en cada consulta.
- Contar una OI como administrativamente cerrada solo por haber completado la instalación.
- Modificar configuración operativa automáticamente a partir de recomendaciones estadísticas.

**Origen actual que debe migrarse**
- `generateReport`, `getOvertimeReport`, `getTechnicianMetrics`, `updateStatistics`.
- Métricas derivadas de OI/OT e historial de eventos.

## 4. Componentes transversales compartidos (no son servicios de negocio adicionales)

Estos componentes son infraestructura transversal compartida, no servicios de negocio adicionales ni deployments novenos. Su empaquetado/reutilización entre los ocho proyectos se definirá en el diseño técnico, sin duplicar reglas ni fuentes de verdad:

| Componente compartido | Responsabilidad |
|---|---|
| GOS-Data / Persistence | Acceso único al Spreadsheet GOS, lectura/escritura por encabezados y operaciones de datos |
| SchemaRegistry / SchemaValidator | Esquemas F-33, encabezados, tipos, IDs, relaciones y validación |
| MigrationRegistry | Migraciones declarativas, versionadas, incrementales y reversibles |
| Lock / Transaction Coordinator | Coordinación de escrituras, idempotencia, concurrencia y recuperación de operaciones multihoja |
| GOS-Config | Parámetros operativos y configuración estructural separada |
| GOS-Audit / GOS-Logs | Auditoría de acciones, errores, advertencias y trazabilidad |
| GOS-Notifications | Entrega y deduplicación de notificaciones internas; consumido por los dominios que lo requieran |

La existencia de estos componentes no autoriza nuevas hojas ni cambios de esquema antes de F-33.

## 5. GPSpedia-ReadOnly — adaptador de consulta externa

**Única integración permitida:** CATALOG, acción `getCatalogData`, mediante la configuración vigente de GOS.

**Funciones**
1. Consultar los modelos disponibles.
2. Obtener marca, nombre/modelo e imagen necesarios para mostrar el vehículo.
3. Resolver las capacidades técnicas requeridas para el vehículo y devolverlas en formato simplificado Sí/No.
4. Normalizar la respuesta para que el resto de GOS no dependa de la estructura interna del catálogo.
5. Manejar ausencia de coincidencia, datos incompletos, indisponibilidad y errores sin inventar capacidades.

**Límites**
- Solo lectura; no crear, actualizar, eliminar, comentar ni registrar información en GPSpedia.
- No utilizar AUTH, WRITE, USERS ni FEEDBACK.
- No exponer información técnica interna del catálogo.
- Si GOS necesita conservar el resultado de una consulta asociado a una orden, lo guarda en el Spreadsheet propio de GOS mediante el dominio correspondiente.
- No se copiará ni desplegará el código fuente de GPSpedia dentro de GOS para simular una integración.

**Estado observado**
- `Utilidades/api-config.js` declara una sola integración CATALOG y el frontend inspeccionado invoca la acción `getCatalogData`; no se verificaron nueve endpoints CATALOG.
- GOS-RV-016 contiene una referencia histórica a nueve consultas/estructuras. Debe reconciliarse con el contrato real de CATALOG y con la instrucción actual del usuario; no inventar nueve URLs ni acciones.
- El frontend obtiene `getCatalogData` directamente y `ConsultasEngine` trabaja sobre los datos recibidos.
- El handler `getTechnicalConsultation` de GOS_CORE fue identificado en auditoría como una respuesta simulada/local; no es una consulta CATALOG válida.
- El contrato exacto de campos para imagen, modelo y capacidades debe validarse con respuestas reales de CATALOG antes de implementar el adaptador.
- Los resultados de consulta que deban conservarse por razones operativas se registran únicamente en GOS; no se escriben en CATALOG.

## 6. Topología de despliegue y protección de datos

La topología aprobada requiere **ocho deployments independientes de Apps Script**, uno por cada servicio GOS. Esta independencia es un requisito de arquitectura, no una opción que se pospone hasta una futura evaluación. Cada deployment tendrá su propia URL, configuración, versión, permisos y ciclo de publicación.

El frontend tendrá un único **ServiceRouter/API Router**. Ese módulo será el único lugar que mantiene las URLs de los ocho servicios GOS y la ruta externa CATALOG. Los componentes de UI y los motores de negocio invocarán operaciones lógicas tipadas; no construirán URLs ni llamarán endpoints de Apps Script directamente. CATALOG permanecerá claramente separado como integración externa read-only.

La independencia de despliegue no significa que todos los servicios puedan escribir en todas las hojas. Se aplicarán estas reglas:

1. Cada entidad/tabla tendrá un único servicio propietario y escritor autorizado. Los demás servicios solicitarán operaciones al propietario mediante contratos definidos.
2. Un deployment no debe asumir que el `LockService.getScriptLock()` de otro proyecto protege sus escrituras. Los locks son locales al proyecto.
3. Las operaciones que afecten varias entidades o servicios deberán tener un flujo explícito, idempotencia, detección de fallos parciales y compensaciones/reconciliación. No se afirmará atomicidad distribuida ni se permitirán escrituras cruzadas concurrentes sin coordinación probada.
4. No implementar tokens, sesiones, middleware ni autorización de roles/identidad en los servidores. La UI administra roles y visibilidad según Instrucciones.md. Las limitaciones frente a llamadas directas se documentan sin presentar el frontend como protección criptográfica.
5. La configuración de cada deployment se mantendrá separada. Ningún secreto o credencial privilegiada se incluirá en el frontend; las URLs de Apps Script son configuración, no secretos ni controles de acceso.

Secuencia de migración, sin cambiar la topología final:

1. Cerrar Gate 0 y resolver la trazabilidad de estados, usuarios, permisos y consumidores.
2. Completar F-33 y establecer los contratos de esquema, IDs, relaciones y migraciones.
3. Definir los ocho contratos de servicio, propietario de cada entidad/acción, formato de errores, idempotencia y operaciones entre dominios.
4. Diseñar y probar la coordinación de operaciones multi-entidad sin depender de locks compartidos entre proyectos.
5. Preparar los ocho proyectos/deployments independientes y su configuración solo tras Gate 0/F-33; GOS-RV-040 queda resuelto por la política simple, no requiere mecanismo de autorización backend.
6. Implementar el ServiceRouter central y migrar consumidores por dominio, manteniendo compatibilidad temporal con GOS_CORE.
7. Retirar rutas heredadas solo cuando no existan consumidores y las pruebas de regresión hayan pasado.

GOS_CORE es el backend monolítico/transitorio actual, no un noveno dominio ni el destino permanente. Los ocho deployments independientes aún no se han creado ni certificado.

## 7. Inventario del estado actual contrastado con código

| Elemento | Estado observado | Dictamen |
|---|---|---|
| `Utilidades/api-config.js` | Declara AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE | Seis endpoints configurados |
| Consumidores frontend inspeccionados | main.js y portal operativo usan AUTH, CATALOG y GOS_CORE | WRITE/USERS/FEEDBACK no aparecen en las llamadas directas inspeccionadas |
| AUTH | main.js usa AUTH/login | Dependencia activa que debe migrarse a GOS-Auth |
| CATALOG | main.js usa CATALOG/getCatalogData | Mantener como única integración externa |
| GOS_CORE | 71 funciones superiores y 48 acciones en el despachador doPost | Monolito con responsabilidades mezcladas |
| Usuarios | getGpsPediaUsersSheet abre la hoja Users de GPSpedia; CRUD y contraseñas dependen de ella | Incumplimiento crítico; GOS-RV-045 |
| Consulta técnica | getTechnicalConsultation responde con lógica local/simulada según auditoría previa | No sustituye CATALOG |
| Motores frontend | agenda.js, autenticacion.js, busqueda.js, planificacion.js, reportes.js y sincronizacion.js están vacíos o son stubs; consultas.js sí contiene lógica | La extracción de lógica sigue pendiente |
| Código CATALOG local | Existe services/GPSpedia/catalog.js, con encabezado de servicio GPSpedia y configuración propia | No tratar como servicio GOS; confirmar consumidores/deployments antes de retirarlo |

El recuento de funciones/acciones es una inspección estática del HEAD auditado, no una prueba de ejecución.

### Estado real del enrutador frontend en el HEAD revalidado
- `Utilidades/api-config.js` contiene la función central `routeAction(service, action, payload)`, que hace POST JSON y permite mocks mediante `window.routeActionMock`.
- El mapa actual `API_ENDPOINTS` declara seis claves heredadas: AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE. Esto no equivale al registro de ocho servicios GOS independientes.
- En `main.js`, las llamadas inspeccionadas siguen utilizando AUTH/login, CATALOG/getCatalogData y múltiples acciones GOS_CORE. Por tanto, el frontend todavía no está migrado a GOS-Auth/GOS-Admin/GOS-Orders/GOS-Scheduler/GOS-Dispatch/GOS-Reception/GOS-Files/GOS-Reports.
- La función actual no define todavía contratos tipados/versionados por dominio, catálogo explícito de acciones, códigos de error estables ni política documentada de timeout/reintentos. Es el punto de partida, no la implementación terminada de ServiceRouter.
- No se encontraron en este HEAD ocho URLs/deployments GOS configurados ni evidencia de ocho proyectos Apps Script independientes.
- WRITE, USERS y FEEDBACK continúan declarados en el mapa, aunque no aparecieron en las llamadas directas inspeccionadas de `main.js`. No retirarlos hasta completar la búsqueda de consumidores en todo el árbol y en despliegues.
- No se ejecutaron pruebas runtime ni mediciones de latencia para esta revalidación.

## 8. Matriz de migración de acciones actuales

La asignación siguiente es preliminar y sirve para preparar contratos. No autoriza mover handlers ni cambiar endpoints antes de cerrar Gate 0 y F-33.

| Acción actual | Dominio destino |
|---|---|
| login | GOS-Auth |
| verifyPassword, changePassword | GOS-Auth |
| getUsersList, createUser, updateUser, deleteUser | GOS-Admin |
| getUserSector, updateUserSector | GOS-Admin |
| createOrder, getOrders, updateOrderStatus | GOS-Orders |
| createOT, getOTDetails, saveOTDetails | GOS-Orders / GOS-Reception según propiedad del dato |
| getClientPortalData, getVehicleHistory, archiveOldOrders | GOS-Orders |
| getAgendaConfig, lockSlot, unlockSlot | GOS-Scheduler |
| saveUnavailability, getUnavailability, getDivisionTechniciansCount | GOS-Scheduler |
| autoAssignTechnical, reassignNextJob, updateOrderTechnician | GOS-Dispatch |
| getTechnicians | GOS-Admin (perfil Tecnico); puede combinar proyección de ubicación GOS-Dispatch si se aprueba Tecnicos_Ubicacion |
| updateTechnicianLocation | GOS-Dispatch solo sobre Tecnicos_Ubicacion (propuesta pendiente); nunca escribir Tecnicos de GOS-Admin |
| getSavedLocations, saveSavedLocation, getSpecialTravelHistory | GOS-Dispatch |
| saveVehicleReception | GOS-Reception |
| saveTechnicianSignature, getTechnicianSignature, deleteTechnicianSignature, getSavedSignatures | GOS-Reception / GOS-Files |
| getOrCreateOrderFolder, generateBackup | GOS-Files |
| generateReport, getOvertimeReport, getTechnicianMetrics, updateStatistics | GOS-Reports |
| getSystemConfig, getOTConfig, updateOTConfig, initializeSystem | GOS-Config compartido; asignación de propietario por cerrar |
| sendNotification | GOS-Notifications compartido |
| getTechnicalConsultation | Retirar/sustituir por GPSpedia-ReadOnly tras validar el contrato CATALOG |
| getCatalogData | GPSpedia-ReadOnly (consulta externa) |

## 9. Dependencias y orden de ejecución

1. Cerrar Gate 0 y completar la revalidación histórica.
2. Aplicar la política simple de Instrucciones.md y resolver la migración de usuarios GOS-RV-045; no implementar RBAC de servidor.
3. Completar F-33: SchemaRegistry, IDs, relaciones, migraciones, FindOrCreate y pruebas mock.
4. Cerrar integridad OI/OT, FSM, concurrencia e idempotencia.
5. Implementar los módulos de dominio y sus contratos compartidos, sin duplicar fuentes de verdad.
6. Migrar CATALOG al adaptador read-only y retirar la simulación.
7. Validar cada dominio con pruebas unitarias, contractuales, integración y regresión.
8. Retirar endpoints heredados solo cuando la búsqueda de consumidores y las pruebas confirmen que no se utilizan.

## 10. Pruebas de aceptación para la futura separación

- Cada acción tiene un único dominio propietario y contrato de request/response versionado.
- Ningún dominio de GOS invoca AUTH, WRITE, USERS o FEEDBACK de GPSpedia.
- CATALOG no recibe ninguna escritura; pruebas con spies/mocks verifican ausencia de operaciones mutadoras.
- GOS crea/consulta/modifica usuarios exclusivamente en su propia persistencia.
- Los dominios de escritura utilizan una única política de IDs, integridad, locks e idempotencia.
- Dos operaciones simultáneas no generan doble reserva, doble OT, doble ID ni efectos secundarios repetidos.
- Los fallos parciales de OI/OT, recepción, Drive y reportes pueden detectarse y reconciliarse.
- La migración de consumidores no rompe portal, PWA, agenda, recepción, dashboard ni reportes.
- Los errores de un dominio se registran con contexto sin exponer contraseñas, tokens, datos personales o IDs de recursos externos.
- No se declara conformidad runtime hasta ejecutar pruebas reales en Apps Script.

## 11. Estado y decisiones pendientes

**Documentado en esta revisión**
- Se recupera la propuesta previa de ocho dominios GOS y un adaptador externo CATALOG.
- Se describen responsabilidades, límites, acciones actuales y estrategia de despliegue.
- Se confirma que GOS_CORE sigue siendo monolítico y que la dependencia de usuarios GPSpedia continúa presente.
- Se detecta un archivo de código CATALOG dentro del repositorio que requiere confirmar consumidores antes de retirarlo.

**No realizado**
- No se modificó código funcional.
- No se crearon ni desplegaron endpoints.
- No se migraron usuarios.
- No se cambió la configuración de API_ENDPOINTS.
- No se ejecutaron pruebas unitarias, mock, Apps Script ni runtime en Google.

**Decisiones pendientes**
- Cierre de Gate 0 y F-33.
- Aplicar GOS-RV-040 según Instrucciones.md: roles/visibilidad en frontend, sin sesión ni RBAC de servidor.
- Definir los contratos y propietarios de configuración, notificaciones y operaciones compartidas.
- Confirmar consumidores/deployments de services/GPSpedia/catalog.js antes de retirarlo.
- Aprobar la estrategia de coordinación de escrituras antes de separar despliegues.



## 12. Regla obligatoria: servicios independientes y enrutador central frontend

Esta decisión del usuario complementa y reemplaza cualquier propuesta anterior de mantener GOS_CORE como endpoint único o posponer indefinidamente la independencia física de los servicios.

### Topología requerida
- Los ocho servicios GOS-Auth, GOS-Admin, GOS-Orders, GOS-Scheduler, GOS-Dispatch, GOS-Reception, GOS-Files y GOS-Reports son servicios independientes.
- Cada servicio se administra y despliega por separado en su propio proyecto/deployment de Google Apps Script y tiene su propia URL, ciclo de versión, configuración y responsabilidad.
- El frontend consume los servicios a través de un único enrutador central (ServiceRouter/API Router).
- El enrutador central es el único módulo frontend que conoce y mantiene el mapa de URLs de Apps Script. Los módulos de interfaz llaman operaciones lógicas tipadas al enrutador, nunca construyen URLs ni llaman endpoints directamente.
- La URL de CATALOG se registra también en el enrutador, bajo un adaptador externo de solo lectura y claramente separado de las rutas GOS.
- No colocar secretos, claves privadas ni credenciales privilegiadas en el frontend. Las URLs de deployment son configuración, no secretos.

### Comunicación y latencia
- No exigir intercambio repetitivo de tokens, renovación de sesión ni autenticación redundante en cada salto entre servicios GOS.
- No agregar middleware, consultas de permisos, validación de identidad ni round-trips de seguridad en las llamadas internas o en el punto de entrada.
- Usar contratos request/response compactos, timeouts razonables, manejo explícito de errores y evitar llamadas encadenadas cuando una operación pueda resolverse en una sola llamada al servicio propietario.
- La organización de roles/permisos y acciones visibles corresponde al frontend. Los servidores no gestionan sesiones, autentican usuarios ni autorizan por rol/sector; realizan comprobaciones técnicas mínimas de payload e integridad.
- Los endpoints pueden ser invocados directamente; la interfaz no impide esa posibilidad. Esta limitación se documenta como riesgo residual aceptado por la política vigente. No introducir una capa de autenticación/autorización de servidor para compensarla.
- La política vigente no requiere contexto de identidad, sesión ni autorización de rol/sector en el backend. Mantener comprobaciones técnicas de estructura, tipos e integridad de datos, y no presentar el frontend como una barrera contra llamadas directas.

### Persistencia y coordinación
- Cada servicio es independiente en despliegue y responsabilidad, pero los datos compartidos mantienen propietario único, contratos de escritura, IDs e idempotencia.
- La independencia de despliegue no significa que cada servicio pueda escribir libremente en cualquier hoja. Se respetan los propietarios de entidades y la coordinación transaccional definida.
- Apps Script no comparte automáticamente ScriptLock entre proyectos distintos. Antes de habilitar escrituras concurrentes entre deployments se requiere un coordinador compartido real o una estrategia de escritura propietaria que evite carreras, IDs duplicados y estados parciales.
- No mantener GOS_CORE como destino permanente del frontend. Su retiro será gradual, una vez migradas y verificadas las operaciones en los ocho servicios independientes.

### Criterios de aceptación
1. Existe un único módulo central frontend que mantiene las URLs y enruta las acciones.
2. Ningún componente de UI ni motor de negocio usa URLs hardcodeadas de servicios.
3. Cada servicio tiene deployment, URL y ciclo de versión independientes.
4. Los servicios no implementan autenticación, sesión ni autorización por rol/sector; el frontend organiza roles y acciones visibles.
5. Las pruebas verifican la presentación de roles en UI y la integridad técnica de payload/datos, sin exigir autorización backend.
6. Se prueba latencia, número de round-trips, aislamiento de datos y ausencia de exposición de secretos.
7. CATALOG permanece read-only y no se mezcla con los ocho servicios GOS.
8. La persistencia compartida respeta propietario único, integridad e idempotencia.

**Estado:** regla arquitectónica aprobada por el usuario; diseño detallado y evaluación de seguridad/Apps Script pendientes. No implica que los ocho deployments ya existan.




## Política vigente de seguridad simple — H-61 / GOS-RV-040 (2026-12-02)

Instrucciones.md sustituye las propuestas históricas de contexto firmado, sesiones y autorización backend:
- El frontend organiza roles, privilegios, permisos y visibilidad de acciones.
- Los servidores no gestionan sesiones, autentican usuarios ni validan roles/sector/autorización por petición.
- GOS-Auth se limita a verificación/cambio de contraseña con hash sencillo y sin exposición de texto claro.
- No se emiten tokens, claims ni contextos firmados; no se añade middleware ni validación de identidad en gateway.
- Las llamadas directas a endpoints pueden eludir controles visuales. Se documenta como riesgo residual del modelo, sin prometer protección criptográfica ni implementar mecanismos que contradigan la política.
- Las comprobaciones técnicas mínimas de estructura, tipos e integridad de datos siguen siendo válidas.

Las decisiones anteriores de H-61/GOS-RV-040 que exigían contexto firmado, verificación local de claims o autorización por punto de entrada quedan **SUPERSEDIDAS**. GOS-RV-040 está resuelto a nivel de política; no hay implementación de seguridad backend pendiente.

## Revalidación de GOS-RV-045 — propiedad de usuarios y credenciales
- GOS-Auth será propietario exclusivo del flujo básico de credenciales con hash sencillo; no gestiona sesiones, tokens ni claims.
- GOS-Admin será propietario del CRUD de usuarios, roles, permisos y sectores; no almacena ni verifica contraseñas.
- Ningún servicio GOS usará AUTH/USERS/WRITE/FEEDBACK de GPSpedia ni leerá/escribirá la hoja Users externa después de la migración.
- Migración no destructiva y controlada; preservar IDs/relaciones/sectores. No cortar AUTH heredado ni bloquear cuentas hasta probar login de cuentas de prueba y completar el plan de transición.
- No registrar contraseñas, hashes, salts, tokens ni payloads de credenciales en Logs/Auditoria.



## 13. Propiedad única de tablas por servicio — propuesta F-33 (2026-12-01)

La matriz completa de propietarios, entidades nuevas, comandos entre dominios y reglas de coordinación está en matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md.

Regla: cada tabla tiene un único deployment escritor. GOS-Reception solicita cambios de OT a GOS-Orders; GOS-Dispatch solicita asignaciones a GOS-Orders; GOS-Scheduler administra reservas fuera de Ordenes; GOS-Reports solo escribe sus agregados; GOS-Files administra binarios/metadatos; GOS-Auth administra credenciales y GOS-Admin perfiles/roles/sectores. Auditoría, logs y notificaciones centrales quedan bajo un único escritor GOS-Admin.

La propuesta identifica entidades nuevas Credenciales, Archivos, Reservas y Eventos de recepción/checklist. La propiedad se debe traducir a SchemaRegistry y contratos versionados; no se implementa antes de Gate 0/F-33.


## 14. Migración de identidad y separación GOS-Auth/GOS-Admin (2026-12-01)

El contrato de perfiles, credenciales, sesiones y migración desde Users externo está detallado en plan_migracion_usuarios_GOS_AUTH_ADMIN_2026-12-01.md.

Regla vigente: GOS-Admin es propietario del perfil/rol/permiso/sector; GOS-Auth es propietario del flujo básico de contraseña con hash sencillo. No se emite contexto firmado ni se verifica identidad/rol en servidores. El frontend organiza la visibilidad y acciones según Instrucciones.md.

La migración se realiza por exportación controlada read-only, carga en entorno aislado, conciliación de cuentas, prueba de todos los roles y corte reversible. No se escribe ni se elimina información en GPSpedia. Usuarios local actual y Users externo no se redirigen directamente sin plan de migración.


## Addendum normativo DATA-135 — responsabilidades de seguridad (2026-12-02)
Instrucciones.md es la única fuente normativa. GOS-Auth administra únicamente el flujo básico de contraseña y hash sencillo; no emite sesiones, tokens ni claims. GOS-Admin es propietario de perfiles, roles, permisos y sectores; el frontend decide visibilidad/acciones. Ningún servicio valida sesión, identidad, rol o sector del solicitante por petición. Se permiten validaciones técnicas mínimas de estructura e integridad. Las secciones históricas que describan hash+salt obligatorio, claims firmadas o autorización en puntos de entrada quedan supersedidas. H-101 (Users externo) continúa como bloqueo de propiedad; H-102-SEC identifica checks heredados y H-102/GOS-RV-080 es consulta vehicular.


## Aclaración normativa — identidad propia de GOS y exclusión de Users GPSpedia (2026-12-03)

GOS debe operar con su propio subsistema de usuarios, sin dependencia de la hoja, servicio, autenticación ni credenciales de GPSpedia. GOS-Admin administra perfiles, altas/bajas, roles, permisos, sectores y relaciones; GOS-Auth administra credenciales y operaciones básicas de contraseña. Ambos son servicios propios de GOS y persisten exclusivamente en recursos GOS. No se crea un noveno deployment GOS-Users: la capacidad queda cubierta por Admin/Auth, salvo aprobación arquitectónica posterior.

La única integración permitida con GPSpedia es CATALOG mediante GPSpedia-ReadOnly. Se excluyen AUTH, USERS, WRITE, FEEDBACK, la hoja Users y cualquier recurso de identidad de GPSpedia.

La decisión anterior D23 que autorizaba inspección read-only de Users externo queda REVOCADA/SUPERSEDIDA por instrucción posterior del usuario. No inspeccionar, conectar, exportar, copiar, importar, sincronizar, modificar ni migrar cuentas desde GPSpedia. GOS creará sus propios usuarios mediante altas nativas; no habrá corte ni importación desde Users externo.

H-101 sigue describiendo un incumplimiento del código actual, no una autorización de acceso. Su cierre requiere eliminar los call sites externos, establecer CRUD nativos GOS-Admin/GOS-Auth, resolver fuentes locales auxiliares y probar con fixtures sintéticos. No tocar GPSpedia ni sus datos. CATALOG continúa como única integración externa.


## DIRECTIVA VIGENTE — USERS NATIVO GOS (2026-12-03)
El usuario indicó que Users externo no debe utilizarse; GOS debe tener su propio subsistema y de GPSpedia solo utilizar CATALOG. GOS-Admin administra Usuarios/perfiles/CRUD/roles/permisos/sectores; GOS-Auth administra Credenciales/autenticación. Persistencia exclusivamente GOS. No crear noveno deployment GOS-Users por inferencia. La única integración externa es GPSpedia/CATALOG read-only; no AUTH/USERS/WRITE/FEEDBACK.
La aprobación inicial D23=A para inspección read-only queda REVOCADA/SUPERSEDIDA. Prohibido conectar, inspeccionar, consultar, exportar, copiar, importar, sincronizar, modificar, borrar o migrar Users GPSpedia. Las cuentas se crearán nativamente en GOS.
H-101/GOS-RV-045 permanece abierto: retirar dependencias externas y sustituirlas por contratos GOS-Admin/GOS-Auth, incluidos lockSlot, reportes y consumidores indirectos. No tocar GPSpedia ni datos reales. Probar con fixtures sintéticos; no cerrar hasta demostrar cero dependencias externas.


## Decisión D25 — asignación temporal de sector (2026-12-03)

GOS-Admin mantiene un sector base permanente por usuario y administra asignaciones temporales a otros sectores. Cada asignación registra destino, inicio, fin y motivo; puede programarse y cerrarse anticipadamente. Durante su vigencia, el sector efectivo proyectado al frontend es el destino temporal; al terminar o cancelarse, vuelve el sector base. Se conserva historial y se prohíben intervalos superpuestos para el mismo usuario. La tabla Asignaciones_Temporales_Sector pertenece a GOS-Admin; no se crea otro deployment. La fecha final es inclusiva en la zona horaria operativa de GOS, que se precisará en contrato. Los servicios no ejecutan RBAC ni autorización por rol/sector por petición.


## Addendum DATA-169-R2 — contratos de catálogo y perfil

GOS-Admin mantiene la fuente de verdad de Sectores/Divisiones, perfiles de técnicos, Usuarios, Roles y Permisos de UI. Los IDs estables se comparten como referencias entre dominios. GOS-Dispatch consume TecnicoID/SectorID para elegibilidad y asignación; GOS-Scheduler consume SectorID para disponibilidad; GOS-Orders mantiene las referencias de técnicos/división asociadas a órdenes según el contrato de datos aprobado. Ningún consumidor crea su propio catálogo o convierte nombres visibles en identificadores.

D26 queda aprobada: Tecnicos.UsuarioID es NOT NULL + UNIQUE y referencia Usuarios.UsuarioID; toda cuenta con rol funcional Tecnico corresponde a exactamente un perfil Tecnicos y viceversa. D25 usa TecnicoID como sujeto/FK y anti-solapamiento; SectorBaseID pertenece al perfil Tecnico en GOS-Admin. D27 establece un RoleID escalar por cuenta y frontend configurable, sin RBAC por petición. Tecnicos es propiedad de GOS-Admin; GOS-Dispatch consume TecnicoID/SectorID. La separación de Lat/Lng/UltimaAct en Tecnicos_Ubicacion bajo GOS-Dispatch es propuesta pendiente de aprobación y no autoriza doble escritura.


## Addendum DATA-169-R2 — cierre de identidad y límites de Tecnicos (2026-12-07)
- GOS-Admin es el único owner de Usuarios, Tecnicos (identidad/perfil), Roles, Permisos UI, Sectores y asignaciones temporales.
- GOS-Dispatch consume TecnicoID/SectorID; no mantiene copia del catálogo de técnicos ni escribe Tecnicos.
- La acción getTechnicians obtiene perfil de Admin; una proyección de ubicación separada solo podrá agregarse si se aprueba Tecnicos_Ubicacion. updateTechnicianLocation no debe mutar la entidad Tecnicos de Admin.
- Tecnicos_Ubicacion (TecnicoID, Lat, Lng, UltimaAct) es candidata de GOS-Dispatch por su naturaleza operativa/de alta frecuencia; su creación y ownership requieren aprobación explícita antes de DATA-170. Hasta entonces no hay segundo escritor ni tabla nueva.
- D26: relación Técnico↔Cuenta GOS 1:1, UsuarioID obligatorio/único; D25: asignaciones temporales por TecnicoID; D27: RoleID escalar y UI dinámica. El backend no revalida roles/permisos por petición.
