# GOS-DATA-34 — Auditoría de límites de persistencia y dependencias fuera del núcleo GOS

**Fecha:** 2026-12-01  
**Rama:** `v1_work`  
**Estado:** AUDITORÍA ESTÁTICA COMPLETADA; correcciones y migraciones pendientes.  
**Alcance:** rastreo de accesos a Google Sheets/Drive y rutas API fuera del núcleo, clasificación de código operativo GOS frente a servicios externos/legacy y conciliación de tareas de seguridad heredadas con la política normativa vigente.  
**Límite:** no se inspeccionaron deployments reales, Script Properties de Google ni datos de Sheets/Drive.

## 1. Línea base verificada

- HEAD de partida de `v1_work`: `8c220cdbfe9234ee79cdba784889dafeeffa2f8c`.
- `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Comparación `main...`v1_work`: 700 commits adelante, 0 detrás. No se modificó `main`.
- Árbol Git de `v1_work`: 136 entradas, incluyendo código, documentación, recursos y pruebas.
- Se inspeccionaron los archivos activos de frontend, API, portal, motores y servicios, además de los módulos legacy y la fuente CATALOG que podían confundirse con persistencia GOS.

## 2. Resultado principal: frontera real de persistencia

### 2.1 Backend GOS operativo versionado

`services/gos/gos-core.js` es el único archivo del servicio GOS inspeccionado que contiene accesos directos a `SpreadsheetApp`, `DriveApp`, `PropertiesService`, `LockService` y operaciones de escritura/lectura de hojas. El archivo concentra:
- configuración estructural y apertura de recursos;
- `findOrCreateSheet` y la capa `Database`;
- los 50 handlers del dispatcher;
- generación de respaldos y operaciones de carpetas;
- usuarios externos, órdenes, recepción, agenda, reportes, auditoría y logs.

`services/gos/despachador.js` contiene lógica de cálculo y selección, pero no invoca directamente APIs de persistencia de Google. Los módulos de `Motores de negocio/`, `Utilidades/helpers.js`, `main.js`, `index.html`, `portal.html`, `migracion.html` y `service-worker.js` no muestran accesos directos a Sheets/Drive en los archivos inspeccionados.

El portal operativo `Interfaces/HTML/portal.html` consulta mediante `routeAction('GOS_CORE', 'getClientPortalData', ...)`; no abre Sheets/Drive desde el navegador.

### 2.2 Hallazgo H-132 — capa Database no es read-only

En `services/gos/gos-core.js`:
- `Database.getTableValues(tableName)` llama `findOrCreateSheet(tableName)` antes de leer.
- `Database.getColHeaders(tableName)` hace lo mismo.
- `findOrCreateTable`, `appendRow`, `updateCell` y `deleteRow` también delegan en `findOrCreateSheet`.

Por tanto, una llamada nominal de lectura a `Database.getTableValues` o `getColHeaders` puede crear una pestaña ausente. Esto amplía H-131: no es únicamente un efecto de cuatro handlers, sino una propiedad del wrapper de persistencia. La futura separación QUERY/COMMAND debe ofrecer un acceso read-only que falle explícitamente ante recursos inexistentes, y mantener la creación en el inicializador/comandos.

La capa actual tampoco valida centralmente encabezados, tipos, IDs, relaciones, claves únicas, idempotencia ni ownership. Sus métodos genéricos no constituyen todavía un repositorio F-33 seguro.

### 2.3 Hallazgo H-133 — origen de usuarios duplicado y externo

- `getGpsPediaUsersSheet()` abre la hoja `Users` de la fuente externa GPSpedia. Los handlers de consulta/CRUD/contraseña de GOS siguen dependiendo de ella.
- `handleLockSlot` accede a una hoja local `Usuarios` mediante `findOrCreateSheet("Usuarios")`, sin declarar encabezados, y después espera `Nombre_Usuario` y `Sector`.
- El inicializador de GOS no declara un esquema de `Usuarios` local.

Esto no es una fuente única: el CRUD de cuentas consulta/escribe la hoja externa, mientras el bloqueo de agenda intenta leer otra hoja local sin esquema. No se debe crear una hoja local vacía ni redirigir escrituras hasta aprobar el contrato de Usuarios/Credenciales y su migración reversible. GPSpedia/CATALOG permanece read-only desde GOS.

### 2.4 Hallazgo H-134 — destino Drive puede ser redirigido por configuración operativa

El núcleo lee `ROOT_FOLDER_ID` desde Script Properties con fallback de configuración y `handleGetOrCreateOrderFolder` prioriza el parámetro `RootFolderId` obtenido de `handleGetSystemConfig()` antes de usar la raíz estructural. La política normativa exige que la raíz GOS provenga de configuración estructural confiable y que no pueda ser redirigida por una celda operativa. No se verificó el valor efectivo de Script Properties ni el destino real.

La corrección debe validar el destino oficial GOS en código/configuración estructural y eliminar el override operativo de la ruta de creación, sin publicar identificadores ni enlaces en documentación. No ejecutar operaciones Drive reales hasta la validación runtime autorizada.

## 3. Rutas API y dependencias de servicios

### 3.1 Llamadas desde el frontend GOS

El análisis estático de `main.js` encontró 62 llamadas literales a `routeAction`, agrupadas así:

| Servicio | Llamadas | Acciones distintas |
|---|---:|---:|
| GOS_CORE | 60 | 38 |
| AUTH | 1 | 1 (`login`) |
| CATALOG | 1 | 1 (`getCatalogData`) |
| **Total** | **62** | **40 pares servicio/acción** |

No se localizaron llamadas literales desde `main.js` a WRITE, USERS o FEEDBACK.

### 3.2 Hallazgo H-135 — API config conserva servicios GPSpedia heredados

`Utilidades/api-config.js` todavía declara los servicios AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE. El frontend GOS observado utiliza actualmente GOS_CORE, CATALOG y AUTH/login. Las claves WRITE, USERS y FEEDBACK no tienen consumidor literal en `main.js`, pero sus endpoints siguen configurados.

La norma vigente establece que GPSpedia se utiliza exclusivamente mediante CATALOG read-only y que GOS debe mantener su propia operación de cuentas. La ruta AUTH/login actual no equivale a una autenticación GOS propia. La transición requiere preparar el servicio GOS-Auth previsto en la arquitectura y migrar login de manera controlada; no basta con borrar la clave AUTH ni retirar servicios antes de comprobar todos los consumidores. WRITE/USERS/FEEDBACK deben permanecer identificados como configuración heredada no utilizada por el frontend activo hasta concluir inventario externo y limpieza autorizada.

La topología actual tampoco demuestra que existan los ocho deployments independientes: `api-config.js` solo muestra GOS_CORE como endpoint GOS. No crear ni asumir deployments por la sola presencia de la arquitectura objetivo.

### 3.3 Código CATALOG y Legacy: exclusión del esquema GOS

La inspección detectó operaciones directas de Sheets/Drive en:
- `services/GPSpedia/catalog.js`;
- `Legacy/auth/auth.js`;
- `Legacy/users/users.js`;
- `Legacy/write/write.js`;
- `Legacy/feedback/feedback.js`;
- `Legacy/catalog/catalog.js`;
- módulos de la PWA histórica `Legacy/gpspedia/`.

Estos archivos contienen código de servicios GPSpedia o módulos heredados, no son persistencia del backend GOS. En particular, `services/GPSpedia/catalog.js` incluye su propia persistencia y operaciones de mantenimiento del catálogo; esto no convierte a GOS en escritor de CATALOG. La regla aplicable es que el cliente GOS solo consume la acción CATALOG autorizada en modo lectura. No incorporar hojas de GPSpedia/Legacy al SchemaRegistry GOS, no modificar esos servicios en una tarea GOS y no asumir que los despliegues Legacy están activos: su estado real no fue comprobado.

## 4. Conciliación de política normativa y tareas históricas

La sección **“Política de seguridad básica y rendimiento GOS (2026-12-01)”** de `Instrucciones.md` prevalece sobre las tareas históricas contradictorias.

Por tanto, los siguientes requisitos heredados no deben seguir tratándose como bloqueos técnicos vigentes:
- middleware de autenticación/sesión en cada petición de `doPost`;
- actor firmado, claims o validación de sesión en cada servicio;
- RBAC/autorización ejecutada por el backend en cada acción;
- KDF deliberadamente costoso, tokens complejos, handshake o validaciones remotas repetidas.

La norma vigente asigna la organización de roles, privilegios y visibilidad al frontend, mantiene los servidores como capa ligera de comunicación con Sheets y permite solo validaciones técnicas mínimas de integridad. Para contraseñas, exige hash sencillo, no texto claro, y documentar sus limitaciones. Esta decisión no elimina los requisitos de integridad de esquema, tipos, IDs, referencias, payloads imprescindibles ni prevención de corrupción accidental.

No borrar los registros históricos. Añadir la clasificación **SUPERSEDIDO POR POLÍTICA VIGENTE 2026-12-01** a los bloqueos anteriores que exijan seguridad de servidor más avanzada. La migración de Users externo a persistencia GOS propia y la limpieza de rutas AUTH heredadas siguen pendientes por independencia de datos, no por imponer middleware de sesión.

### Observación de pruebas

`tests/gos/static-audit.test.js` contiene una prueba denominada “baseline risk marker” para la ausencia de validación de sesión confiable antes del dispatcher. La aserción describe un comportamiento que la política vigente acepta expresamente; el nombre “risk marker” resulta contradictorio. Debe renombrarse en una tarea de saneamiento del harness como comprobación de conformidad con la política, sin introducir middleware ni cambiar producción.

## 5. Matriz de frontera y tratamiento

| Componente | Persistencia directa | Clasificación | Tratamiento F-33 |
|---|---|---|---|
| `services/gos/gos-core.js` | Sí, Sheets/Drive/Properties/Lock | Backend GOS actual | Fuente principal para SchemaRegistry, migraciones y pruebas |
| `services/gos/despachador.js` | No | Motor GOS local | Mantener lógica pura; contratos de entrada/salida por separado |
| `main.js` | No | Frontend GOS | Usar ServiceRouter; eliminar dependencias legacy en fases controladas |
| `Utilidades/api-config.js` | No | Enrutador de servicios | Conservar CATALOG read-only; migrar AUTH a GOS-Auth y retirar servicios heredados tras inventario |
| `Interfaces/HTML/portal.html` | No | Portal GOS | Consulta por API GOS_CORE |
| `Motores de negocio/`, `Utilidades/helpers.js` | No, en archivos inspeccionados | Lógica de frontend | No crear fuentes paralelas de persistencia |
| `services/GPSpedia/catalog.js` | Sí | Código del servicio externo CATALOG | Excluir de esquema GOS; acceso GOS exclusivamente read-only |
| `Legacy/*` | Sí en varios módulos | Código heredado/GPSpedia | Excluir del esquema GOS; verificar despliegues antes de retirar |

## 6. Tareas correctivas y criterios

1. **H-132 / GOS-DATA-35:** separar repositorio read-only del repositorio mutador; garantizar que lecturas no creen pestañas.
   - Aceptación: leer tabla ausente devuelve error explícito; no crea hojas; comandos de inicialización son los únicos que crean/reparan.
2. **H-133 / GOS-DATA-36:** definir Usuarios y Credenciales GOS, su propiedad y migración reversible desde Users externo; resolver la hoja local Usuarios de lockSlot.
   - Aceptación: una sola fuente GOS para perfil/sector y credenciales; no hay escritura GOS a GPSpedia; rollback documentado.
3. **H-134 / GOS-DATA-37:** fijar raíz estructural Drive GOS y retirar override desde Configuracion operativa.
   - Aceptación: destino no redirigible por parámetros operativos; prueba mock de destino inválido; no fallback a CATALOG.
4. **H-135 / GOS-DATA-38:** migrar AUTH/login a GOS-Auth y retirar endpoints heredados WRITE/USERS/FEEDBACK tras inventario de consumidores.
   - Aceptación: GOS conserva CATALOG read-only como única integración GPSpedia; no se rompen rutas Legacy aún consumidas externamente.
5. **GOS-DATA-39:** renombrar la prueba estática que llama “risk marker” a la ausencia de sesión en el dispatcher, alineándola con la política vigente sin agregar autenticación de servidor.

Dependencias comunes: F-33/Gate 0, contratos y propiedad de datos, investigación específica, backup íntegro de los archivos a modificar, pruebas mock, comparación manual y Code Review. Ninguna tarea autoriza escrituras reales ni despliegue Apps Script por sí sola.

## 7. Dictamen

**GOS-DATA-34: AUDITORÍA ESTÁTICA COMPLETADA.** La frontera de persistencia del GOS actual está concentrada en `services/gos/gos-core.js`, pero la capa Database permite crear recursos desde lecturas, persiste dependencia de Users externo, y la configuración Drive admite una redirección desde parámetros operativos. El frontend aún conserva AUTH/login y claves de servicios heredados. Los componentes Legacy y el servicio CATALOG deben excluirse de la definición de persistencia GOS.

Gate 0/F-33 sigue abierto. No se modificó código, configuración, tests ni endpoints; no se conectó Google Sheets/Drive, no se ejecutaron pruebas Beta, no se crearon recursos ni se desplegó Apps Script.
