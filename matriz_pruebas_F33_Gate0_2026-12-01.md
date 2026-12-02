# Matriz de pruebas y contratos previos a F-33 — Gate 0 (2026-12-01)

## Alcance y criterio
Esta matriz convierte el diseño de F-33 en verificaciones aisladas reproducibles antes de habilitar inicialización real. No certifica Apps Script/Sheets/Drive en producción. Los test deben ejecutarse sobre mocks y recursos aislados, sin tocar datos reales.

## Paquetes de pruebas propuestos

| ID | Subsistema | Caso | Resultado esperado | Bloqueo |
|---|---|---|---|---|
| F33-SCH-01 | SchemaRegistry | Validar todas las definiciones antes de ejecutar escrituras | Rechazo global ante esquema incompleto/invalidado; reporte de errores | Sí |
| F33-SCH-02 | Encabezados | Vacíos, duplicados exactos, duplicados tras normalización, orden cambiado | Normalización consistente; colisión explícita; no borrar/reordenar datos | Sí |
| F33-SCH-03 | ID | ID ausente, duplicado, colisión, ID estable tras ordenar | ID único, estable, no ligado al número de fila | Sí |
| F33-SCH-04 | Relaciones | FK válida, huérfana, nulable, cardinalidad incorrecta | Validación conforme al contrato; errores claros | Sí |
| F33-SCH-05 | Idempotencia | 1ª, 2ª y 3ª ejecución | No duplicar hoja, columnas, filtro, ID, semilla ni relación; reparación no destructiva | Sí |
| F33-SCH-06 | Compatibilidad | Consumidores con índice fijo y header-map | Enumerar y migrar/aislar cada consumidor; pruebas de regresión | Sí |
| F33-SCH-07 | Estilo/filtro | Encabezado, filtro, rango, reparación | Estilo uniforme; filtro correcto; reparación no altera datos | Sí |
| F33-SCH-08 | Bootstrap | CONFIGURACIÓN vacía, parcial, con entradas | Inicialización completa; defaults no duplicados; bootstrap no omitido | Sí |
| F33-SCH-09 | Seeds | Semillas, valores ya existentes, interrupción | Seeds controladas por ID/clave; sin repetición ni sobrescritura indebida | Sí |
| F33-DRV-01 | Drive initializer | Raíz y subcarpetas vacías | Crear jerarquía declarada dentro del destino oficial GOS | Sí |
| F33-DRV-02 | Drive initializer | Segunda ejecución / carpetas existentes | Reutilizar carpetas; no duplicar | Sí |
| F33-DRV-03 | Drive initializer | Destino inválido/override | Abort seguro; nunca fallback a CATALOG/otro destino | Sí |
| F33-DRV-04 | Drive initializer | Falla intermedia y reintento | Registrar fase; reintentar sin duplicar ni ocultar error | Sí |
| F33-DRV-05 | Drive initializer | Permisos / destino no accesible | Fallo explícito antes de writes parciales cuando sea posible | Sí |
| F33-BKP-01 | BackupManager | Cobertura de esquema y archivos permitidos | Inventario explícito y verificable; sin recursos CATALOG | Sí |
| F33-BKP-02 | BackupManager | Backup incompleto, checksum y restauración | Detectar incompletitud; demostrar restauración aislada | Sí |
| F33-BKP-03 | BackupManager | Error de escritura y retry | Reporte no engañoso; recuperación trazable | Sí |
| F33-LOCK-01 | Lock | Lock externo/timeout | No ejecutar escritura; devolver error claro | Sí |
| F33-LOCK-02 | Lock | Excepción en proceso | Liberar lock adquirido en finally | Sí |
| F33-LOCK-03 | Lock | Inicializador invocado desde doPost ya bloqueado | Evitar lock anidado/deadlock; contrato de lock documentado | Sí |
| F33-LOCK-04 | Lock | Dos inicializaciones concurrentes | Una estructura final; no duplicados ni IDs/semillas duplicadas | Sí |
| F33-REC-01 | Recuperación | Fallo tras crear parte de la estructura | Estado reconocible, reanudable; nunca éxito parcial ficticio | Sí |
| F33-REC-02 | Recuperación | Reintento y diagnóstico | Reparar/reanudar con log; no borrar datos de usuario | Sí |
| F33-INT-01 | Integridad | Tablas/columnas declaradas vs consumidores | 100% de contratos/consumidores identificados y mapeados | Sí |
| F33-INT-02 | Integridad | Datos no esperados/hoja ajena | No borrar ni modificar hoja ajena; acción explícita de excepción | Sí |

## Contratos aún por resolver
- Registro completo de tablas y columnas canónicas; su procedencia y consumidores.
- Convención única para IDs y claves únicas, con estrategia de colisión y no reutilización.
- Relaciones, cardinalidades, nullable, acciones de borrado/archivo y reconciliación.
- Definición de CONFIGURACIÓN y semillas, incluidas reglas que hoy viven en código.
- Destino oficial efectivo de Drive y estrategia BackupManager/restore.
- API de inicialización para no adquirir lock anidado con doPost.
- Mapa de consumidores posicionales y plan de transición.
- Contexto de bootstrap sin conexión real: mocks y tests; prueba Apps Script posterior.

## Gate de liberación
F-33 no se libera hasta que: (1) inventario y contratos estén completos; (2) todos los tests aislados pasen; (3) pruebas de rollback/restauración pasen; (4) code review y comparación con respaldo concluyan; (5) pruebas runtime en Apps Script se ejecuten con destino verificado y autorización; (6) ningún test escriba en CATALOG ni recurso ajeno. Los puntos 1–5 no se consideran satisfechos por esta matriz.


## Ampliación derivada del inventario consolidado de 28 tablas (2026-12-01)

| ID | Subsistema | Caso | Resultado esperado | Bloqueo |
|---|---|---|---|---|
| F33-SCH-10 | Conteo/esquema | Conciliar 17 definiciones de initializeSystem, 24 nombres literales, 13 coincidencias y unión de 28 | Inventario validado sin omisiones ni doble conteo | Sí |
| F33-SCH-11 | ID por tabla | Verificar las 12 tablas sin ID propio/headers y las tablas con ID semánticamente inválido | Cada tabla tiene ID estable propio o una excepción justificada y clave natural única | Sí |
| F33-SCH-12 | Eventos | Repetir Log_Rendimiento e Historial_Estados con el mismo OI/hito | Cada evento obtiene ID propio e idempotency key; no se duplica | Sí |
| F33-SCH-13 | Usuarios | Comparar Usuarios local sin headers con Users externo y Usuarios_Sectores | Una única fuente GOS y esquema definido; no fallback silencioso a usuario/sector por defecto | Sí |
| F33-SCH-14 | Archivo | Inicializar Ordenes_Archivo vacía y archivar/reintentar la misma OI | Encabezados canónicos; archivado idempotente y reversible; no borrar origen hasta verificar copia | Sí |
| F33-REL-01 | Relaciones OI/OT | Crear OI, OT, recepción, eventos y archivo | FK/cardinalidad correctas; no OT duplicada; recepción/historial enlazados por IDs | Sí |
| F33-REL-02 | Catálogos | Usar estados, roles, sectores, tipos, servicios, prioridades y turnos | Referencias a IDs/keys válidas; rechazar valores huérfanos | Sí |
| F33-REL-03 | Personas | Relacionar técnico, cliente, usuario, firma y sector | IDs estables; no usar nombres libres como FK | Sí |
| F33-BKP-04 | BackupManager | Comparar lista de respaldo contra las 28 tablas/recursos aprobados | Cobertura completa o exclusiones justificadas; fallos parciales hacen fallar el resultado global | Sí |
| F33-SEED-02 | Seeds | Inicializar Usuarios_Sectores y catálogos con datos vacíos | No crear usuarios/relaciones de demostración; seeds solo de catálogos aprobados | Sí |
| F33-API-01 | Acciones sin consumidor UI | Invocar mocks de las doce acciones sin consumidor frontend localizado | Cada acción tiene propietario, permiso y contrato; mutaciones denegadas sin actor válido | Sí |
| F33-API-02 | Triggers | Simular trigger autorizado y ausencia de trigger | Automatismos no dependen de lecturas de usuario; ejecución programada idempotente y auditable | Sí |



## Compatibilidad de índices físicos y semillas (2026-12-01)

| ID | Subsistema | Caso | Resultado esperado | Bloqueo |
|---|---|---|---|---|
| F33-COMP-01 | Users externo | Cambiar orden/ausencia de columnas A:H | Validar contrato y migración reversible; sin índices implícitos | Sí |
| F33-COMP-02 | Ordenes_Trabajo | Mover OI_ID de columna B | Dedupe y vínculo siguen por nombre/ID; sin OT duplicada | Sí |
| F33-COMP-03 | Historial_Estados | Reordenar columnas A-E | Horas extra/retrasos leen campos canónicos, no posición | Sí |
| F33-COMP-04 | Tecnicos | Reordenar Nombre/Sector | Reasignación no selecciona técnico incorrecto | Sí |
| F33-COMP-05 | Configuracion/Firmas/Usuarios_Sectores | Reordenar Clave/Valor, Técnico/Firma y Estado | No mutar columnas equivocadas; error de esquema explícito | Sí |
| F33-SEED-03 | Seeds | Configuracion parcialmente poblada y otras hojas ausentes | Bootstrap completa de forma idempotente sin seeds de usuarios demo | Sí |
| F33-SEED-04 | Seeds | Repetir con catálogo parcialmente poblado | Insertar solo claves faltantes, no duplicar ni sobrescribir | Sí |



## Migración de usuarios/credenciales y sesión firmada (2026-12-01)

| ID | Subsistema | Caso | Resultado esperado | Bloqueo |
|---|---|---|---|---|
| F33-AUTH-01 | Usuarios | username duplicado tras normalización | Rechazo de carga; sin sobreescritura | Sí |
| F33-AUTH-02 | Usuarios_Sectores | usuario sin sector/sector desconocido | Error de conciliación; no asignar división predeterminada | Sí |
| F33-AUTH-03 | Credenciales | hash SHA-256 legacy, texto plano y formato desconocido | Rehash seguro solo tras verificación; plaintext/unknown requiere reset | Sí |
| F33-AUTH-04 | KDF | salt individual, hash, verificación y rendimiento Apps Script | KDF versionada aprobada; nunca SHA-256 simple ni texto plano | Sí |
| F33-AUTH-05 | Sesión | firma alterada, expirada, audience errónea o claims faltantes | Denegar localmente sin consultar GOS-Auth | Sí |
| F33-AUTH-06 | RBAC | actor/rol/sector falsificado en payload | Ignorar autoridad del payload; permiso derivado de claims verificados | Sí |
| F33-AUTH-07 | Migración | rollback de cuentas y perfiles | Cero pérdida; fuente GPSpedia sin escrituras | Sí |
| F33-AUTH-08 | Frontend | localStorage manipulado/sesión expirada | No mostrar sesión como autenticada; limpiar y pedir login | Sí |
| F33-AUTH-09 | Privacidad | logs contienen password/hash/salt/token | Ningún secreto ni credencial en auditoría/logs | Sí |



## Revisión de F33-API-01 — acciones sin consumidor frontend (2026-12-01)

La búsqueda estática de las doce acciones sin llamada literal en el frontend se documenta en `auditoria_acciones_sin_consumidor_GOS_F33_2026-12-01.md`. El resultado no permite inferir que no existan consumidores externos ni justifica retirar endpoints.

**Ajuste normativo de aceptación:** esta matriz conserva el objetivo de identificar propietario, contrato, consumidores y efectos de cada acción. Se reemplaza el criterio anterior que exigía denegar mutaciones por ausencia de actor/sesión: la política vigente de `Instrucciones.md` no exige autenticación, sesión, RBAC ni autorización por petición en el servidor. Las pruebas se enfocarán en estructura/tipos de payload, columnas/esquema, propiedad de escritura, integridad, idempotencia, errores y ausencia de escrituras accidentales. No agregar llamadas de autenticación ni validaciones de usuario/rol.

Clasificación estática observada:
- Escritura/comando explícito: `updateOTConfig`, `deleteTechnicianSignature`, `generateBackup`, `initializeSystem`, `updateStatistics`, `archiveOldOrders`, `updateUserSector`.
- Consulta nominal con bootstrap/escrituras indirectas: `getAgendaConfig`.
- Lecturas que pueden crear hojas ausentes por FindOrCreate: `getOTDetails`, `getSavedSignatures`, `getSpecialTravelHistory`.
- Cálculo sin persistencia en el handler: `getTechnicalConsultation`; la implementación actual deriva capacidades del payload y no consulta CATALOG.

**Pendiente:** verificar consumidores/deployments externos y resolver contratos/propietarios antes de retirar o migrar cualquier acción. Gate 0/F-33 sigue BLOQUEADO.


---

## Revalidación Gate 0/F-33 — DATA-34 a DATA-39 (2026-12-01)

### Casos AUTH supersedidos por política vigente
F33-AUTH-04 (KDF/salt obligatorio), F33-AUTH-05 (sesión firmada/claims), F33-AUTH-06 (RBAC backend) y F33-AUTH-08 (localStorage como sesión de servidor) quedan **SUPERSEDIDOS POR POLÍTICA VIGENTE 2026-12-01**. No implementarlos ni mantenerlos como bloqueos.

F33-AUTH-03 se reemplaza por hash sencillo SHA-256, sin contraseñas en claro; las cuentas heredadas en texto plano/desconocidas requieren cambio de contraseña antes del corte. Retirar fallback plaintext tras migración. F33-AUTH-01, 02, 07 y 09 permanecen válidos.

### Criterios nuevos
| ID | Subsistema | Caso | Resultado esperado | Bloqueo |
|---|---|---|---|---|
| F33-SCH-14 | Database read-only | getTableValues/getColHeaders en hoja inexistente | No crear hoja; devolver RESOURCE_NOT_FOUND/SCHEMA_INVALID | Sí |
| F33-DRV-06 | Raíz Drive | BackupStorageDestination y creación de carpeta | Raíz oficial estructural; ignorar RootFolderId operativo y overrides no aprobados | Sí |
| F33-API-03 | ServiceRouter | Separación GOS/Legacy | GOS_AUTH login, GOS_ADMIN CRUD, CATALOG read-only; Legacy conserva router | Sí |
| F33-USR-01 | Usuarios | Users externo + Usuarios local + Usuarios_Sectores | Una fuente GOS con IDs/FKs y migración reversible | Sí |
| F33-SEC-01 | Harness | Ausencia de sesión/middleware | Etiquetar como conformidad de política | No — D39 completado |

### Evidencia
- DATA-34: fronteras Sheets/Drive y rutas API auditadas; sin Google runtime.
- DATA-35: dos pruebas mock confirmaron creación de hojas desde Database read wrappers; CI 85/85.
- DATA-36: diseño de usuarios reconciliado; sin migración real.
- DATA-37: dos pruebas mock confirmaron overrides Drive; CI 87/87; raíz oficial sin verificar.
- DATA-38: routers GOS/Legacy diferenciados; endpoints intactos.
- DATA-39: dos títulos de test corregidos; CI 87/87.

**Gate 0/F-33 sigue BLOQUEADO.** Ver `revalidacion_gate0_F33_GOS_DATA40_2026-12-01.md`.


## Evidencia de caracterización — DATA-100 (2026-12-02)
- F33-BKP-01/02: test `tests/gos/data100-backup-partial-read-failure-success-runtime.test.js` preparado para caracterizar fallo de lectura por tabla. BackupManager puede guardar un snapshot parcial y devolver success; la prueba verifica omisión de Ordenes, nueve tablas restantes, warning y preservación de datos.
- Estado: caracterización pendiente de CI; no satisface aceptación F-33 ni aprueba cobertura/checksum/restauración. Destino real no utilizado.


## Evidencia de caracterización — DATA-101 (2026-12-02)
- F33-BKP-03 / F33-DRV-03 / F33-DRV-05: test `tests/gos/data101-backup-destination-failure-runtime.test.js` preparado para simular inaccesibilidad del destino oficial. Verifica error explícito, sin fallback ni carpeta alternativa, y registro de diagnóstico.
- Estado: caracterización pendiente de CI; no acredita permisos ni despliegue real. Beta continúa bloqueada.


## Evidencia de caracterización — DATA-102 (2026-12-02)
- F33-SCH-14 / F33-REC-01/02: `tests/gos/data102-archive-retry-duplicates-runtime.test.js` preparado para fallo entre copia y eliminación de una OI. El reintento vuelve a copiar y deja duplicado en Ordenes_Archivo.
- Estado: caracterización pendiente de CI; no valida esquema, ID propio, idempotencia ni restauración; F-33 sigue bloqueado.


## Evidencia de caracterización — DATA-103 (2026-12-02)
- F33-SCH-11 / F33-REL-03: `tests/gos/data103-client-create-without-stable-id-runtime.test.js` prepara dos altas sintéticas del mismo cliente y verifica encabezados sin ID y filas de negocio repetidas.
- Estado: caracterización pendiente de CI; no define PK/UK/FK ni convierte RTN en clave única. F-33 sigue bloqueado.


## Evidencia de caracterización — DATA-104 (2026-12-02)
- F33-SCH-11/SCH-12: `tests/gos/data104-notification-retry-duplicates-runtime.test.js` prepara dos solicitudes sintéticas iguales y verifica dos filas equivalentes en Notificaciones sin ID/operationId.
- Estado: caracterización pendiente de CI; no define deduplicación, ownership ni clave de evento. F-33 sigue bloqueado.


## Evidencia de caracterización — DATA-105 (2026-12-02)
- F33-SCH-11/F33-REL-03: `tests/gos/data105-technician-signature-name-collision-runtime.test.js` prepara dos firmas sintéticas con mismo nombre normalizado y verifica que se sobrescribe la primera por ausencia de ID/FK.
- Estado: caracterización pendiente de CI; no se infiere homónimo real ni se aprueba clave por nombre. F-33 sigue bloqueado.


## Evidencia de caracterización — DATA-106 (2026-12-02)
- Prueba `tests/gos/data106-statistics-key-omits-zone-service-runtime.test.js`: dos mediciones con igual Marca/Modelo/Técnico/Tipo Trabajo y Zona/Servicio distintos se consolidan en una fila; promedio 75 y atributos de primera fila retenidos.
- Estado: caracterización pendiente de CI; no define la granularidad aprobada ni cambia el esquema.


## Evidencia de caracterización — DATA-107 (2026-12-02)
- F33-SCH-11: `tests/gos/data107-audit-log-event-id-runtime.test.js` verifica que Auditoria/Logs se inicializan sin ID de evento y que logToSheet usa el actor fijo SISTEMA.
- Estado: caracterización pendiente de CI; no define identidad de actor ni política de retención. No introduce autorización de servidor.


## Evidencia de caracterización — DATA-108 (2026-12-02)
- F33-SCH-02/03/11: `tests/gos/data108-duplicate-config-counter-key-runtime.test.js` prepara dos claves Counter_<prefix> iguales y verifica que getNextId incrementa solo la primera sin informar duplicidad.
- Estado: caracterización pendiente de CI; no define convención ni reparación de IDs. F-33 sigue bloqueado.


## Evidencia de caracterización — DATA-109 (2026-12-02)
- F33-SCH-11/F33-REL-03: `tests/gos/data109-user-sector-duplicate-mapping-runtime.test.js` prepara dos mapeos activos del mismo username normalizado; update/lookup operan sobre primera coincidencia.
- Estado: caracterización pendiente de CI; no define cardinalidad ni sector primario. F-33 sigue bloqueado.


## Evidencia de caracterización — DATA-110 (2026-12-02)
- F33-SEED-02/03: `tests/gos/data110-bootstrap-seeds-demo-user-sector-runtime.test.js` confirma que bootstrap vacío agrega tres mapeos de usuarios de demostración y que segunda ejecución no duplica.
- Estado: caracterización pendiente de CI; la idempotencia no satisface el requisito de no sembrar personas. No modifica código.


## Evidencia de caracterización — DATA-111 (2026-12-02)
- F33-SEED-03/04: `tests/gos/data111-partial-catalog-seeds-not-repaired-runtime.test.js` verifica que bootstrap con Estados parcialmente poblada devuelve success y no agrega claves faltantes.
- Estado: caracterización pendiente de CI; no modifica initializer ni aprueba la no reparación.


## Evidencia de caracterización — DATA-112 (2026-12-02)
- F33-DRV-04/F33-REC-01/02: `tests/gos/data112-drive-order-folder-partial-retry-runtime.test.js` inyecta fallo en PDF; reintento reutiliza folder parcial y devuelve success sin completar subcarpetas.
- Estado: caracterización pendiente de CI; no se modifica Drive ni se aprueba recuperación.


## Evidencia de caracterización — DATA-113 (2026-12-02)
- F33-DRV-06: `tests/gos/data113-drive-root-override-divergence-runtime.test.js` prepara raíz operativa DRIVE_ALT y raíz estructural DRIVE_TEST; carpeta de orden y backup se crean en destinos distintos.
- Estado: caracterización pendiente de CI; no modifica configuración ni mueve archivos. F-33 sigue bloqueado.


## Evidencia de caracterización — DATA-114 (2026-12-02)
- F33-LOCK-03: `tests/gos/data114-bootstrap-inside-doPost-single-lock-runtime.test.js` verifica que getSystemConfig inicia bootstrap bajo un único ScriptLock de doPost y que finally lo libera.
- Estado: caracterización pendiente de CI; no acredita concurrencia real ni lock distribuido entre servicios.


## Evidencia de caracterización — DATA-115 (2026-12-02)
- F33-SCH-13/F33-AUTH-02: `tests/gos/data115-unknown-user-default-sector-runtime.test.js` verifica que un username inexistente, sin mapeo ni técnico, recibe status success y San Pedro Sula por defecto.
- Estado: caracterización pendiente de CI; no implementa autenticación ni cambia el contrato.


## Estado CI consolidado DATA-97..115 (2026-12-02)
- DATA-97 176/176; DATA-98 178/178; DATA-99 178/178; DATA-100/101 180/180; DATA-102 181/181; DATA-103 182/182; DATA-104/105 184/184; DATA-106 185/185; DATA-107 186/186; DATA-108 187/187; DATA-109 188/188; DATA-110 189/189; DATA-111 190/190; DATA-112 191/191; DATA-113 192/192; DATA-114 193/193; DATA-115 194/194. Todos los workflows de corrección SUCCESS, 0 fail, 0 skipped.
- Las pruebas DATA-98..115 caracterizan riesgos actuales. No se considera que F-33 esté superado ni que las soluciones productivas estén implementadas.


## Evidencia de caracterización — DATA-116 (2026-12-02)
- F33-COMP-03: `tests/gos/data116-overtime-report-history-header-reorder-runtime.test.js` verifica que getOvertimeReport produce 1 hora extra con encabezados canónicos y lista vacía al reordenar los mismos campos.
- Estado: caracterización pendiente de CI; no modifica handler ni resuelve DATA-96.


## Evidencia de caracterización — DATA-117 (2026-12-02)
- F33-COMP-05/F33-REL-03: `tests/gos/data117-technician-signature-header-reorder-runtime.test.js` verifica que reordenar Firma/Tecnico provoca append en vez de update por acceso posicional.
- Estado: caracterización pendiente de CI; no modifica handler ni define ID técnico.


## Evidencia de caracterización — DATA-118 (2026-12-02)
- F33-COMP-04: `tests/gos/data118-technician-reassignment-header-reorder-runtime.test.js` valida lectura de técnicos y reasignación por encabezado con columnas reordenadas.
- Estado: prueba de conformidad pendiente de CI; no cubre asignación automática ni relación por ID.


## Evidencia de caracterización — DATA-119 (2026-12-02)
- F33-COMP-02/F33-REL-01: `tests/gos/data119-create-ot-oi-id-header-reorder-runtime.test.js` compara la deduplicación OI–OT con OI_ID en B y reordenado a C.
- Resultado esperado de caracterización: el orden canónico recupera la OT existente; el orden reordenado provoca append duplicado por lectura posicional.
- Estado: CI pendiente; no modifica handler ni define el contrato final de cardinalidad/IDs.


## Cierre de evidencia — DATA-119 (2026-12-02)
- F33-COMP-02/F33-REL-01: CI 46869232042 SUCCESS, 198/198 PASS. Code Review manual y comparación aprobados.
- Resultado: dependencia posicional de handleCreateOT caracterizada; no corregida. Gate 0 permanece bloqueado.

## Evidencia de caracterización — DATA-120 (2026-12-02)
- F33-COMP-01: test mock para getUserRole/handleGetUsersList ante encabezados Users reordenados y campo de privilegios ausente.
- Usa exclusivamente el Spreadsheet externo sintético del harness y solo lectura; no implica migración ni escritura en GPSpedia.
- Estado: CI pendiente; H-101 y propiedad de Usuarios siguen bloqueando cambios productivos.


## Cierre de evidencia — DATA-120 (2026-12-02)
- F33-COMP-01: CI 46869608357 SUCCESS, 199/199 PASS. Code Review manual y comparación aprobados.
- Resultado parcial: lectores Users externos dependen de índices físicos; no se migra ni modifica GPSpedia. H-101 sigue abierto.

## Evidencia de caracterización — DATA-121 (2026-12-02)
- F33-COMP-05/F33-REL-03: test mock de lectura, listado y eliminación de Firmas_Tecnicos con encabezados canónicos y reordenados.
- Complementa DATA-117 (guardado); no define ID/FK de técnico ni autoriza corrección productiva.
- Estado: CI pendiente; Gate 0 continúa bloqueado.


## Cierre de evidencia — DATA-121 (2026-12-02)
- F33-COMP-05: CI 46869883353 SUCCESS, 200/200 PASS. Code Review manual y comparación aprobados.
- Lectura/listado/eliminación de firmas caracterizados junto con DATA-117 (guardado); no corregidos.

## Evidencia de caracterización — DATA-122 (2026-12-02)
- F33-COMP-05: test mock para handleGetOTConfig/handleUpdateOTConfig con Clave/Valor canónicos e invertidos.
- Estado: CI pendiente; no corrige handlers ni cierra el requisito completo de Configuracion.


## Cierre de evidencia — DATA-122 (2026-12-02)
- F33-COMP-05: CI 46870107569 SUCCESS, 201/201 PASS. Code Review manual y comparación aprobados.
- Configuración OT caracterizada parcialmente; no se cierra la compatibilidad completa de Configuracion.

## Evidencia de caracterización — DATA-123 (2026-12-02)
- F33-COMP-01: test mock para handleUpdateUser ante encabezados Users canónicos/reordenados; comprueba campos sobrescritos por escrituras físicas B:G.
- Usa Spreadsheet externo sintético; no modifica GPSpedia. H-101 sigue bloqueando migración/cambio productivo.
- Estado: CI pendiente.


## Cierre de evidencia — DATA-123 (2026-12-02)
- F33-COMP-01: CI 46870414828 SUCCESS, 202/202 PASS. Code Review manual y comparación aprobados.
- Escritura posicional de updateUser caracterizada en Users sintética; no se modifica GPSpedia.

## Evidencia de caracterización — DATA-124 (2026-12-02)
- F33-COMP-01: test mock para handleDeleteUser/handleVerifyPassword con username/password canónicos y reordenados.
- Solo Spreadsheet externo sintético; no se escribe en GPSpedia. H-101 sigue bloqueando migración.
- Estado: CI pendiente.


## Cierre de evidencia — DATA-124 (2026-12-02)
- F33-COMP-01: CI 46870653442 SUCCESS, 203/203 PASS. Code Review manual y comparación aprobados.
- Delete/verify Users caracterizados con hoja sintética; no se modifica GPSpedia.

## Evidencia de caracterización — DATA-125 (2026-12-02)
- F33-COMP-01: test mock de handleCreateUser ante duplicado y encabezados A:H reordenados.
- Caracteriza que la comprobación row[1] no detecta el usuario si B deja de ser username y el append fijo desalinearía campos.
- Estado: CI pendiente; H-101 bloquea cambios productivos.


## DATA-125-R1 — ajuste de calidad de prueba (2026-12-02)
- Code Review identificó una aserción tautológica en DATA-125; se reemplaza por comprobaciones del hash no vacío y distinto de la contraseña.
- La prueba no se considera aprobada hasta nuevo CI y Code Review.


## DATA-125-R1 — corrección de aserción (2026-12-02)
- Se sustituyó comparación tautológica por comprobaciones de hash no vacío y distinto de la contraseña.
- CI del commit corregido pendiente; no cerrar DATA-125 antes de su resultado.

## Evidencia de caracterización — DATA-126 (2026-12-02)
- F33-COMP-01: test mock para handleChangePassword con username/password en orden canónico y reordenado.
- Estado: CI pendiente; sin escritura en GPSpedia real.


## Cierre de evidencia — DATA-125-R1 (2026-12-02)
- CI 46871073191 SUCCESS, 204/204 PASS; aserción corregida y Code Review final aprobado.

## Cierre de evidencia — DATA-126 (2026-12-02)
- F33-COMP-01: CI 46871283251 SUCCESS, 205/205 PASS; Code Review y comparación aprobados.

## Evidencia de caracterización — DATA-127 (2026-12-02)
- F33-COMP-04: test mock de handleReassignNextJob ante columnas Nombre/Sector canónicas y reordenadas.
- Complementa DATA-118 (listado y reasignación directa); no cubre producción ni IDs/FK.
- Estado: CI pendiente.


## Cierre de evidencia — DATA-127 (2026-12-02)
- F33-COMP-04: CI 46871596395 SUCCESS, 206/206 PASS; Code Review y comparación aprobados.
- Reasignación automática handleReassignNextJob caracterizada; handleLunchAndRescheduling permanece pendiente.

## Evidencia de caracterización — DATA-128 (2026-12-02)
- F33-COMP-04: test mock de handleLunchAndRescheduling ante columnas Nombre/Sector canónicas y reordenadas.
- Estado: CI pendiente; no modifica producción.


## Cierre de evidencia — DATA-128 (2026-12-02)
- F33-COMP-04: CI 46871905791 SUCCESS, 207/207 PASS; Code Review y comparación aprobados.
- handleReassignNextJob y handleLunchAndRescheduling caracterizados en rutas separadas.

## Evidencia de caracterización — DATA-129 (2026-12-02)
- F33-COMP-03: test mock de checkAndUpdateJobDelays ante Historial_Estados canónico/reordenado.
- Estado: CI pendiente; no cambia handlers productivos.


## Cierre de evidencia — DATA-129 (2026-12-02)
- F33-COMP-03: CI 46872185842 SUCCESS, 208/208 PASS; Code Review y comparación aprobados.
- checkAndUpdateJobDelays caracterizado con historial reordenado; no corregido.

## Nueva compatibilidad F33-COMP-06 — Reporte_Horas_Extras
| ID | Subsistema | Caso | Resultado esperado | Bloqueo |
|---|---|---|---|---|
| F33-COMP-06 | Reporte_Horas_Extras | Reordenar Mes/Técnico/Horas Extras/Fecha Generación | Dedupe y actualización por encabezado; sin reportes mensuales duplicados | Sí |

## Evidencia de caracterización — DATA-130 (2026-12-02)
- F33-COMP-06: test mock de handleGetOvertimeReport con Mes en A y desplazado a B.
- Estado: CI pendiente; no modifica producción.


## Cierre de evidencia — DATA-130 (2026-12-02)
- F33-COMP-06: CI 46872430161 SUCCESS, 209/209 PASS; Code Review y comparación aprobados.
- Dedupe mensual caracterizado ante Mes reordenado.

## Evidencia de caracterización — DATA-131 (2026-12-02)
- F33-COMP-05: test mock de handleCreateOT con Clave/Valor de Configuracion canónicos e invertidos.
- Caracteriza lectura del default 1000 y append de contador duplicado cuando el contador real 2400 está en columnas reordenadas.
- Estado: CI pendiente.


## Cierre de evidencia — DATA-131 (2026-12-02)
- F33-COMP-05: CI 46872650126 SUCCESS, 210/210 PASS; Code Review y comparación aprobados.
- handleCreateOT caracterizado con Configuracion canónica/reordenada; no corregido.

## Estado general de compatibilidad (2026-12-02)
- DATA-116/129 caracterizan lectores de Historial_Estados; DATA-119 caracteriza vínculo OI–OT; DATA-117/121 firmas; DATA-118/127/128 técnicos; DATA-120/123/124/125/126 Users; DATA-122/131 Configuracion OT; DATA-130 Reporte_Horas_Extras.
- Todas estas pruebas son evidencia mock, no certificación de Apps Script real ni cierre integral de F-33.
- F33-COMP-01 parcial; F33-COMP-02..05 caracterizados en consumidores concretos; F33-COMP-06 añadido. Faltan auditoría integral de todos los consumidores, contratos aprobados y migración.


## Reconciliación normativa — DATA-132 (2026-12-02)
- H-101: dependencia Users externa y escrituras CRUD confirmadas; bloqueo válido para independencia/migración GOS.
- H-102: no agregar autenticación/tokens/RBAC backend, supersedido por Instrucciones.md. Los role lookups existentes son legado no conforme y deben retirarse dentro de migración aprobada.
- DATA-120..126 son caracterizaciones mock de Users; no autorizan acceso real ni migración.
- Gate 0/F-33 sigue bloqueado; esquema/ownership y plan reversible de cuentas pendientes.


## Cierre de evidencia — DATA-132 (2026-12-02)
- CI 46875181620 SUCCESS, 213/213 PASS; Code Review y comparación aprobados.
- H-101 sigue bloqueador por dependencia Users externa y escrituras desde GOS.
- H-102: autenticación/tokens/RBAC de servidor no es requisito vigente; role lookups heredados son no conformidad a retirar en migración aprobada.
- No se libera Gate 0/F-33 ni se autoriza Beta.


## Evidencia de caracterización — DATA-133 (2026-12-02)
- F33-COMP-01: handleDeleteUser desactiva Usuarios_Sectores por índices físicos [0]/columna 3.
- El test compara esquema canónico y Usuario desplazado; el caso reordenado deja relación activa tras eliminar la fila Users.
- Estado: CI pendiente; no modifica producción.


## Cierre de evidencia — DATA-133 (2026-12-02)
- F33-COMP-01: CI 46875878668 SUCCESS, 214/214 PASS; Code Review y comparación aprobados.
- handleDeleteUser caracterizado con Usuario-Sector canónico/reordenado; no corregido.
- H-101 y Gate 0/F-33 continúan bloqueados.


## Evidencia de compatibilidad — DATA-134 (2026-12-02)
- F33-COMP-01: handleGetUserSector y handleUpdateUserSector utilizan encabezados Usuario/Sector/Estado.
- Test positivo canónico/reordenado; debe confirmar lookup y update sin append duplicado.
- Estado: CI pendiente.


## Cierre de evidencia — DATA-134 (2026-12-02)
- F33-COMP-01: CI 46876324658 SUCCESS, 215/215 PASS; Code Review y comparación aprobados.
- Lookup/update Usuario-Sector compatibles con encabezados reordenados.
- Delete sigue siendo consumidor posicional (DATA-133); H-101/Gate 0 siguen bloqueados.


## Reconciliación documental — DATA-135 (2026-12-02)
- Plan/arquitectura/matrices actualizados para que Instrucciones.md prevalezca: frontend organiza roles/visibilidad; servidor sin sesiones, tokens, claims, KDF costosa ni RBAC por petición.
- H-101 sigue bloqueo de propiedad Users externo.
- H-102-SEC = role lookups heredados DATA-97; H-102/GOS-RV-080 = consulta resumida de vehículos.
- Test estático DATA-135 pendiente; sin cambios productivos.


## DATA-135-R4 — consistencia normativa
- Reemplazadas referencias históricas activas a hash+salt/sesión y autorización en puntos de entrada en plan/arquitectura/matriz de trazabilidad.
- Política vigente: frontend organiza roles; servidores no gestionan sesiones ni RBAC; hash sencillo.
- CI R4 pendiente.


## DATA-135-R6 — estado GOS-RV-040/045
- GOS-RV-040: política de seguridad simple resuelta, sin backend RBAC.
- GOS-RV-045: migración Users externo a propiedad GOS pendiente de F-33/H-101.


## DATA-135-R8 — dependencias
- GOS-RV-040: política simple resuelta.
- GOS-RV-045: migración de Users externo sigue pendiente.
- No hay autorización de migración ni de despliegue; Gate 0/F-33 bloqueado.


## Cierre de evidencia — DATA-135 (2026-12-02)
- CI 46879018880 SUCCESS, 218/218 PASS; Code Review y comparación aprobados.
- Política simple aplicada a plan/arquitectura/matrices; sin auth/token/RBAC de servidor.
- H-101 y F-33 siguen bloqueados; GOS-RV-045 pendiente. H-102-SEC distinto de H-102/GOS-RV-080.


## DATA-135 cierre definitivo
- CI 46879865308 SUCCESS 218/218; Pages 46879863473 SUCCESS.
- Política simple: frontend roles/visibilidad, sin sesiones/RBAC backend; Drive oficial GOS permitido, CATALOG read-only.
- GOS-RV-040 resuelto; GOS-RV-045/H-101 pendientes.


## Evidencia de compatibilidad — DATA-136 (2026-12-02)
- F33-COMP-04: getNextRotationTechnician/handleGetSpecialTravelHistory resuelven Tecnicos.Nombre/Sector y HVE.Técnico/Tipo Viaje/Fecha por encabezados.
- Test positivo canónico/reordenado pendiente CI.


## Cierre de evidencia — DATA-136 (2026-12-02)
- F33-COMP-04: CI 46880635894 SUCCESS; Code Review y comparación aprobados.
- handleGetSpecialTravelHistory/getNextRotationTechnician mantiene lastAssigned, nextEligible y counts con Tecnicos e Historial_Viajes_Especiales canónicos/reordenados.
- Caracterización local test-only; no certifica Google Apps Script real ni cierra F-33.


## Cierre de evidencia — DATA-137 (2026-12-02)
- F33-COMP-04: CI 46895805571 SUCCESS; Code Review y comparación aprobados.
- handleAutoAssignTechnical confirma appendRow posicional en Historial_Viajes_Especiales: con headers reordenados los campos se desplazan. La asignación de orden continúa exitosa.
- Caracterización local; correctivo productivo pendiente, no se cierra F-33.


## Cierre de evidencia — DATA-138 (2026-12-02)
- F33-SCH-03/F33-COMP-05: CI R1 46896775372 SUCCESS, 221/221 PASS; Code Review y comparación aprobados.
- getNextId con Configuracion reordenada deja invisible Counter_<prefix>, repite el ID y agrega filas desalineadas. Canónico incrementa correctamente.
- Caracterización local test-only; correctivo productivo pendiente del contrato F-33.


## Cierre de evidencia — DATA-139 (2026-12-02)
- F33-COMP-05/F33-SEED: CI R1 46897608615 SUCCESS, 222/222 PASS; Code Review y comparación aprobados.
- handleGetSystemConfig agrega ocho defaults con appendRow fijo; Configuracion reordenada provoca que la lectura por encabezados devuelva configuración vacía.
- Caracterización local test-only; correctivo productivo pendiente de F-33.


## Cierre de evidencia — DATA-140 (2026-12-02)
- F33-COMP-05: CI 46898207540 SUCCESS, 223/223 PASS; Code Review y comparación aprobados.
- handleAutoAssignTechnical asigna correctamente en el mock, pero la creación de LastTechnicianIndex deja la fila malformada en Configuracion reordenada.
- Caracterización local; correctivo productivo pendiente de F-33.


## Evidencia de caracterización — DATA-141 (2026-12-02)
- F33-COMP-05/F33-SCH-03: pruebas mock de consumidores getNextId en createOrder/OI, saveVehicleReception/REC y saveSavedLocation/LOC.
- Los IDs se repiten en Configuracion reordenada porque Counter_<prefix> queda desplazado; el esquema canónico mantiene secuencias.
- HVE se relaciona con DATA-137; CI pendiente. No modifica producción ni autoriza corrección productiva.


## Cierre de evidencia — DATA-141 (2026-12-02)
- CI 46909717947 SUCCESS: 226/226 PASS; Code Review y comparación aprobados.
- OI/createOrder, REC/saveVehicleReception y LOC/saveSavedLocation heredan IDs repetidos con Configuracion reordenada. Caracterización local, no corrección productiva.
- HVE/getNextId y BackupManager/recuperación quedan para auditoría específica.


## Evidencia de caracterización — DATA-142 (2026-12-02)
- F33-COMP-05/F33-SCH-03: prueba de getNextId("HVE") desde handleAutoAssignTechnical con viajes especiales sintéticos.
- Compara secuencia HVE con Configuracion canónica/reordenada; CI pendiente. Complementa DATA-137/138.


## DATA-142-R1 — ajuste de prueba (2026-12-02)
- CI inicial 46910319024: 226/227; fallo por expectativa de filas incorrecta, no por resultado funcional.
- Dos llamadas HVE agregan dos contadores desplazados; se ajusta getLastRow de 3 a 4. CI R1 pendiente.


## Evidencia de caracterización — DATA-143 (2026-12-02)
- F33-COMP-05/BackupManager: prueba de preservación de Configuracion como matriz cruda en layouts canónico/reordenado.
- El dispatcher GOS_CORE no expone restoreBackup; H-143-01 registra snapshot sin ciclo de recuperación certificado. CI pendiente.


## DATA-142-R2 — ajuste de aserciones (2026-12-02)
- CI R1 46910627418: 226/227; la prueba inspeccionaba el índice físico equivocado en Configuracion reordenada.
- Aserciones ajustadas para comprobar LastTechnicianIndex y los dos append Counter_HVE desplazados por separado. CI R2 pendiente.


## Cierre de evidencia — DATA-142 (2026-12-02)
- CI R2 46911014602 SUCCESS: 228/228 PASS; Code Review y comparación aprobados.
- La ruta HVE desde asignación especial hereda IDs repetidos con Configuracion reordenada; rotación de técnicos se mantiene.

## Cierre de evidencia — DATA-143 (2026-12-02)
- CI R2 46911014602 SUCCESS: 228/228 PASS; Code Review y comparación aprobados.
- BackupManager preserva Configuracion como matriz cruda y GOS_CORE no ofrece restauración. H-143-01 sigue pendiente de diseño F-33.


## Evidencia de caracterización — DATA-144 (2026-12-02)
- F33-COMP-05: prueba positiva de consumidores indirectos handleGetAgendaConfig y handleGetOrCreateOrderFolder con Configuracion canónica/reordenada.
- Verifica lectura de HoraTurno/CantidadTecnicos y RootFolderId; CI pendiente. No corrige DATA-139 ni valida Drive real.


## Consolidación F33-COMP-05 — DATA-145 (2026-12-02)
- Inventario estático Configuracion enlazado con DATA-122/131/138/139/140/141/142/143; DATA-144 pendiente CI al momento del corte.
- Los hallazgos de appendRow posicional y contadores permanecen como defectos caracterizados, no corregidos. Gate 0 sigue bloqueado.


## Cierre de evidencia — DATA-144 (2026-12-02)
- CI 46911571866 SUCCESS: 229/229 PASS; Code Review y comparación aprobados.
- Agenda y carpeta Drive leen correctamente Configuracion semánticamente alineada en headers canónicos/reordenados; solo mock, sin runtime real.

## Cierre de inventario F33-COMP-05 — DATA-145 (2026-12-02)
- Accesos directos/indirectos de Configuracion asociados a DATA-122/131/138/139/140/141/142/143/144.
- Inventario estático y caracterización local; defectos posicionales siguen sin corregir y Gate 0 permanece bloqueado.


## Evidencia de caracterización — DATA-146 (2026-12-02)
- F33-COMP-06: prueba de escritura de Reporte_Horas_Extras con Técnico/Horas Extras intercambiados y Fecha Generación desplazada.
- handleGetOvertimeReport calcula correctamente pero agrega filas por orden físico fijo; CI pendiente. No modifica producción.


## Cierre de evidencia — DATA-146 (2026-12-02)
- CI 46912342875 SUCCESS: 230/230 PASS; Code Review y comparación aprobados.
- La escritura de Reporte_Horas_Extras usa appendRow posicional y desplaza campos con columnas reordenadas; test-only.


## Evidencia de caracterización — DATA-147 (2026-12-02)
- F33-COMP-03: test runtime de escritura Historial_Estados desde handleUpdateOrderStatus con headers canónicos/reordenados.
- El estado OI se actualiza, pero appendRow posicional desplaza campos del evento; CI pendiente.


## Evidencia de caracterización — DATA-148 (2026-12-02)
- F33-COMP-03: test de escritura de Historial_Estados desde checkAndExpireDrafts con headers canónicos/reordenados.
- La orden se expira correctamente, pero el evento se desplaza por appendRow posicional; CI pendiente.


## Evidencia de caracterización — DATA-149 (2026-12-02)
- F33-COMP-03: prueba de escritura de evento Trabajo retrasado desde checkAndUpdateJobDelays con Historial_Estados canónica/reordenada.
- Complementa DATA-129; el evento se desplaza por appendRow posicional. CI pendiente.


## Evidencia de caracterización — DATA-150 (2026-12-02)
- F33-COMP-03: prueba de handleLunchAndRescheduling sin técnico alterno; horario se reajusta y evento Historial_Estados usa appendRow posicional.
- Headers reordenados desplazan los campos; CI pendiente.


## Cierres de evidencia — DATA-147/148/149 (2026-12-02)
- DATA-147: CI 46912801966 SUCCESS, 231/231; updateOrderStatus escribe historial por posición.
- DATA-148: CI 46913027838 SUCCESS, 232/232; checkAndExpireDrafts escribe historial por posición.
- DATA-149: CI 46913310685 SUCCESS, 233/233; checkAndUpdateJobDelays escribe historial por posición.
- Code Review y comparación aprobados; caracterizaciones locales, sin cambios productivos.


## Evidencia de caracterización — DATA-151 (2026-12-02)
- F33-COMP-03: handleReassignNextJob reasigna a técnico alterno y agrega evento con appendRow posicional; CI pendiente.


## Evidencia de caracterización — DATA-152 (2026-12-02)
- F33-COMP-03: rama con técnico alterno de handleLunchAndRescheduling reasigna la orden y escribe Historial_Estados por appendRow posicional; CI pendiente.


## Cierres de evidencia — DATA-151/152 (2026-12-02)
- DATA-151 CI 46914717236 SUCCESS, 235/235; reassignNextJob reasigna a técnico alterno y escribe historial por posición.
- DATA-152 CI 46914919532 SUCCESS, 236/236; compensación de almuerzo con técnico alterno escribe historial por posición.
- Code Review y comparación aprobados; solo caracterizaciones locales.


## Consolidación y revisión contractual — DATA-153/154 (2026-12-02)
- DATA-153 consolida lectores DATA-116/129 y escritores DATA-147..152 de Historial_Estados; las caracterizaciones confirman defectos posicionales, no los corrigen.
- DATA-154 revisa F33-SCH-12 frente a SchemaRegistry, DATA-42 y DATA-98.
- Hallazgos abiertos: PK propia del evento, idempotency key, alcance OI/OT, FSM/transiciones, actor/origen, timestamp/orden, ownership único y consistencia ante fallos parciales/retención.
- F33-SCH-12 permanece PARCIAL / BLOQUEADO POR CONTRATO. No se modifica esquema ni producción; Gate 0/F-33/Beta siguen bloqueados.


## Consolidación F33-COMP-01 — DATA-155 (2026-12-02)
- DATA-120: getUserRole/handleGetUsersList; CI 46869608357 SUCCESS, 199/199.
- DATA-123: handleUpdateUser; CI 46870414828 SUCCESS, 202/202.
- DATA-124: handleDeleteUser/handleVerifyPassword; CI 46870653442 SUCCESS, 203/203.
- DATA-125-R1: handleCreateUser; CI 46871073191 SUCCESS, 204/204.
- DATA-126: handleChangePassword; CI 46871283251 SUCCESS, 205/205.
- DATA-93/94 cubren flujos de horas extras que consumen getUserRole; DATA-120 caracteriza el helper de lectura.
- Cobertura de consumidores directos completada en harness. No se corrige el código posicional ni se migra Users externo. F33-COMP-01 global permanece PARCIAL/BLOQUEADO por H-101 y propiedad de identidad. No se ejecutó nueva CI en DATA-155.


## DATA-158 — simulación de migración de identidad (2026-12-02)
- Test aislado: tests/gos/data158-user-credentials-migration-simulation.test.js; R1 commit 12e76610db7a8ef04d2e8e0df6242280d1d38fc3.
- Node 22 local: 7/7 PASS, 0 FAIL. Primer intento 5/6; fixture corregido y prueba de credenciales duplicadas añadida.
- GitHub Actions: sin runs/combined status para el commit; CI pendiente. No se ejecutó npm test del repositorio por falta de resolución DNS para github.com al intentar clonar.
- Test-only sintético; no libera F-33/H-101 ni autoriza migración real.


### DATA-158-R2 — precisión de estados sintéticos (2026-12-02)
- Se alinean los estados con DATA-36: perfil/relación Activo y credencial Activa; ResetRequerido para credenciales no migrables.
- Commit R2: 6e3f7a9c8b7c934879742063ce3fba9ebd42f562.
- Node 22 local: 7/7 PASS tras R2. CI sin runs; suite completo pendiente.


### DATA-158-R3 — casos límite adicionales (2026-12-02)
- Credencial faltante -> ResetRequerido; sector sin ID estable -> no se vincula; múltiples sectores activos -> adaptador legacy no elige un sector por defecto.
- Commit R3: 264aea4092e8fdb17dc6e0ae662d416b933f8cad. Node 22 local: 10/10 PASS. CI y suite global pendientes.


### DATA-158-R4 — procedencia de hashes legacy (2026-12-02)
- El simulador solo migra como SHA-256 una credencial sintética marcada por manifiesto de clasificación; 64-hex sin procedencia queda ResetRequerido.
- Test R4 commit 29d1b54646aa8803b83c31ecbe843c504a8bdfaf; fixtures R4 commit 1791e0e1d5bf82988181ada96f89f9ca24143407.
- Node 22 local: 10/10 PASS. CI GitHub y suite completo pendientes. La etiqueta no existe en Users externo.


## DATA-158-R4 — CI y Code Review (2026-12-02)
- CI run 46933206181 (ejecución 199), commit de prueba 1791e0e1d5bf82988181ada96f89f9ca24143407: SUCCESS; Node 22, 246/246 PASS, 0 FAIL, 0 skipped.
- DATA-158: 10/10 pruebas PASS en la suite global.
- Code Review del diff R4: APROBADO, sin defectos bloqueantes.
- Estado: caracterización test-only cerrada; no autoriza migración real ni modifica el dictamen H-101.
- Gate 0/F-33/Beta permanecen bloqueados; Users externo no se exporta ni modifica.


## DATA-160 — identidad F33-COMP-01 / H-101 (2026-12-02)
- Ownership propuesto: Usuarios/Roles/Permisos/Sectores/Usuarios_Sectores → GOS-Admin; Credenciales → GOS-Auth. Deployments/ServiceRouter no verificados.
- H-101 activo: Users externo recibe escrituras GOS; identidad/sector también aparece en Usuarios_Sectores y Usuarios local.
- DATA-158 cubre perfil mínimo, no proyección administrativa completa. Procedencia real de hash ausente; 64-hex no acredita SHA-256. currentPassword sigue opcional en handler legacy.
- Dictamen F33-COMP-01 PARCIAL/BLOQUEADO; no autoriza migración ni cambios de esquema.


## DATA-161 — proyección y consumidores de identidad (2026-12-02)
- Prueba sintética preparada: tests/gos/data161-identity-ui-projection-and-legacy-contract.test.js.
- Comprueba proyección administrativa sin credenciales y perfil login legacy; caracteriza fallback de sector y cambio de contraseña sin currentPassword.
- Baseline risk markers no equivalen a aceptación. CI/Review pendientes. F33-COMP-01/H-101 y Gate 0 continúan bloqueados.


## DATA-161 — resultado CI y revisión (2026-12-02)
- CI run 46974872779: SUCCESS, 250/250 PASS; cuatro pruebas DATA-161 PASS.
- Code Review aprobado; solo test aislado. GitHub Pages build/deploy automático SUCCESS; no Apps Script deployment.
- Se confirman como riesgos legacy (no aceptados) el fallback de sector y el cambio de contraseña sin currentPassword.
- Próximo DATA-162: mapa de rutas API y consumidores legacy previo al cutover. H-101/F-33/Gate 0/Beta siguen bloqueados.


## DATA-162 — rutas API e identidad (2026-12-02)
- Login GOS sigue en AUTH compartido por configuración con GPSpedia Legacy; operaciones de identidad siguen en GOS_CORE.
- No existe ServiceRouter GOS-Admin/GOS-Auth en Utilidades/api-config.js.
- GOS frontend usa AUTH/CATALOG/GOS_CORE; USERS/WRITE/FEEDBACK permanecen declarados pero sin llamadas GOS visibles. No retirar sin revisar consumidores externos.
- Doce acciones del dispatcher no aparecen en main.js; requieren verificación de triggers/consumidores.
- H-101/F33-COMP-01 sigue bloqueado; sin cambios de endpoint ni deployments.


## DATA-163 — pruebas estáticas de rutas GOS (2026-12-02)
- Prueba preparada para no reintroducir llamadas directas GOS a USERS/WRITE/FEEDBACK y comprobar dispatcher/portal.
- No implica que endpoints GOS-Admin/GOS-Auth existan ni que el cutover esté aprobado. CI/Review pendientes; H-101/F-33/Gate 0 bloqueados.


## DATA-163 — resultado final (2026-12-02)
- CI run 46976104290: SUCCESS, 253/253 PASS; Code Review aprobado.
- GitHub Pages build/deploy automático SUCCESS; no Apps Script deployment.
- La PWA GOS no invoca directamente USERS/WRITE/FEEDBACK; GOS_CORE routes usadas están en doPost; portal conserva getClientPortalData.
- No implica migración ni existencia de GOS-Admin/GOS-Auth. Gate 0/F-33/H-101 siguen bloqueados.


## DATA-164 — diseño ServiceRouter (2026-12-02)
- Diseño lógico documental de router único, ocho servicios GOS y CATALOG read-only.
- Separación de operaciones Auth/Admin y mapeo preliminar de acciones; pendientes de ownership para Config, Notificaciones, OT/Reception/Files y perfil de login.
- Sin endpoints ni deployments. No autoriza implementación ni cutover; F-33/H-101 siguen bloqueados.


## DATA-165 — huecos de ownership y F-33 (2026-12-02)
- Se registran ocho huecos: Config/OTConfig/Notifications, bootstrap multi-owner, Backup cross-owner, Reception→Orders, firma metadata/binario, config Drive Files y token QR F-44.
- Propuesta: Admin para global/Notificaciones, Orders para OTConfig/OT, bootstrap por owner, Files para binarios/backups, Reception coordina con Orders.
- Token QR F-44 es por orden, no sesión de usuario. Sin cambios productivos; F-33/H-101/Gate 0 bloqueados.


## DATA-166 — límites de propiedad y F-44 (2026-12-02)
- Tests preparados para bootstrap multi-owner, Reception→Orders, backup cross-owner, firma binaria, Files config y portal QR.
- H-166-01: fallback tok_<orderId> predecible si falta token; revisar bajo F-44. UUID server-side existe como default, pero payload.token puede sobrescribirlo.
- Casos cross-owner son baseline risk markers; CI/Review pendientes. Sin cambios productivos.


## DATA-166 — resultado CI y riesgos F-44 (2026-12-02)
- CI run 46977801876: SUCCESS, 260/260 PASS; Code Review aprobado.
- Siete tests caracterizan límites de ownership y token QR.
- H-166-01: fallback tok_<orderId> predecible no cumple F-44; requiere corrección controlada. No se desplegó.
- Pages run 46977796254 queued al registrar; no Apps Script deployment.


## DATA-167 — decisiones F-33 y alineación Beta (2026-12-02)
- Paquete paquete_decisiones_aprobacion_F33_GOS_DATA167_2026-12-02.md preparado para aprobación de ownership y límites cross-owner.
- BETA-GOS-001 corregido: login básico sin sesión/actor/RBAC backend; BETA-GOS-006 portal QR F-44 por orden; BETA-GOS-009 contratos/ownership sin middleware.
- No hay pruebas Beta ejecutadas. H-101 y H-166-01 siguen abiertos; Gate 0/F-33 no se libera.


## DATA-168 — readiness SchemaRegistry (2026-12-02)
- 28 recursos: 27 tablas locales + Users externo; Usuarios local auxiliar; cuatro entidades candidatas.
- Faltan tipos/nullability/defaults, PK/UK/FK/cardinalidad, event IDs/idempotencia, sensibilidad/retención y bootstrap por owner.
- SchemaRegistry sigue borrador no aprobado; Gate 0/F-33/H-101 permanecen bloqueados.
