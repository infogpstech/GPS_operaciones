# Arquitectura de carpetas y estructura de datos de GOS

**Estado:** documento vivo. La estructura descrita debe cotejarse con el árbol real del repositorio y con la hoja de cálculo antes de declarar cualquier inventario como verificado. Actualizar al modificar estructura, tablas, columnas o configuraciones.

## 1. Jerarquía del repositorio

Registrar aquí el árbol real de directorios y archivos de la aplicación, agrupado por responsabilidad, incluyendo interfaces, módulos, servicios, librerías, recursos, configuración, pruebas y documentación. No se deben inventar rutas ni dar por existente una estructura propuesta.

| Ruta / archivo | Tipo / responsabilidad | Consumidores / dependencias | Estado |
|---|---|---|---|
| Raíz: `index.html`, `main.js`, `manifest.json`, `service-worker.js` | Entrada PWA, UI principal y ciclo de caché | Interfaces, recursos, API router | Código presente; sin prueba runtime |
| Raíz: `portal.html`, `migracion.html` | Redirección/compatibilidad de portal y página de migración | `Interfaces/HTML/portal.html`, backend GOS | Revisar rutas y alcance; migración no es flujo certificado |
| `Interfaces/HTML/portal.html` | Portal público cliente | `GOS_CORE.getClientPortalData` | Operativo en código; riesgos XSS/privacidad documentados |
| `Interfaces/vistas/style.css` | Estilos centrales | `index.html`, módulos | Presente; revisar duplicados/backups |
| `Utilidades/api-config.js`, `Utilidades/helpers.js` | Enrutamiento HTTP, utilidades y almacenamiento local | `main.js`, módulos | Presentes; API router aún declara servicios heredados |
| `Motores de negocio/` | agenda, autenticacion, busqueda, consultas, despachador, planificacion, reportes, sincronizacion | `main.js`, utilidades | Varios módulos son stubs; despachador/consultas sí tienen lógica |
| `services/gos/` | `gos-core.js`, `despachador.js` y respaldos `.bkp` | Apps Script GOS monolítico | No es la topología final de ocho deployments |
| `services/GPSpedia/catalog.js` | Fuente CATALOG/GPSpedia incluida | No se localizó importación frontend directa; deployment/consumidor externo no verificado | No eliminar hasta verificar consumidores/deployments |
| `Legacy/` | auth, catalog, feedback, users, write, gpspedia y proyecto imagen | Material heredado y manifest de imagen | No confundir con servicios GOS; revisar referencias antes de retirar |
| `Recursos/` | logos e iconos GOS/PWA SVG/PNG | manifest, index, UI | Presente |
| Documentación raíz | README, Instrucciones, tareas, auditorías, matrices, investigaciones, plan, checkpoint, diario, pruebas Beta | Proceso de desarrollo | Inventario documental; mantener referencias coherentes |
| Ausencias verificadas en árbol | `tests/`, `package.json`, `.clasp.json`, `.github/workflows/`, `appsscript.json` GOS | Harness y despliegue reproducible | Pendiente GOS-RV-021/GOS-RV-079 |
| Respaldos versionados | `index.html.bkp`, `manifest.json.bkp`, `service-worker.js.bkp`, `Motores de negocio/despachador.js.bkp`, `services/gos/despachador.js.bkp` | Comparación y recuperación | No borrar hasta verificar consumidores y respaldo alternativo |

### Criterios de organización
- Interfaces y estilos visuales separados de lógica de negocio y servicios.
- Motores/librerías reutilizables aislados del UI y de proveedores externos.
- Integraciones encapsuladas mediante adaptadores sustituibles.
- Configuración operativa consultada desde el repositorio de configuración centralizado; evitar parámetros dispersos.
- La carpeta oficial del proyecto GOS puede almacenar documentos, evidencias, archivos y respaldos. CATALOG/GPSpedia es read-only y nunca será destino de escritura.

## 2. Inventario de hojas de cálculo

Inventariar la hoja real utilizada por GOS, incluyendo cada pestaña (hoja), su nombre exacto, columnas, orden, cantidad de columnas, tipo/formato, significado, ejemplo no sensible, reglas de validación y módulos que consumen o escriben. El inventario de código se encuentra conciliado en la tabla siguiente y en el expediente F-33; no equivale a inspección runtime del Spreadsheet ni confirma la existencia real de las pestañas.

| Hoja (nombre exacto) | N.º columnas | Finalidad | Estado |
|---|---:|---|---|
| Roles | 4 | Catálogo de roles | Estático en código; sin ID runtime |
| Estados | 4 | Catálogo de estados | Estático en código |
| Prioridades | 4 | Catálogo de prioridades | Estático en código |
| TiposTrabajo | 4 | Tipos y duración base | Estático en código |
| Servicios | 3 | Catálogo de servicios | Estático en código |
| Turnos | 3 | Catálogo de turnos | Estático en código |
| Permisos | 5 | Permisos por rol/módulo/acción | Estático en código; seeds no declaradas |
| Auditoria | 6 | Eventos de auditoría | Sin ID propio |
| Logs | 6 | Errores/logs | Sin ID propio |
| Sectores | 3 | Divisiones operativas | Estático en código |
| Usuarios_Sectores | 3 | Relación usuario-sector | Sin ID; valores texto |
| RecepcionVehiculos | 10 | Recepción y evidencias | Estático en código; binarios/JSON por revisar |
| UbicacionesGuardadas | 7 | Ubicaciones de instalación | Estático en código |
| Indisponibilidad | 8 | Ausencias y disponibilidad | Estático en código |
| Ordenes_Trabajo | 25 | Ejecución OT vinculada a OI | FK OI_ID no declarada |
| Firmas_Tecnicos | 2 | Firma guardada por técnico | Sin ID; técnico por nombre |
| Historial_Viajes_Especiales | 6 | Rotación de viajes | Estático en código |
| Configuracion | 4 | Parámetros y contadores | Clave natural sin unicidad declarada |
| Ordenes | 31 | Orden de instalación/agenda | Estático en código |
| Historial_Estados | 7 | Eventos de transición | Sin ID de evento |
| Tecnicos | 6 | Técnicos y ubicación | Estático en código |
| Estadisticas | 9 | Agregados de desempeño | Sin ID |
| Ordenes_Archivo | ND | Archivo de órdenes | Sin encabezados explícitos |
| Notificaciones | 5 | Notificaciones operativas | Sin ID/deduplicación |
| Clientes | 8 | Directorio de clientes | Sin ID |
| Reporte_Horas_Extras | 4 | Cierre mensual de horas | Sin ID/versionado |
| Usuarios | ND | Consulta local usada por lockSlot | Sin encabezados declarados |
| Log_Rendimiento | 13 | Mediciones por orden/técnico | ID reutiliza OI; no ID evento |

### Plantilla de definición por hoja

Para cada pestaña, completar una tabla de columnas:

| N.º | Nombre exacto de columna | Tipo / formato | Información guardada y propósito | Reglas / valores permitidos | Consumidores |
|---:|---|---|---|---|---|
| — | Pendiente de inspección | — | — | — | — |

No publicar identificadores de recursos, enlaces directos, credenciales ni información sensible en este documento.

## 3. Hoja de CONFIGURACIÓN

**Debe existir una pestaña dedicada a configuración operativa** (nombre exacto por confirmar en la inspección). No declarar como implementada hasta verificarlo.

### Parámetros que deben centralizarse
- Duraciones estimadas y tolerancias por tipo de servicio/instalación.
- Criterios y límites de asignación, prioridades, carga, disponibilidad y reprogramación.
- Sectores, reglas territoriales y parámetros de rutas, distancias y estimaciones.
- Horarios laborales, jornadas, pausas, ventanas y restricciones de calendario.
- Umbrales y reglas para retrasos, alertas, vencimientos y notificaciones.
- Checklist, evidencias obligatorias y criterios de validación por tipo de trabajo.
- Parámetros de motores (OCR, cálculo, detección, etc.) y activación de funcionalidades, cuando proceda.
- Valores predeterminados y ajustes de comportamiento que puedan ser modificados por operación sin editar código.

### Modelo de registro de configuración (propuesta, no esquema confirmado)

| Campo sugerido | Propósito |
|---|---|
| Clave | Identificador único del parámetro |
| Valor | Valor actual |
| Tipo | Tipo de dato / validación |
| Grupo | Agrupación lógica |
| Descripción | Explicación de efecto y uso |
| Unidad | Unidad de tiempo, distancia, porcentaje, etc. |
| Valor predeterminado | Valor seguro de fallback |
| Activo | Permite activar/desactivar parámetros cuando corresponda |
| Actualizado | Fecha de modificación |
| Actualizado por | Actor autorizado, si se implementa auditoría |

El modelo sugerido no obliga a usar estas columnas literalmente; deberá adaptarse a la estructura existente, manteniendo validación, trazabilidad y permisos. Secretos y credenciales no deben almacenarse en una hoja accesible de configuración.

## 4. Motores propios y componentes abiertos

| Motor / librería | Prioridad / criterio |
|---|---|
| OCR | Evaluar procesamiento local, extracción y normalización propias, con revisión humana y confianza; no depender de una API pagada para el flujo esencial. |
| Rutas y estimaciones | Separar cálculos propios y proveedor de datos/ruteo; evaluar datos abiertos y ejecución local, diferenciando distancia geográfica de distancia vial. |
| Asignación | Reglas y puntuación explicables, restricciones y decisiones manuales, parametrizadas. |
| Reglas y validaciones | Librería interna reutilizable, configuración externa y pruebas unitarias. |
| Evidencias | Gestión independiente del UI; binarios en Drive oficial GOS y metadatos/relaciones en Spreadsheet GOS. CATALOG no es destino. |
| Datos y sincronización | APIs internas, validación, idempotencia, control de errores y cola offline según viabilidad. |

Los repositorios externos son referencia o componentes opcionales sujetos a evaluación de licencia, costo de operación, seguridad, compatibilidad, mantenimiento, límites y posibilidad de reemplazo. No asumir que un servicio gratuito es ilimitado o tiene SLA.

## 5. Proceso de actualización

1. Inspeccionar el árbol real, la hoja y sus pestañas/columnas.
2. Registrar estructura exacta y significado, evitando datos sensibles.
3. Verificar la documentación contra código y esquema real.
4. Actualizar este archivo, checkpoint, auditoría y changelog cuando corresponda.
5. Registrar los cambios de esquema y su impacto, validación y compatibilidad.

## 6. Pendiente de verificación

- Inventario de carpetas/archivos reales y dependencias.
- Nombres exactos de pestañas, cantidad y nombres de columnas y semántica.
- Existencia y estructura actual de la pestaña de configuración.
- Parámetros actualmente incrustados en el código que deben migrarse a configuración.
- Validación, permisos y trazabilidad para editar la configuración.
- Política viable de almacenamiento de evidencias sin Google Drive.


## 7. Premisa de inicialización de GOS
La hoja de cálculo de GOS se considera inicialmente vacía: no se presupone que existan pestañas, encabezados o columnas. El esquema objetivo deberá diseñarse y documentarse y el propio GOS lo construirá mediante FindOrCreate. Inicialización y normalización son requisitos, no se confirman implementados.

### Requisitos FindOrCreate
- Inicializar cada pestaña declarada, creándola si falta.
- Crear encabezados/columnas en orden establecido y normalizarlos, preservando datos.
- Verificar y reparar faltantes de manera idempotente y segura.
- Definir claves, IDs, relaciones, validaciones e integridad.
- Crear filtros y ordenamientos sin reordenar destructivamente ni romper registros.
- Inicializar CONFIGURACIÓN con parámetros operativos, defaults, validación y permisos.
- Registrar versión de esquema, diagnóstico, fallos y resultados; manejar concurrencia y migración incremental.
- Si falla una estructura crítica, reportar error y evitar operar con una base parcialmente inicializada.

El inventario refleja esquema objetivo y estado de verificación, no un supuesto esquema preexistente.




## 8. Inventario estático de esquema detectado en backend — 2026-11-30

**Estado: detectado en código; NO cotejado con el Spreadsheet real.** No interpretar esta lista como prueba de existencia de pestañas ni como esquema productivo confirmado.

Pestañas referenciadas por `findOrCreateSheet` en `services/gos/gos-core.js`:
- Roles, Estados, Prioridades, TiposTrabajo, Servicios, Turnos, Permisos.
- Auditoria, Logs, Sectores, Usuarios_Sectores.
- RecepcionVehiculos, UbicacionesGuardadas, Indisponibilidad.
- Ordenes_Trabajo, Firmas_Tecnicos, Historial_Viajes_Especiales.
- Configuracion, Ordenes, Historial_Estados, Tecnicos, Estadisticas.
- Ordenes_Archivo, Notificaciones, Clientes, Reporte_Horas_Extras, Usuarios, Log_Rendimiento.

El inicializador actual `initializeSystem()` declara 17 pestañas; varias de las demás se crean o se esperan desde handlers separados. Las columnas explícitas encontradas, riesgos y consumidores están documentados en `investigacion_F33_esquema_declarativo_2026-11-30.md`.

### Hallazgos de implementación actual
- `findOrCreateSheet` crea encabezados/formato únicamente al crear una pestaña; no repara encabezados existentes.
- `getHeaderMap` solo recorta espacios; no detecta colisiones Unicode, vacíos ni duplicados.
- No hay versión del esquema ni registro formal de migraciones.
- Algunos consumidores usan índices físicos fijos, por lo que no se debe reordenar columnas automáticamente.
- `Configuracion` es el nombre usado en código; se conserva provisionalmente por compatibilidad.
- El Spreadsheet real y sus encabezados siguen pendientes de inspección autorizada.


## 9. Inicialización declarativa de la carpeta Drive GOS

Premisa confirmada por el usuario (2026-11-30): la carpeta de Drive GOS está vacía, igual que el Spreadsheet. La jerarquía de carpetas requerida debe ser creada por el propio código mediante un inicializador FindOrCreate; no se presupone que existan subcarpetas previas.

### Requisitos de diseño
- Mantener un registro declarativo de la jerarquía: nombre lógico, nombre visible, carpeta padre, propósito y estado requerido.
- Implementar FindOrCreateFolder (o equivalente) separado de SchemaInitializer para Sheets.
- Buscar cada carpeta dentro de su padre esperado; reutilizarla si existe y crearla solo si falta. No buscar únicamente por nombre global, porque pueden existir carpetas homónimas en ramas distintas.
- Crear los padres faltantes antes que los hijos; repetir el proceso sin crear duplicados.
- Coordinar inicialización y reintentos, registrar errores y no marcar bootstrap como completo si falta una carpeta crítica.
- No exponer IDs ni enlaces de recursos Drive/Sheets en esta documentación; conservarlos únicamente en código/configuración autorizada.

La carpeta oficial GOS sí autoriza guardar documentos, evidencias, archivos y respaldos; CATALOG nunca será destino. BackupManager debe corregirse y certificarse para cobertura, integridad y restauración.


## 10. Contrato mínimo obligatorio de cada hoja
Cada hoja declarada en el esquema de GOS deberá especificar:
- Columnas y encabezados canónicos, normalizados, completos y únicos.
- Estilo uniforme de la fila de encabezados, aplicado desde el inicializador y reparable de forma segura.
- Filtro configurado sobre el rango correcto, sin duplicados.
- Columna ID propia, única y estable, independiente del número de fila. El método y formato de generación se definen en un contrato central; no usar el índice de fila como identificador.
- Relaciones con otras tablas, cuando correspondan, declaradas con campos origen/destino, cardinalidad, obligatoriedad y reglas de integridad. Las tablas sin relación deben justificar su independencia.

Estos metadatos deben residir en SchemaRegistry y ser aplicados por FindOrCreate. La inicialización repetida no debe duplicar filtros ni columnas y debe validar unicidad y referencias. El diseño de estilos debe ser legible y consistente en todas las hojas.

## 11. Política de almacenamiento y respaldos — aclaración (2026-11-30)
GOS dispone de su propia carpeta oficial de proyecto en Drive y puede guardar respaldos dentro de ella, preferentemente en una subcarpeta dedicada `Backups`. La prohibición de almacenamiento aplica a las carpetas y recursos de consulta de GPSpedia/CATALOG, que son exclusivamente read-only y no deben recibir respaldos, evidencias ni archivos operativos de GOS.

El destino debe resolverse desde la configuración efectiva de GOS y validarse antes de escribir. No se debe utilizar el Drive de CATALOG como fallback. La existencia de `ROOT_FOLDER_ID` en código no sustituye la verificación de su valor efectivo.


---

## Addendum vigente — almacenamiento y límites GOS/CATALOG (2026-11-30)

Este addendum sustituye cualquier frase histórica del documento que prohíba de forma general el uso de Google Drive para GOS.

- La carpeta oficial del proyecto GOS puede almacenar documentos, archivos operativos, fotografías, firmas, evidencias y respaldos, conforme a la jerarquía declarada y permisos definidos.
- Los recursos y carpetas de consulta técnica de GPSpedia/CATALOG son exclusivamente de lectura desde GOS. No se escriben allí datos, respaldos, evidencias ni archivos operativos.
- La raíz de GOS debe resolverse desde configuración estructural confiable del proyecto, no desde una celda operativa que pueda redirigirla.
- El Spreadsheet y la carpeta GOS se inicializan desde código mediante FindOrCreate idempotente; los metadatos/referencias de archivos se guardan en Sheets y los binarios en Drive oficial GOS.
- No se necesita conexión directa de ChatGPT a Google Drive/Workspace para escribir o revisar código Apps Script ni para construir pruebas mock. Las operaciones runtime reales solo se declaran probadas cuando se ejecutan realmente en el entorno Google.


## 12. Arquitectura de servicios GOS
La definición de dominios y sus responsabilidades se documenta en `arquitectura_servicios_GOS.md`. El documento distingue:
- Ocho dominios lógicos propios GOS.
- Adaptador externo GPSpedia-ReadOnly, exclusivamente CATALOG.
- Infraestructura compartida de datos, esquema, migraciones, locking, configuración, auditoría, logs y notificaciones.
- Estado actual del monolito GOS_CORE y migración por fases.

La topología aprobada exige ocho servicios GOS independientes, cada uno con su propio deployment de Apps Script y configuración. No se afirma que ya estén desplegados. El frontend centralizará las URLs en un único ServiceRouter; CATALOG será una integración externa read-only y no un noveno servicio. La independencia física no se pospone: la integridad se protege asignando un único servicio escritor por entidad y definiendo idempotencia/compensaciones para operaciones entre dominios, porque ScriptLock no se comparte entre proyectos. Gate 0, F-33 y GOS-RV-045 (migración de usuarios) son dependencias previas a habilitar operaciones productivas; GOS-RV-040 está resuelto a nivel de política simple.


## 13. Revalidación del árbol y esquema estático (2026-12-01)

La inspección del árbol Git completo en `v1_work` encontró 115 entradas. La tabla de la sección 1 agrupa la estructura real; la sección 2 enumera las 28 tablas/recurso deducidas del código. Ninguna de estas tablas se considera verificada en Google Sheets porque no se ejecutó ni consultó el Spreadsheet real.

El detalle de columnas, relaciones candidatas, defectos de IDs, inicialización, consumidores y pruebas se encuentra en `inventario_esquema_tablas_columnas_GOS_F33_2026-12-01.md`.

**Conciliación:** 17 tablas en initializeSystem + 24 nombres literales de findOrCreateSheet, con 13 nombres compartidos = 28 nombres distintos en la unión. 4 tablas del inicializador se procesan por el bucle dinámico y 11 tablas usadas por llamadas literales no aparecen en el inicializador.

**Estado:** inventario estático actualizado; contrato F-33 y verificación runtime continúan pendientes.


## 14. Revalidación de fronteras de persistencia — GOS-DATA-34 (2026-12-01)

- El backend GOS actual con acceso directo a Sheets/Drive está concentrado en `services/gos/gos-core.js`; `services/gos/despachador.js`, los motores y el frontend inspeccionados no abren directamente recursos Google.
- El portal operativo usa `routeAction` hacia GOS_CORE.
- La capa Database de gos-core no es read-only: `getTableValues` y `getColHeaders` llaman `findOrCreateSheet`; pueden crear pestañas desde una lectura.
- GOS aún usa la hoja externa Users para cuentas y tiene un acceso local a Usuarios sin encabezados en lockSlot. No se debe incorporar ninguna de estas fuentes al esquema final sin contrato y migración aprobados.
- `Utilidades/api-config.js` conserva servicios heredados. En `main.js` se localizaron 60 llamadas GOS_CORE, una AUTH/login y una CATALOG/getCatalogData. CATALOG es la única integración GPSpedia permitida y debe ser read-only desde GOS.
- `services/GPSpedia/catalog.js` y `Legacy/*` tienen persistencia propia; se excluyen del SchemaRegistry GOS y no se deben modificar como parte de migraciones GOS.
- `handleGetOrCreateOrderFolder` puede tomar RootFolderId de Configuracion operativa. La raíz Drive debe ser estructural y no redirigible por parámetros operativos; la configuración efectiva no se verificó.
- Los deployments externos/Legacy no se inspeccionaron; la presencia de código versionado no demuestra que estén activos.
- H-132 a H-135 y correctivos GOS-DATA-35..39 quedan registrados en el expediente de auditoría y tareas pendientes.
