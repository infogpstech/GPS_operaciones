# GOS-DATA-33 — Diseño de contratos QUERY/COMMAND para cuatro acciones

**Fecha:** 2026-12-01  
**Rama de trabajo:** `v1_work`  
**Línea base de continuidad:** `fbeb69b833f88fe38b4c5ab5e0994ae2ef5e84a2`  
**Rama protegida:** `main` — no modificar  
**Estado:** DISEÑO DOCUMENTADO; implementación bloqueada por Gate 0/F-33 y aprobación de propiedad/contratos.  
**Alcance:** diseño estático sobre el código versionado; no se modificaron handlers, router, frontend, pruebas, Sheets, Drive ni deployments Apps Script.

## 1. Solicitud, objetivo y restricciones

Solicitud de continuidad recibida: **«Continua»**.

La tarea GOS-DATA-33 requiere definir una separación compatible entre consultas puras y comandos para:
- `getOrders`
- `getAgendaConfig`
- `getOvertimeReport`
- `getOrCreateOrderFolder`

El diseño debe explicitar contratos de entrada/salida, efectos, ownership, idempotencia, reintentos, errores parciales, concurrencia, consumidores y compatibilidad legacy.

Restricciones:
- No cambiar todavía nombres de acciones, router, frontend ni handlers productivos.
- No eliminar ni renombrar acciones históricas mientras no se hayan verificado consumidores externos.
- No crear carpetas, hojas ni datos reales; no ejecutar Apps Script.
- No asumir que una acción es consulta por comenzar con `get`.
- No añadir autenticación, RBAC, tokens o verificaciones repetidas en el servidor. Se respeta la política vigente de seguridad básica de `Instrucciones.md`.
- F-33/Gate 0 y propiedad única de datos siguen siendo prerrequisitos para cualquier migración de persistencia.

## 2. Línea base e inspección

La continuidad se contrastó con el repositorio:
- La rama `v1_work` existe.
- El commit de cierre GOS-DATA-32 `fbeb69b833f88fe38b4c5ab5e0994ae2ef5e84a2` existe y contiene el cierre documental esperado.
- `main` permanece en `be1d051e85f2eb296171e88a5b08a6b9144b5dec`; la comparación `main...`v1_work` informa 692 commits adelantados y cero commits detrás. No se escribió en `main`.
- GitHub Pages run `46732214102`, correspondiente al cierre documental anterior, terminó con build, report-build-status y deploy en SUCCESS.
- El estado combinado de checks del commit de continuidad no devolvió status checks; no se atribuye una ejecución CI adicional a ese commit.
- Se leyeron los documentos normativos y de continuidad requeridos: `Instrucciones.md`, `README.MD`, `checkpoint.md`, `plan_de_trabajo_gos.md`, `tareas_pendientes.txt`, `Auditoria.txt`, `Instrucciones.txt`, `arquitectura_estructura_GOS.md`, `ChangesLogs.txt`, `pruebas_beta.md`, `contexto_personal_GOS.md`, `arquitectura_servicios_GOS.md`, `plantilla_investigacion_implementacion.md` y los expedientes F-33/GOS-DATA-32 relacionados.
- `README.md` en minúsculas no existe; el documento real es `README.MD`.
- No se inspeccionaron los proyectos Apps Script ni los triggers instalables reales.

### Archivos y funciones inspeccionados

- `services/gos/gos-core.js`: `doPost` (líneas 2459–2541), `findOrCreateSheet` (123–141), `initializeSystem` (146–267), `handleGetOrders` (548–577), `handleGetSystemConfig` (583–633), `handleGetAgendaConfig` (638–652), `handleGetOvertimeReport` (1680–1803), `handleGetOrCreateOrderFolder` (920–961), `handleLockSlot` (incluye llamada a expiración), `checkAndExpireDrafts` (2664–2719) y `checkAndUpdateJobDelays` (2721–2820).
- `main.js`: consumidores de las cuatro acciones.
- `Utilidades/api-config.js`: contrato actual `routeAction(service, action, payload)`, POST JSON y tratamiento de `status: "error"`.
- `tests/gos/runtime-characterization.test.js` y `tests/gos/mocks/apps-script.js`: caracterizaciones previas de expiración, persistencia mensual, carpetas, locks y entorno aislado.
- `arquitectura_servicios_GOS.md`, `matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md` y `auditoria_infraestructura_apps_script_triggers_GOS_2026-12-01.md`: ownership, topología objetivo, triggers y límites de los locks.

## 3. Hallazgos de auditoría complementaria

La caracterización GOS-DATA-32 se mantiene válida, pero esta inspección encontró dos dependencias que deben quedar añadidas al registro:

### H-130 — segundo invocador de expiración

`checkAndExpireDrafts()` no se invoca únicamente desde `handleGetOrders`: también se llama desde `handleLockSlot` (línea aproximada 2576). Por tanto:
- `getOrders` dispara expiración de borradores y mantenimiento de retrasos.
- `lockSlot` dispara expiración de borradores antes de crear el bloqueo temporal.
- `checkAndUpdateJobDelays` sí tiene como invocador directo localizado a `handleGetOrders`.

La migración debe conservar el mantenimiento requerido por `lockSlot` sin duplicar solicitudes ni adquirir un segundo lock. En la topología final, Scheduler no deberá escribir directamente en tablas propiedad de Orders: la expiración de OI debe ejecutarse por el propietario GOS-Orders mediante un contrato interno explícito.

### H-131 — efectos estructurales indirectos de FindOrCreate

`findOrCreateSheet` crea una pestaña cuando no existe. Los handlers consultados usan esta función:
- `handleGetOrders` llama `findOrCreateSheet("Ordenes")` sin encabezados.
- `handleGetSystemConfig` llama `findOrCreateSheet("Configuracion", ...)`; si la hoja queda solo con encabezados, agrega parámetros e invoca `initializeSystem()`.
- `handleGetOvertimeReport` utiliza FindOrCreate para `Ordenes`, `Historial_Estados` y `Reporte_Horas_Extras`.
- `handleGetOrCreateOrderFolder` invoca `handleGetSystemConfig` antes de crear/recuperar la carpeta.

Una consulta futura no será pura si sigue creando pestañas. Los lectores canónicos deberán abrir recursos existentes sin mutarlos y devolver un error explícito si la estructura no está inicializada o no cumple el esquema. La creación/reparación pertenece a comandos de inicialización bajo F-33.

## 4. Matriz del comportamiento actual

| Acción / handler | Consumidores localizados | Lecturas | Escrituras y efectos | Lock actual / riesgos |
|---|---|---|---|---|
| `getOrders` / `handleGetOrders` | 13 llamadas en `main.js`: 1484, 1509, 1737, 1813, 1949, 2471, 2740, 3711, 4688, 5314, 5482, 6021 y 6234 | `Ordenes`; las rutinas auxiliares leen también `Historial_Estados` | Ejecuta `checkAndExpireDrafts` y `checkAndUpdateJobDelays`; cambia estados, elimina bloqueos/reservas vencidas, añade historial y notificaciones. FindOrCreate puede crear `Ordenes`. | `doPost` obtiene ScriptLock para toda acción salvo `getTechnicalConsultation`; las 13 lecturas quedan serializadas y vuelven a recorrer datos. Errores de mantenimiento se capturan y la respuesta puede seguir siendo success. |
| `getAgendaConfig` / `handleGetAgendaConfig` | Ninguna llamada literal localizada en `main.js`; acción legacy conservada en el router | `Configuracion` mediante `handleGetSystemConfig` | Si la configuración está vacía, inserta defaults e invoca `initializeSystem`, que crea catálogos y semillas en varias hojas. FindOrCreate crea la pestaña si falta. | Se ejecuta bajo el lock global actual. Bootstrap puede quedar parcial. No se conocen clientes externos. |
| `getOvertimeReport` / `handleGetOvertimeReport` | Una llamada en `main.js`, línea aproximada 5420 | `Ordenes`, `Historial_Estados`, datos de usuario/sector y `Reporte_Horas_Extras` | Calcula el reporte y agrega filas mensuales en `Reporte_Horas_Extras`. La persistencia está en try/catch; puede devolver success aunque falle. FindOrCreate puede crear hojas. | Lock global actual. La detección de periodo solo revisa la primera columna; H-127 caracteriza duplicación/campos desplazados con encabezados reordenados. |
| `getOrCreateOrderFolder` / `handleGetOrCreateOrderFolder` | Una llamada en `main.js`, desde `openDrive` (línea aproximada 3006) | Configuración y jerarquía Drive | Crea/reutiliza carpetas Año/Mes/Orden y cuatro subcarpetas; registra Auditoria en cada solicitud. Si falla, registra Logs. La lectura de configuración puede inicializar hojas. | Lock global actual. Check-then-create depende del lock de este proyecto; en proyectos separados ese lock no será compartido. Si una carpeta existente carece de subcarpetas, el handler actual no las repara. |
 
### Observaciones transversales

1. `getOrders` ejecuta mantenimiento hasta 13 veces desde la UI y mantiene un lock que no es necesario para una lectura pura.
2. `checkAndExpireDrafts` tiene el invocador adicional `handleLockSlot`; no se debe retirar la expiración de ese flujo.
3. `getSystemConfig` también puede inicializar el sistema y es una dependencia indirecta de `getOrCreateOrderFolder`. Su separación general no queda resuelta por esta tarea y debe tratarse en una tarea propia.
4. La inicialización actual contiene semillas demostrativas de `Usuarios_Sectores`; no debe ejecutarse en producción como parte de una consulta. F-33 debe definir y validar seeds permitidas.
5. El código versionado no contiene definiciones de triggers temporizados. La auditoría estática no demuestra que no existan triggers instalables configurados en Apps Script.
6. La matriz de ownership asigna `Ordenes` y `Historial_Estados` a GOS-Orders, `Reporte_Horas_Extras` a GOS-Reports, carpetas/archivos a GOS-Files y configuración global a GOS-Admin. Los ocho deployments independientes no están acreditados como existentes.
7. El handler actual de horas extras aplica una comprobación de rol/sector con datos de `requestorUsername`. La política vigente de GOS asigna la organización de roles al frontend y no autoriza agregar RBAC/autenticación redundante en servidor. Esta discrepancia heredada debe reconciliarse en su propia tarea; no se añade ninguna comprobación nueva aquí.

## 5. Contratos canónicos propuestos

Los nombres siguientes son propuesta de diseño, no cambios ya aplicados. El envelope HTTP existente `{ action, payload }` se conserva durante la transición. Las consultas y comandos responden con `status` para seguir siendo compatibles con `routeAction`.

### 5.1 Envelope de respuesta

**Consulta correcta (legacy-compatible):**

```json
{
  "status": "success",
  "data": {}
}
```

**Comando correcto:**

```json
{
  "status": "success",
  "data": {
    "processed": 0,
    "created": 0,
    "updated": 0,
    "reused": 0
  },
  "meta": {
    "idempotencyKey": "clave-logica-de-operacion",
    "replayed": false
  }
}
```

**Error estructurado:**

```json
{
  "status": "error",
  "code": "LOCK_TIMEOUT",
  "message": "No se pudo completar la operación en el tiempo permitido.",
  "retryable": true,
  "details": {
    "phase": "write",
    "completed": 0,
    "failed": 1
  }
}
```

Reglas:
- `status: "success"` significa que el resultado solicitado está completo.
- Un comando incompleto devuelve `status: "error"` y `code: "PARTIAL_FAILURE"`; no ocultar errores de persistencia como éxito.
- Los campos legacy `status`, `data`, `folderUrl` y `folderId` se preservan en sus adaptadores durante la ventana de compatibilidad.
- No registrar contraseñas, hashes, tokens, identificadores privados ni enlaces de recursos externos en mensajes o auditorías.

### 5.2 Catálogo de acciones propuestas

| Tipo | Acción canónica propuesta | Propietario objetivo | Propósito |
|---|---|---|---|
| QUERY | `listOrders` | GOS-Orders | Leer la proyección de órdenes sin mantenimiento ni creación de hojas. |
| COMMAND | `expireDrafts` | GOS-Orders | Expirar borradores vencidos y liberar bloqueos caducados que sean propiedad de Orders. |
| COMMAND | `evaluateJobDelays` | GOS-Orders, con notificación solicitada a GOS-Admin | Evaluar retrasos y persistir transición/historial una sola vez. |
| QUERY | `readAgendaConfig` | GOS-Scheduler (lectura de proyección de GOS-Admin) | Devolver turnos y cantidad de técnicos sin bootstrap. |
| COMMAND | `initializeSystem` | Propietario de inicialización definido por F-33 | Inicializar estructura/semillas declaradas; ya existe una acción legacy con ese nombre, pero su contrato no está validado. |
| QUERY | `calculateOvertimeReport` | GOS-Reports | Calcular y devolver el reporte sin persistirlo. |
| COMMAND | `persistOvertimeReport` | GOS-Reports | Guardar una versión/cierre mensual explícito y recuperable. |
| COMMAND | `ensureOrderFolder` | GOS-Files | Asegurar la carpeta de una orden y su estructura de subcarpetas. |

No se propone un comando separado de lectura para `getOrCreateOrderFolder`: esa acción es un comando mal nombrado, no una consulta.

## 6. Contratos por flujo

### 6.1 Órdenes: consulta y mantenimiento

**QUERY `listOrders`**

Request:
```json
{ "action": "listOrders", "payload": {} }
```

Response:
```json
{ "status": "success", "data": [] }
```

Reglas:
- Lee únicamente la hoja/esquema existente de Ordenes.
- No ejecuta expiración ni evaluación de retrasos.
- No crea hojas por FindOrCreate; si falta la tabla o su esquema no está listo, devuelve `RESOURCE_NOT_INITIALIZED` o `SCHEMA_INVALID`.
- Mantiene la misma proyección de objetos que consume `main.js` para evitar una reescritura de UI.
- No necesita ScriptLock si la lectura es realmente pura y no depende de una transacción de escritura.

**COMMAND `expireDrafts`**

Request propuesto:
```json
{
  "action": "expireDrafts",
  "payload": {
    "idempotencyKey": "expire-drafts:ventana-operativa"
  }
}
```

Response:
```json
{
  "status": "success",
  "data": {
    "expired": 0,
    "releasedLocks": 0,
    "historyEvents": 0
  },
  "meta": { "replayed": false }
}
```

Reglas:
- El servidor utiliza su propio reloj; no acepta una fecha/hora del cliente como autoridad de expiración.
- Cada transición se identifica por ID estable de orden y versión/evento de borrador, no por número de fila.
- La repetición no duplica historial ni cambia otra vez el estado.
- El caso de `lockSlot` debe reutilizar la misma rutina de dominio dentro del flujo de comando, sin hacer una llamada HTTP adicional ni adquirir un lock anidado en el monolito.
- En la topología futura, Scheduler solicita a Orders la expiración que pertenezca a OI; Scheduler no escribe directamente la tabla de Orders.
- La liberación de reservas temporales y el borrador de OI deberán distinguirse al completar F-33 y la entidad Reservas.

**COMMAND `evaluateJobDelays`**

Request:
```json
{
  "action": "evaluateJobDelays",
  "payload": {
    "idempotencyKey": "job-delay-check:ventana-operativa"
  }
}
```

Response:
```json
{
  "status": "success",
  "data": {
    "evaluated": 0,
    "markedDelayed": 0,
    "historyEvents": 0,
    "notificationsRequested": 0
  },
  "meta": { "replayed": false }
}
```

Reglas:
- La rutina usa el historial por encabezados/IDs de F-33, no índices físicos.
- La clave idempotente por transición se deriva de `orderId` + evento/instante de inicio estable; no de la hora en que se reintenta.
- Estado, evento de historial y solicitud de notificación se deben poder reconciliar. Si el estado se actualizó y falló el append de historial, el reintento no puede omitir la reparación por observar ya el estado final.
- Notificaciones pertenece a GOS-Admin según la matriz de ownership. GOS-Orders no debe escribir directamente esa tabla en la topología objetivo.
- Si la notificación falla después de guardar el estado, devolver error parcial con fase identificada y permitir reintentar la misma operación sin duplicar estado/historial. La durabilidad de la notificación pendiente requiere definir outbox/registro de operación en F-33; no se afirma atomicidad distribuida.
- La UI deja de disparar esta rutina cada vez que consulta órdenes.

**Programación del mantenimiento**

La intención es ejecutar mantenimiento independientemente de una lectura de usuario. Antes de elegir frecuencia o crear un trigger:
1. Obtener el inventario autorizado de triggers instalables del proyecto Apps Script real.
2. Confirmar si ya existe un proceso que invoque expiración o retrasos.
3. Definir la frecuencia con el responsable operativo y medir volumen/tiempo.
4. Si no existe trigger, diseñar un único punto de entrada `runOrderMaintenance` que coordine las dos rutinas y reporte resultados parciales; implementarlo solo tras aprobar F-33 y el entorno de prueba.
5. Mantener la llamada interna de expiración requerida por `lockSlot` durante la transición.

No se afirma que haya un trigger activo ni se propone crear uno ahora.

### 6.2 Agenda: lectura y bootstrap

**QUERY `readAgendaConfig`**

Request:
```json
{ "action": "readAgendaConfig", "payload": {} }
```

Response legacy-compatible:
```json
{
  "status": "success",
  "data": {
    "turnos": ["08:00", "10:00", "13:00", "15:00"],
    "cantidadTecnicos": 4
  }
}
```

Reglas:
- Lee la configuración existente sin insertar defaults, crear hojas ni llamar a `initializeSystem`.
- Si la tabla no existe o el esquema no está inicializado, devuelve `CONFIG_NOT_INITIALIZED` / `SCHEMA_INVALID`; no debe ocultar un bootstrap pendiente.
- Si la tabla existe y solo faltan claves opcionales, puede proyectar defaults en memoria para conservar el contrato de agenda, sin escribirlos.
- La respuesta conserva exactamente `turnos` y `cantidadTecnicos` para consumidores legacy.

**COMMAND `initializeSystem`**

- La acción ya aparece en el router actual, pero no se considera aprobada ni certificada para inicialización productiva.
- Su contrato final debe depender del SchemaRegistry y de la política de seeds de F-33.
- No debe sembrar usuarios, técnicos ni relaciones demostrativas. El código actual incluye filas de ejemplo en `Usuarios_Sectores`; eso debe corregirse antes de autorizar su ejecución en un entorno real.
- Debe informar hojas/definiciones creadas, seeds aplicadas, validaciones, errores y estado final. Un bootstrap parcial no devuelve success.
- Se ejecuta con un solo lock en el punto de entrada. No adquirir un segundo lock desde el inicializador.

### 6.3 Horas extra: cálculo y persistencia

**QUERY `calculateOvertimeReport`**

Request:
```json
{
  "action": "calculateOvertimeReport",
  "payload": {
    "monthStr": "2026-12"
  }
}
```

Response:
```json
{
  "status": "success",
  "data": [
    { "tecnico": "Técnico A", "horas_extras": 1 }
  ]
}
```

Reglas:
- Lee proyecciones autorizadas de Ordenes e Historial_Estados y calcula el resultado.
- No crea la hoja de reportes ni persiste filas.
- El historial se resuelve por encabezados/IDs canónicos.
- La proyección de respuesta conserva `tecnico` y `horas_extras`.
- La UI puede mostrar el resultado sin ejecutar un comando de persistencia.
- El payload `requestorUsername` existe hoy en el contrato legacy. Se conserva solo en el adaptador mientras se verifican clientes; no se trata como identidad autenticada. La discrepancia de rol/sector del handler actual queda para reconciliación separada con la política vigente.

**COMMAND `persistOvertimeReport`**

Request propuesto:
```json
{
  "action": "persistOvertimeReport",
  "payload": {
    "monthStr": "2026-12",
    "idempotencyKey": "overtime-report:2026-12:revision-1"
  }
}
```

Response:
```json
{
  "status": "success",
  "data": {
    "monthStr": "2026-12",
    "persisted": 1,
    "alreadyPresent": 0,
    "revision": 1
  },
  "meta": { "replayed": false }
}
```

Reglas:
- El comando calcula en servidor y persiste el snapshot; no acepta como fuente autoritativa las horas enviadas por el navegador.
- La clave única de fila se basa en periodo + ID estable del técnico + revisión, no en nombre visible ni posición de fila.
- La primera persistencia de un periodo se trata como snapshot; reintentar la misma revisión completa filas faltantes sin duplicar. Una reconstrucción posterior requiere revisión explícita, no sobrescritura silenciosa.
- Si falla después de guardar algunas filas, devuelve `PARTIAL_FAILURE` con contadores y permite reintentar la misma clave.
- La lectura no se bloquea con ScriptLock; el comando de persistencia sí.
- No se programa una ejecución mensual automática hasta verificar triggers reales y definir el responsable de cierre.

### 6.4 Archivos: creación/recuperación de carpeta

**COMMAND `ensureOrderFolder`**

Request canónico propuesto:
```json
{
  "action": "ensureOrderFolder",
  "payload": {
    "orderId": "OI-DE-PRUEBA",
    "idempotencyKey": "order-folder:OI-DE-PRUEBA"
  }
}
```

Response:
```json
{
  "status": "success",
  "folderUrl": "referencia-generada-por-el-servicio",
  "folderId": "referencia-generada-por-el-servicio",
  "data": {
    "created": false,
    "reused": true,
    "repairedSubfolders": 0
  },
  "meta": { "replayed": true }
}
```

Reglas:
- Es comando de GOS-Files; la acción actual `getOrCreateOrderFolder` no es una consulta.
- `orderId` es la identidad estable de la operación. El servicio debe resolver los metadatos mínimos de la orden mediante la proyección de GOS-Orders; el nombre de cliente enviado por UI no será clave de idempotencia.
- La carpeta y subcarpetas se aseguran individualmente en cada ejecución, incluso cuando ya existe la carpeta principal.
- Se detectan duplicados por la clave de orden y se devuelve conflicto controlado; no seleccionar silenciosamente la primera carpeta homónima.
- La relación de la carpeta con la orden debe registrarse en la entidad/registro de archivos de F-33, con una clave única por orden y propósito. El contrato definitivo depende de aprobar `Archivos` y su ownership.
- La configuración de raíz de GOS se obtiene de configuración propia y verificada de GOS-Files; no se debe llamar a `handleGetSystemConfig` si puede inicializar otras hojas. Si falta configuración, devolver `FILES_CONFIG_NOT_AVAILABLE`, sin fallback a CATALOG ni a recursos ajenos.
- Una falla después de crear la carpeta principal pero antes de completar subcarpetas devuelve `PARTIAL_FAILURE`; el reintento repara los faltantes sin duplicar.
- El ScriptLock de GOS-Files protege solo ese deployment. No protege otros proyectos Apps Script; la propiedad única de archivos y la clave idempotente son obligatorias.

## 7. Compatibilidad temporal y transición

No se deben cambiar ahora las acciones existentes. La transición recomendada es por adaptadores, sin duplicar reglas de negocio:

| Acción legacy | Tratamiento temporal | Contrato canónico objetivo |
|---|---|---|
| `getOrders` | Mantener el adaptador legacy con la semántica actual hasta inventariar consumidores externos. Migrar las 13 llamadas conocidas de UI a la consulta pura cuando la nueva ruta esté aprobada. | `listOrders`; mantenimiento por comandos explícitos. |
| `getAgendaConfig` | Mantener alias legacy mientras no se conozcan consumidores externos; no retirarlo. La consulta pura nueva no hace bootstrap. | `readAgendaConfig` + `initializeSystem` explícito. |
| `getOvertimeReport` | Mantener temporalmente el contrato y respuesta existentes para clientes no migrados. La UI conocida puede migrar a cálculo puro; la persistencia pasa a comando explícito. | `calculateOvertimeReport` + `persistOvertimeReport`. |
| `getOrCreateOrderFolder` | Conservar como alias command y delegar en la implementación canónica, sin cambiar la respuesta legacy. | `ensureOrderFolder`. |

Condiciones antes de retirar cualquier alias:
1. Buscar consumidores en todo el árbol, módulos HTML, integraciones y proyectos Apps Script externos disponibles.
2. Registrar propietario de acción y entidad en la matriz de servicios.
3. Migrar consumidores conocidos y probar regresiones.
4. Observar una ventana de compatibilidad acordada, sin retirar endpoints por ausencia de llamadas literales.
5. Retirar el alias únicamente con aprobación y evidencia de cero consumidores restantes.

La ausencia de `getAgendaConfig` en `main.js` no demuestra que no existan clientes externos.

## 8. Errores, reintentos e idempotencia

### Códigos propuestos

| Código | Reintento | Uso |
|---|---|---|
| `VALIDATION_ERROR` | No | Payload incompleto o formato inválido. |
| `RESOURCE_NOT_INITIALIZED` / `CONFIG_NOT_INITIALIZED` | No automático | Requiere comando de inicialización aprobado. |
| `SCHEMA_INVALID` | No | Encabezados/IDs/relaciones no cumplen F-33. |
| `NOT_FOUND` | No | Orden, periodo o recurso inexistente. |
| `CONFLICT` | Tras inspección | Duplicado lógico o estado incompatible. |
| `LOCK_TIMEOUT` | Sí, mismo comando y clave | No se obtuvo lock dentro del timeout. |
| `PARTIAL_FAILURE` | Sí, misma clave | Algunas fases se completaron y otras requieren reconciliación. |
| `DRIVE_UNAVAILABLE` | Sí, misma clave | Fallo transitorio de Drive. |
| `FILES_CONFIG_NOT_AVAILABLE` | No | Configuración de GOS-Files ausente/no válida. |
| `INTERNAL_ERROR` | Solo si el contrato marca retryable | Error inesperado, sin reintento ciego. |

### Política de reintentos

- Las consultas puras pueden reintentarse ante fallos transitorios de red; no deben producir escrituras.
- Los comandos no se reintentan automáticamente hasta que la clave idempotente y la reconciliación estén implementadas.
- Un reintento de comando conserva exactamente la misma `idempotencyKey`; una operación nueva usa una clave nueva.
- No repetir una operación destructiva o parcial con una clave distinta para “forzar” su finalización.
- `routeAction` actualmente no implementa reintentos ni conserva códigos estructurados: la futura adaptación debe hacerlo sin convertir errores permanentes en ciclos de llamadas.
- El cliente debe mostrar un error parcial accionable y evitar reportar éxito cuando el servidor indique que la operación quedó incompleta.

### Idempotencia mínima por dominio

| Comando | Clave lógica mínima | Condición de repetición |
|---|---|---|
| `expireDrafts` | OrdenID + versión/evento del borrador | Una transición y un evento de historial por versión. |
| `evaluateJobDelays` | OrdenID + evento estable de inicio | No repetir estado, historial ni solicitud de notificación. |
| `initializeSystem` | versión de esquema + migración/seed | Completar faltantes; no duplicar ni sobrescribir datos existentes. |
| `persistOvertimeReport` | periodo + ID técnico + revisión | Completar filas faltantes; no duplicar snapshot. |
| `ensureOrderFolder` | OrdenID + propósito de carpeta | Reutilizar carpeta registrada y reparar subcarpetas faltantes. |

Los nombres/formato finales de IDs, claves únicas y relaciones quedan sujetos a F-33; no se fija aquí una estrategia de IDs que aún no ha sido aprobada.

## 9. Concurrencia, ownership y límites transaccionales

1. En el monolito actual, `doPost` adquiere un ScriptLock de 10 segundos para casi todas las acciones. Esto serializa consultas y comandos. El diseño retira el lock de consultas solo cuando estén libres de FindOrCreate y escrituras.
2. Los comandos mutadores adquieren un lock en un solo punto de entrada y lo liberan en `finally`; las rutinas internas no deben adquirir otro lock.
3. En la arquitectura de ocho deployments, ScriptLock es local al proyecto Apps Script. No existe un lock compartido por usar el mismo Spreadsheet.
4. La propiedad única evita que dos servicios escriban la misma tabla. Orders escribe Ordenes/Historial_Estados; Reports escribe Reporte_Horas_Extras; Files administra carpetas/metadata; Admin administra configuración y notificaciones centrales.
5. Las operaciones entre dominios no son transacciones ACID. Se requieren idempotency keys, registro de operación/outbox o reconciliación durable, estados parciales y compensaciones justificadas.
6. El caso de retrasos requiere coordinar escritura de Orders y solicitud de notificación a Admin. No se permite que Orders escriba directamente Notificaciones en la arquitectura final.
7. El caso de carpetas requiere que Files sea el único escritor de la relación de carpeta y que las llamadas concurrentes se serialicen dentro del deployment Files.
8. La inicialización F-33 debe evitar locks anidados cuando se invoque desde el router.

## 10. Riesgos y decisiones pendientes

| ID | Riesgo/decisión | Tratamiento |
|---|---|---|
| D33-01 | Consumidores externos de las acciones legacy desconocidos | Mantener alias; inventario externo obligatorio antes de retirar. |
| D33-02 | Triggers instalables reales no inspeccionados | No fijar frecuencia ni crear trigger hasta obtener inventario autorizado. |
| D33-03 | `checkAndExpireDrafts` también se invoca desde `lockSlot` | Registrar H-130 y conservar esa dependencia en el diseño. |
| D33-04 | FindOrCreate crea hojas desde rutas de lectura | Registrar H-131; lectores puros no deben crear ni reparar recursos. |
| D33-05 | Inicializador actual incluye seeds demostrativas | No ejecutar en producción hasta limpiar seeds y cerrar F-33. |
| D33-06 | `getSystemConfig` puede inicializar y es dependencia de Files | Separar lectura de configuración y bootstrap en tarea específica. |
| D33-07 | Reporte mensual puede quedar incompleto por catch silencioso | Comando explícito con resultado parcial y reintento idempotente. |
| D33-08 | Orden/Historial/Reporte todavía dependen de índices físicos en partes del flujo | Resolver por SchemaRegistry/HeaderResolver antes de migrar. |
| D33-09 | La transición de retrasos requiere notificación de otro propietario | Definir outbox/operación durable y contrato Orders→Admin en F-33. |
| D33-10 | La carpeta existente puede carecer de subcarpetas o duplicarse | Registro por OrdenID, reparación idempotente y conflicto explícito. |
| D33-11 | La política de rol/sector del handler de horas extra no coincide completamente con la política de seguridad vigente | Reconciliar en tarea independiente; no ampliar autenticación/RBAC en este diseño. |

## 11. Plan de migración recomendado

1. Cerrar Gate 0 y F-33: SchemaRegistry, IDs, relaciones, seeds permitidas, ownership y contratos de errores.
2. Confirmar el estado real de triggers instalables y de clientes externos.
3. Implementar lectores puros que no llamen FindOrCreate ni ejecuten bootstrap.
4. Implementar comandos idempotentes de expiración y retrasos, incluyendo la dependencia de `lockSlot`.
5. Migrar las 13 llamadas de UI de `getOrders` a la consulta pura; dejar mantenimiento en el punto programado/operativo aprobado.
6. Separar `readAgendaConfig` de `initializeSystem`; preservar `getAgendaConfig` legacy hasta completar inventario externo.
7. Separar `calculateOvertimeReport` de `persistOvertimeReport`; migrar la UI para consultar sin persistir.
8. Migrar `getOrCreateOrderFolder` a `ensureOrderFolder` dentro de GOS-Files; conservar alias legacy y resolver configuración sin bootstrap.
9. Ejecutar pruebas contractuales con mocks, regresión de frontend, concurrencia, fallos parciales y reintentos.
10. Validar Beta en entorno aislado y solo entonces retirar aliases con autorización.

## 12. Plan de pruebas y criterios de aceptación para la implementación futura

No se ejecutan en esta tarea porque no se modificó código. La implementación futura deberá cubrir al menos:

- QUERY no crea hojas, no inicializa seeds, no modifica estados, historial, reportes ni Drive.
- QUERY no adquiere ScriptLock si no necesita consistencia de escritura.
- COMMAND obtiene lock, libera en finally y falla explícitamente ante timeout.
- Expiración invocada desde mantenimiento y desde `lockSlot` no duplica eventos.
- Reintentos de expiración/retraso no duplican estado, historial ni notificaciones.
- Error entre cambio de estado y append de historial queda reparable mediante la misma clave idempotente.
- Fallo de notificación se informa como parcial y se puede reconciliar sin duplicar transición.
- `readAgendaConfig` nunca ejecuta `initializeSystem`; el comando de inicialización es idempotente y no crea seeds demostrativas.
- `calculateOvertimeReport` no escribe; `persistOvertimeReport` completa filas faltantes y no duplica revisiones.
- `ensureOrderFolder` concurrente no crea dos carpetas para una orden; reintentos reparan subcarpetas faltantes.
- Acciones legacy conservan su contrato hasta completar migración y prueba de consumidores externos.
- F-33: encabezados, IDs y relaciones se validan; ninguna prueba escribe en CATALOG ni recursos ajenos.
- Pruebas Beta no utilizan datos operativos reales y no despliegan Apps Script sin autorización.

## 13. Dictamen

**GOS-DATA-33: DISEÑO COMPLETADO; IMPLEMENTACIÓN BLOQUEADA POR DEPENDENCIAS.**

El diseño separa:
- Lecturas puras de órdenes, configuración de agenda y cálculo de horas extra.
- Comandos de expiración, retrasos, bootstrap, persistencia de reportes y creación/recuperación de carpetas.
- Compatibilidad legacy mediante adaptadores, sin retirar acciones históricas.
- Locks solo en comandos, con idempotencia y recuperación de errores parciales.
- Ownership objetivo GOS-Orders, GOS-Scheduler, GOS-Reports, GOS-Files y GOS-Admin.

Se agregan H-130 (segundo invocador de expiración) y H-131 (FindOrCreate como efecto estructural desde lecturas). No se modifica producción ni se afirma que los triggers reales hayan sido verificados. El siguiente paso no es implementar estas acciones: primero se debe cerrar Gate 0/F-33 y resolver los bloqueos enumerados en este expediente.

---
**Fuentes internas inspeccionadas:** `Instrucciones.md`, `README.MD`, `plan_de_trabajo_gos.md`, `checkpoint.md`, `tareas_pendientes.txt`, `Auditoria.txt`, `Instrucciones.txt`, `ChangesLogs.txt`, `pruebas_beta.md`, `arquitectura_servicios_GOS.md`, `matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md`, `auditoria_efectos_secundarios_consultas_GOS_DATA32_2026-12-01.md`, `auditoria_infraestructura_apps_script_triggers_GOS_2026-12-01.md`, `auditoria_contratos_frontend_api_servicios_F33_2026-12-01.md`, `auditoria_acciones_sin_consumidor_GOS_F33_2026-12-01.md`, `catalogo_persistencia_preliminar_F33_2026-12-01.md`, `matriz_pruebas_F33_Gate0_2026-12-01.md`, `plantilla_investigacion_implementacion.md`, `services/gos/gos-core.js`, `main.js`, `Utilidades/api-config.js` y pruebas mock existentes.
