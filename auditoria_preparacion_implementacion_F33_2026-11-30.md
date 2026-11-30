# Auditoría de preparación para iniciar implementaciones — GOS / F-33

**Fecha:** 2026-11-30  
**Repositorio:** `infogpstech/GPS_operaciones`  
**Rama inspeccionada:** `v1_work`  
**HEAD remoto verificado:** `25bb6972b42c2b34744c487d9873974f647e13ae`  
**HEAD de `main`:** `be1d051e85f2eb296171e88a5b08a6b9144b5dec`  
**Comparación:** `v1_work` está 79 commits adelante y 0 detrás de `main`.  
**Dictamen general:** **NO LISTO para iniciar cambios funcionales de F-33 sobre recursos reales.** La rama y la documentación están disponibles, pero faltan decisiones de destino, diseño completo, pruebas aisladas y acceso runtime. Se puede continuar con preparación técnica y pruebas simuladas una vez cerrado el diseño pendiente.

## 1. Alcance y método

Se verificó el estado remoto de GitHub, el árbol completo de la rama, el historial del último commit y los documentos obligatorios en el orden normativo: `Instrucciones.md`, `README.MD`, `checkpoint.md`, `plan_de_trabajo_gos.md`, `tareas_pendientes.txt`, `Auditoria.txt`, `Instrucciones.txt`, `arquitectura_estructura_GOS.md`, `ChangesLogs.txt`, investigación F-33, plantilla de investigación y auditoría integral. Se inspeccionó además el código de `services/gos/gos-core.js`, configuración y árbol de archivos.

La confirmación del usuario de que el Spreadsheet y la carpeta raíz de GOS están vacíos se conserva como dato proporcionado por el usuario; no se presenta como verificación directa de Google.

## 2. Estado de GitHub y documentación

- `v1_work` existe y es la rama de trabajo indicada.
- `main` permanece intacta; la comparación muestra 79 commits de adelanto y ninguno de atraso.
- El HEAD anotado en el checkpoint previo no coincide con el HEAD remoto actual. Debe corregirse y verificarse en cada checkpoint.
- Se leyó la documentación base en el orden obligatorio. También se consultaron los expedientes específicos de F-33, investigación FSM y auditoría integral.
- El árbol remoto contiene los documentos normativos y de continuidad requeridos.
- La lista de documentación no sustituye la inspección de código y dependencias específicas de cada implementación.

**Resultado:** control documental y rama de trabajo disponibles; checkpoint necesita sincronización con el HEAD actual.

## 3. Bloqueos de configuración y acceso

### 3.1 Destino de Spreadsheet no resuelto — BLOQUEANTE

Se detectó una discrepancia entre el Spreadsheet indicado en `README.MD` y el valor alternativo de `SPREADSHEET_ID` en `services/gos/gos-core.js`. El código permite que una Script Property llamada `SPREADSHEET_ID` sobrescriba el valor alternativo, pero no se pudo consultar el valor efectivo de esa propiedad.

Por tanto, todavía no se puede demostrar que el backend apunte al Spreadsheet vacío que confirmó el usuario. No ejecutar inicializadores ni escrituras reales hasta resolver y documentar un único destino canónico y verificar que la propiedad efectiva coincide.

También deben verificarse `ROOT_FOLDER_ID` y `GPSPEDIA_SPREADSHEET_ID` en el entorno de Apps Script, sin publicar sus identificadores en documentación abierta.

### 3.2 Google Drive / Sheets — BLOQUEANTE para pruebas reales

El plugin/conector Google Drive aparece `DISABLED_BY_ADMIN`, con instalación no disponible. No es posible desde este entorno:
- inspeccionar el Spreadsheet y las carpetas reales;
- consultar Script Properties o permisos efectivos;
- ejecutar `SpreadsheetApp` o `DriveApp` contra el entorno productivo;
- validar creación, filtros, formatos, IDs, relaciones o concurrencia en Google.

La afirmación de que los recursos están vacíos proviene del usuario; no sustituye la verificación del destino configurado.

### 3.3 Configuración de Apps Script y despliegue — INCOMPLETO

En el árbol no se encontró configuración de despliegue para el servicio GOS (`.clasp.json`, manifiesto `appsscript.json` de GOS ni instrucciones reproducibles de despliegue). El único `appsscript.json` encontrado está dentro de `Legacy/imagen` y no acredita la configuración del backend GOS.

Se debe documentar el proyecto Apps Script correspondiente, sus archivos fuente sincronizados, runtime, zona horaria, servicios avanzados si se requieren, permisos OAuth, propiedades de script, despliegue activo y procedimiento de publicación. No copiar credenciales ni secretos al repositorio.

## 4. Estado técnico de F-33

Inspección de `services/gos/gos-core.js`:

1. `findOrCreateSheet()` solo crea encabezados, estilo, congelación y filtro cuando crea una pestaña nueva. No repara una pestaña existente con encabezados vacíos/incompletos ni normaliza el contrato.
2. `initializeSystem()` declara 17 pestañas; el backend contiene más nombres de tablas y accesos dispersos. El esquema central completo no está terminado.
3. `getHeaderMap()` solo aplica `trim()`; no detecta encabezados vacíos, duplicados ni colisiones por normalización.
4. No se encontró `SchemaRegistry`, `MigrationRegistry` ni versionado formal de esquema implementado.
5. `getNextId()` utiliza contadores en `Configuracion`, pero no constituye un contrato global de IDs por tabla ni valida unicidad en las tablas destino.
6. Hay handlers con creación implícita de hojas sin encabezados y accesos por índices físicos. Falta completar el mapa de consumidores y plan de compatibilidad.
7. `Database` es una abstracción parcial; muchos handlers acceden directamente a Spreadsheet.
8. `initializeSystem()` agrega semillas de catálogos, pero también asociaciones de usuario-sector de ejemplo. Deben separarse los catálogos aprobados de cualquier dato operativo/demo.
9. La jerarquía Drive se crea actualmente desde el handler de carpetas de órdenes. No existe un inicializador independiente y declarativo de la estructura completa solicitada.
10. El contrato de IDs, matriz de relaciones, cardinalidades, nulabilidad, integridad y excepciones de tablas independientes sigue pendiente.
11. Faltan las definiciones completas de las tablas identificadas previamente como incompletas, incluidas `Usuarios` y `Ordenes_Archivo`, y el mapa de columnas/consumidores de todas las tablas.

### Requisitos de esquema todavía no implementados

- Encabezados canónicos completos, normalizados, no vacíos ni duplicados.
- Estilo uniforme de encabezados.
- Filtros idempotentes y aplicados al rango correcto.
- Columna ID única y estable por tabla, independiente de la posición física.
- Relaciones declarativas basadas en IDs estables y validadas.
- Registro central de restricciones, claves únicas/foráneas y reglas de validación.
- Migraciones aditivas, versionadas, reintentables y no destructivas.
- Inicializador separado de Sheets y de carpetas Drive, coordinados por bootstrap.
- Estado de bootstrap que no marque éxito si falla un recurso crítico.

## 5. Riesgos preexistentes que deben resolverse antes de activar F-33

### 5.1 Escritura de respaldos en Drive — CONFLICTO CON LA NORMA

`BackupManager.generateBackup()` sigue presente y está expuesto como acción `generateBackup` en `doPost`. `BackupStorageDestination.save()` crea una carpeta `Backups` y un archivo JSON dentro de Drive. La carpeta oficial GOS es un destino permitido; no obstante, la implementación actual es incompleta: serializa solo diez hojas, absorbe errores individuales y puede presentar un respaldo parcial como exitoso. No debe certificarse hasta completar cobertura, detección de errores, validación de destino GOS y restauración. Nunca usar CATALOG.

### 5.2 Bloqueo global de acciones

`doPost()` adquiere ScriptLock para casi todas las acciones, incluidas lecturas, con excepción de `getTechnicalConsultation`. El diseño F-33 debe evitar locks anidados y definir claramente el límite de concurrencia del bootstrap. No asumir que el lock de un proyecto Apps Script coordina otros proyectos.

### 5.3 Jerarquía Drive existente

El handler actual crea carpetas por orden y subcarpetas `Fotografías`, `PDF`, `Documentación` y `Evidencias`. Esta lógica no equivale al inicializador raíz declarativo. La carpeta oficial GOS sí autoriza almacenar archivos y evidencias; CATALOG nunca será destino.

## 6. Infraestructura de pruebas y validación

En el árbol de `v1_work` no se encontró:
- directorio o archivos de pruebas unitarias/integración;
- `package.json` o configuración de runner;
- configuración de CI/workflows;
- configuración de clasp/manifiesto Apps Script para GOS.

No hay evidencia registrada de pruebas automatizadas de F-33. Antes de implementar se debe establecer un harness reproducible con mocks de `SpreadsheetApp`, `DriveApp`, `LockService` y `PropertiesService`, sin conectar ni escribir en recursos reales.

Cobertura mínima:
- Spreadsheet vacío y raíz Drive vacía;
- segunda/tercera ejecución idempotente;
- hojas y carpetas parcialmente creadas;
- padres faltantes y nombres iguales bajo padres distintos;
- encabezados vacíos, duplicados y normalizados;
- columnas extra/reordenadas sin cambios destructivos;
- IDs duplicados y referencias huérfanas;
- filtros y formatos ya existentes;
- semillas permitidas y exclusión de datos operativos de ejemplo;
- fallos parciales, reintentos, timeout y concurrencia;
- compatibilidad de órdenes, OT, agenda, recepción, historial, configuración y portal.

## 7. Matriz de preparación

| Área | Estado | Evidencia / acción pendiente |
|---|---|---|
| Rama `v1_work` | LISTA | Existe; 79 commits ahead, 0 behind |
| Protección de `main` | CONFORME | No se modificó |
| Lectura documental | LISTA | Documentos base e investigación F-33 inspeccionados |
| Checkpoint | PENDIENTE | HEAD anterior desactualizado |
| Investigación F-33 | PARCIAL | Diseño inicial; decisiones de ID/relaciones y fuentes actuales por cerrar |
| Identificador efectivo de Spreadsheet | BLOQUEADO | README y fallback del código no coinciden; Script Properties inaccesibles |
| Identificador efectivo de Drive | BLOQUEADO | Propiedades/permisos no verificables |
| Acceso real Google | BLOQUEADO | Conector deshabilitado por administración |
| SchemaRegistry completo | PENDIENTE | No implementado; esquemas/consumidores incompletos |
| Contrato de IDs y relaciones | PENDIENTE | No definido |
| Migraciones/versionado | PENDIENTE | No implementados |
| Inicializador Drive separado | PENDIENTE | No implementado |
| Bootstrap coordinador | PENDIENTE | No implementado |
| Pruebas automatizadas | PENDIENTE | No hay harness ni suite identificados |
| Configuración reproducible Apps Script | PENDIENTE | Manifiesto/configuración de GOS no encontrada |
| Política de respaldos | BLOQUEO DE SEGURIDAD | BackupManager todavía escribe en Drive |
| Concurrencia | PARCIAL / RIESGO | Lock global existente; contrato de bootstrap no diseñado |

## 8. Secuencia necesaria para quedar LISTO PARA IMPLEMENTAR

1. Resolver el identificador canónico del Spreadsheet y confirmar que la Script Property efectiva apunta al recurso vacío indicado por el usuario; documentar también el destino raíz Drive y el ID de GPSpedia.
2. Obtener un entorno autorizado para verificar permisos y, cuando corresponda, ejecutar pruebas reales. Mientras tanto, limitarse a pruebas aisladas con mocks.
3. Completar el inventario de todas las tablas, columnas, índices fijos, handlers, triggers y consumidores.
4. Completar `Usuarios`, `Ordenes_Archivo`, `Configuracion` y las demás definiciones faltantes.
5. Aprobar un contrato de IDs estable por entidad y la matriz completa de relaciones/integridad.
6. Declarar estilos, filtros, restricciones y validaciones dentro de SchemaRegistry.
7. Definir migraciones/versionado y bootstrap coordinado Sheets/Drive; resolver la política de seeds.
8. Crear el harness de pruebas y ejecutar la batería aislada completa.
9. Resolver la exposición de BackupManager y garantizar que ningún flujo de F-33 escriba respaldos/archivos en Drive.
10. Documentar configuración de Apps Script, permisos, propiedades y despliegue reproducible.
11. Actualizar checkpoint con evidencia y emitir dictamen LISTA PARA IMPLEMENTAR solo si todos los gates críticos pasan.

## 9. Dictamen

**F-33: BLOQUEADA para implementación sobre recursos reales y todavía NO LISTA para comenzar cambios funcionales completos.**

La rama, los documentos y el código fuente están disponibles para continuar la preparación. No están listos el destino efectivo de datos, el diseño completo del esquema, el contrato de IDs/relaciones, el inicializador Drive, el bootstrap, la infraestructura de pruebas ni el acceso runtime.

No se realizaron cambios funcionales, no se ejecutaron inicializadores, no se modificó ningún Spreadsheet/Drive y no se alteró `main`. Esta auditoría es documental/estática y no equivale a certificación runtime.

## Corrección posterior — BackupManager y destino autorizado (2026-11-30)
El hallazgo anterior que calificó BackupManager como incompatible por guardar en Drive se corrige. El usuario aclara que GOS sí puede almacenar respaldos en su carpeta oficial de proyecto; la prohibición aplica a las carpetas/recursos de consulta de GPSpedia/CATALOG.

La inspección de `services/gos/gos-core.js` confirma que `BackupStorageDestination.save()` utiliza `CONFIG.ROOT_FOLDER_ID` y crea/usa `Backups` bajo esa raíz. No se identificó una referencia directa al almacenamiento de CATALOG en ese flujo. Por tanto, no se debe eliminar ni deshabilitar BackupManager por la política general. El control pendiente es verificar que el valor efectivo de `ROOT_FOLDER_ID` sea la carpeta oficial GOS y que no exista fallback a CATALOG; sin acceso runtime no se puede confirmar ese valor ni probar la escritura.

El resto de bloqueos F-33 permanece vigente. La corrección de este hallazgo no declara lista la inicialización ni habilita escrituras reales.


---

## Addendum de corrección — disponibilidad para desarrollar (2026-11-30)

Se corrige el alcance de los bloqueos enumerados en el cuerpo histórico de esta auditoría:

- No se requiere conexión directa de ChatGPT a Google Drive/Workspace para implementar código Apps Script, trabajar con los IDs de recursos que ya constan en la configuración y preparar pruebas aisladas/mock.
- No se considera bloqueante la imposibilidad de inspeccionar Script Properties efectivas para desarrollar el código. La incertidumbre se resuelve con configuración explícita y validaciones dentro del propio bootstrap, sin recurrir a CATALOG.
- La prueba runtime real de permisos, creación y lectura en la cuenta Google queda pendiente hasta que se ejecute desde el entorno autorizado, pero no bloquea el desarrollo local ni el cierre de pruebas mock.
- Drive oficial GOS sí permite respaldos y evidencias; CATALOG/GPSpedia es exclusivamente read-only. BackupManager debe corregirse, no eliminarse por una prohibición general.
- La configuración de proyecto Apps Script, el harness de pruebas, el esquema y las migraciones siguen siendo trabajo técnico pendiente; no se presentan como resueltos por este addendum.
