# Investigación técnica F-33 — Esquema declarativo e inicialización segura de GOS

**Fecha:** 2026-11-30  
**Repositorio:** infogpstech/GPS_operaciones  
**Rama auditada:** v1_work  
**HEAD auditado:** 08a237da9b99e8378ea663ed9cfef0296fb2367d  
**Alcance:** F-33 — inicializador FindOrCreate de esquema Sheets  
**Estado del dictamen:** INVESTIGACIÓN INICIADA — BLOQUEADA PARA CAMBIOS SOBRE DATOS REALES hasta verificar el Spreadsheet efectivo y completar el inventario de datos existente. No se modificó código funcional.

## 1. Problema y resultado esperado

GOS debe poder iniciar sobre un Spreadsheet operativo vacío, crear de forma consistente las pestañas y encabezados definidos, reparar faltantes sin borrar información, centralizar parámetros operativos, validar relaciones e IDs y repetir el proceso sin generar duplicados. El sistema no debe permitir operaciones normales si una inicialización crítica falla.

La función no debe convertirse en un simple creador de pestañas. Debe ser un mecanismo versionado de evolución del esquema, con diagnóstico, control de concurrencia, compatibilidad con el código existente y migraciones aditivas/reversibles.

## 2. Estado real auditado en el repositorio

### 2.1 Puntos principales

- `services/gos/gos-core.js:123-143`: `findOrCreateSheet(sheetName, headers)` busca la pestaña y solo crea encabezados/formato cuando la pestaña no existe. Si ya existe vacía, sin encabezados o con encabezados incompletos, no la repara.
- La función no compara encabezados declarados con encabezados existentes, no detecta duplicados normalizados, no valida tipos/columnas ni registra versión de esquema.
- Si una función lectora llama `findOrCreateSheet(name)` sin encabezados y la pestaña no existe, se puede crear una pestaña vacía que después no tiene contrato válido.
- `initializeSystem()` en líneas 146-268 declara 17 pestañas. No constituye un catálogo completo del esquema: hay otras pestañas creadas de forma dispersa por handlers.
- `handleGetSystemConfig()` en líneas 583-635 solo llama a `initializeSystem()` cuando la pestaña de configuración tiene únicamente la fila de encabezados. Si la configuración ya contiene registros, la inicialización de otras pestañas faltantes no se dispara.
- El nombre usado en código es `Configuracion`; la documentación habla de CONFIGURACIÓN/Configuración. Se debe conservar el nombre canónico actual para no romper consumidores y mostrar el nombre acentuado solo en la interfaz/documentación, salvo migración aprobada.
- `getHeaderMap()` en líneas 272-280 solo aplica `trim()`; no normaliza acentos/caso/espacios, no detecta encabezados vacíos ni duplicados. Los consumidores pueden recibir índices `undefined` y terminar leyendo/escribiendo en posiciones incorrectas.
- `getNextId()` en líneas 286-317 guarda contadores en `Configuracion`, pero no comprueba que la estructura tenga los encabezados esperados ni valida que el siguiente ID no exista ya en la tabla destino.
- El objeto `Database` en líneas 89-117 es una abstracción parcial; gran parte del servicio sigue accediendo directamente a objetos Sheet/Range. No debe asumirse que toda persistencia pasa por DAO.
- `doPost()` en líneas 2459-2535 aplica ScriptLock de 10 segundos a casi todas las acciones, incluyendo inicialización y lecturas con efectos secundarios. La inicialización también puede ejecutarse directamente desde el editor u otros puntos internos; el diseño deberá evitar locks anidados.
- No hay una tabla/registro de versión de esquema ni un mecanismo formal de migraciones detectado en el código auditado.

### 2.2 Inventario estático de pestañas referenciadas por el backend

El análisis de llamadas a `findOrCreateSheet` detectó estas pestañas referenciadas. La lista es un inventario de código, no una afirmación de que todas existan actualmente en la hoja real:

`Roles`, `Estados`, `Prioridades`, `TiposTrabajo`, `Servicios`, `Turnos`, `Permisos`, `Auditoria`, `Logs`, `Sectores`, `Usuarios_Sectores`, `RecepcionVehiculos`, `UbicacionesGuardadas`, `Indisponibilidad`, `Ordenes_Trabajo`, `Firmas_Tecnicos`, `Historial_Viajes_Especiales`, `Configuracion`, `Ordenes`, `Historial_Estados`, `Tecnicos`, `Estadisticas`, `Ordenes_Archivo`, `Notificaciones`, `Clientes`, `Reporte_Horas_Extras`, `Usuarios` y `Log_Rendimiento`.

El inicializador actual declara solo 17 pestañas. Las restantes se crean o se esperan desde handlers diferentes. Debe consolidarse el inventario de columnas y consumidores antes de declarar el esquema completo.

### 2.3 Definiciones de columnas encontradas en código

| Pestaña | Encabezados declarados encontrados | Observación |
|---|---|---|
| Configuracion | Categoría, Clave, Valor, Estado | Esquema mínimo utilizado por contadores y parámetros; algunos consumidores usan posiciones fijas. |
| Ordenes | ID, Fecha, Hora, Cliente, Contacto, Teléfono, Dirección, Coordenadas, Link Maps, Marca, Modelo, VIN, Motor, Año, Placa, Servicio, Inventario, Tipo Trabajo, Prioridad, Técnico Asignado, Estado, Observaciones, Sector, Vendedor, Color, Fecha Instalacion, Token, Clasificación Vehículo, Firma Digital, Contacto Nombre, Contacto Teléfono | 31 columnas en creación de OI. |
| Ordenes_Trabajo | ID, OI_ID, Estado, Firma_Tecnico, Firma_Cliente_Recepcion, Firma_Cliente_Entrega, FechaHora_Recepcion, FechaHora_Inicio, FechaHora_Pruebas, FechaHora_Fin, FechaHora_Abandono, FechaHora_Entrega, IMEI, SIM, Info_Interna, Datos_Prog, Funcionalidades, Segundo_GPS, Segundo_GPS_Info, Tipo_Apagado_Remoto, Otras_Funcionalidades, Fotos, Danos, CalidadCheck, Observaciones | 25 columnas declaradas. |
| Clientes | Nombre, Empresa, Teléfono, Correo, RTN, Dirección, Observaciones, Fecha Registro | Se declara en handlers, no en el inicializador general. |
| Tecnicos | ID, Nombre, Lat, Lng, UltimaAct, Sector | Declaración parcial; consumidores adicionales deben verificarse. |
| RecepcionVehiculos | ID, OrdenID, Tecnico, FechaHora, Sector, ClienteInfo, VehiculoInfo, Fotos, Danos, CalidadCheck | Se declara en inicializador y handler. |
| Historial_Estados | Fecha, Hora, OrdenID, Estado Anterior, Estado Nuevo, Usuario, Observaciones | Se declara repetidamente. |
| Historial_Viajes_Especiales | ID, Fecha, Técnico, Tipo Viaje, Destino, OrdenID | Se declara repetidamente. |
| Sectores | ID, Nombre, Estado | El inicializador añade datos predeterminados. |
| Usuarios_Sectores | Usuario, Sector, Estado | Actualmente se agregan asociaciones de ejemplo si está vacía; no deben confundirse con usuarios reales. |
| TiposTrabajo | ID, Nombre, Duración (min), Estado | El inicializador agrega catálogo predeterminado. |
| Estados | ID, Nombre, Color, Estado | El inicializador agrega catálogo predeterminado. |
| Prioridades | ID, Nombre, Color, Estado | El inicializador agrega catálogo predeterminado. |
| Servicios | ID, Nombre, Estado | El inicializador agrega catálogo predeterminado. |
| Turnos | ID, Hora, Estado | El inicializador agrega catálogo predeterminado. |
| Permisos | ID, Rol, Módulo, Acción, Estado | Declarada sin semillas visibles. |
| Auditoria | Fecha, Usuario, Módulo, Acción, Resultado, Detalles | Declarada; escritura mediante logToSheet. |
| Logs | Fecha, Usuario, Módulo, Nivel, Mensaje, Stack | Declarada; escritura mediante logToSheet. |
| Estadisticas | Marca, Modelo, Técnico, Tipo Trabajo, Cantidad, Promedio, Última Act, Zona, Servicio | Se declara al actualizar estadísticas. |
| Notificaciones | Fecha, Destinatario, Tipo, Mensaje, Estado | Se declara desde handlers. |
| Firmas_Tecnicos | Tecnico, Firma | Se declara desde handlers. |
| Indisponibilidad | ID, Técnico, Fecha Inicio, Fecha Fin, Es Parcial, Hora Retorno, División, Estado | Se declara desde handlers. |
| Reporte_Horas_Extras | Mes, Técnico, Horas Extras, Fecha Generación | Se declara desde el cálculo de reportes. |
| Log_Rendimiento | ID, Técnico, Fecha, Hora Programada, Hora Recepción, Hora Fin, Duración Minutos, Tipo Trabajo, Vehículo Rango, Ubicación Tipo, Servicio Tipo, Retraso, Puntualidad | Se declara desde handlers. |
| Ordenes_Archivo | No hay declaración de encabezados encontrada en las llamadas auditadas | Requiere inspección de la función de archivado y su consumidor. |
| Usuarios | No hay declaración de encabezados GOS verificada; el código también consulta la hoja Users del Spreadsheet externo | No crear/migrar hasta resolver la fuente real de cuentas. |

Las columnas anteriores son las encontradas en declaraciones explícitas; no constituyen todavía el esquema definitivo. Se deben cotejar contra todas las lecturas/escrituras, incluyendo accesos posicionales, y contra la pestaña real.

### 2.4 Riesgos de integración detectados

1. Los handlers mezclan nombres de encabezado y accesos por índice fijo. Por ejemplo, algunas lecturas de usuarios usan `row[0]`, `row[1]`, `row[3]`; el módulo de usuarios externo usa un contrato distinto del de tablas GOS.
2. Hay accesos a columnas mediante `getRange(fila, número)` fijos, especialmente en usuarios externos, configuración de OT y firmas. Reordenar columnas automáticamente rompería consumidores.
3. Algunas tablas se leen sin encabezados declarados. Una pestaña faltante puede crearse vacía y el handler puede tratar la primera fila como encabezado aunque no exista.
4. El registro de relaciones es parcial: OT conserva `OI_ID`; recepción/historial usan `OrdenID`; varios vínculos de técnico/sector se guardan por nombre. No se deben introducir claves nuevas sin plan de migración y mapeo.
5. Los IDs se generan mediante contador en Configuracion; debe auditarse duplicidad histórica y proteger la secuencia. No usar número de fila como identidad.
6. La inicialización actual agrega valores de ejemplo a Sectores y Usuarios_Sectores. No se debe poblar una base real con asociaciones de demostración ni sobrescribir valores operativos.
7. El objeto BackupManager crea archivos en Drive. Esto contradice la restricción vigente de no guardar archivos/respaldos en Drive GOS. F-33 no deberá usar ese mecanismo como estrategia de respaldo.
8. La documentación y código aún contienen diferentes convenciones de nombre para Configuración; mantener compatibilidad y registrar un nombre canónico único.

## 3. Investigación de tecnología y herramienta

### 3.1 Tecnología elegida

**Google Apps Script nativo — SpreadsheetApp, LockService y PropertiesService.**

La función requerida opera sobre el Spreadsheet de GOS y ya está ejecutada desde Apps Script. La alternativa de menor riesgo es reforzar los servicios nativos existentes, no introducir una librería externa ni un segundo backend.

- SpreadsheetApp: lectura/escritura por rangos, creación de pestañas, encabezados, filtros, formato y acceso a hojas.
- LockService: exclusión mutua entre ejecuciones del mismo proyecto Apps Script; útil para inicialización y secuencias de IDs. No coordina otros proyectos Apps Script.
- PropertiesService: guardar únicamente metadatos pequeños del proceso, por ejemplo versión/estado de inicialización y configuración técnica no sensible; no almacenar contraseñas ni secretos de negocio en una hoja.
- Utilities.getUuid: alternativa nativa para identificadores únicos cuando el formato compacto secuencial no sea requisito.
- Google Sheets API batchUpdate: alternativa para operaciones agrupadas y validaciones avanzadas, pero requiere habilitar/autorizar el servicio avanzado o API y no es necesaria para el primer diseño. No se recomienda agregarla hasta demostrar una limitación concreta de SpreadsheetApp.

No se propone incorporar ORM, framework o dependencia externa al runtime. No hay licencia de terceros ni costo de librería adicional por usar servicios nativos; sí aplican cuotas y límites de Apps Script/Sheets, que deben consultarse de nuevo al implementar porque pueden cambiar según tipo de cuenta y servicio.

### 3.2 Documentación técnica de referencia

- Apps Script Spreadsheet service: https://developers.google.com/apps-script/reference/spreadsheet
- Apps Script Lock service: https://developers.google.com/apps-script/reference/lock/lock-service
- Apps Script Properties service: https://developers.google.com/apps-script/reference/properties/properties-service
- Apps Script quotas and limits: https://developers.google.com/apps-script/guides/services/quotas
- Google Sheets API spreadsheets.batchUpdate: https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate

**Límite de investigación de esta sesión:** el entorno no permitió abrir documentación externa de Google en vivo. Las referencias se registran para cotejo durante el trabajo de implementación; no se atribuyen cuotas numéricas ni SLA sin verificación actual.

## 4. Plataformas de referencia y patrones adaptables

| Plataforma | Patrón de gestión de estructura | Aplicación posible a GOS | Límite / qué no copiar |
|---|---|---|---|
| Frappe / ERPNext | DocTypes describen campos y estructura de documentos; cambios se despliegan mediante patches/migraciones versionadas. | Registro declarativo de tablas/columnas y migraciones pequeñas con versión, repetibles y auditables. | No copiar el framework ni convertir Sheets en una base relacional completa; GOS debe mantener un modelo ligero. |
| Odoo | Modelos ORM declaran campos y relaciones; scripts de actualización gestionan cambios de versión y datos. | Definiciones centralizadas de columnas, tipos, valores requeridos y relaciones; migraciones separadas de la inicialización normal. | No introducir ORM ni migraciones destructivas sobre una hoja compartida. |
| Salesforce | Metadata API permite versionar y desplegar metadata de objetos/campos y validar cambios antes de promoverlos. | Separar definición del esquema, validación previa y promoción controlada entre entornos. | No replicar complejidad empresarial ni depender de una plataforma externa. |

Fuentes de producto/documentación para cotejo:
- Frappe Framework — DocTypes: https://docs.frappe.io/framework/user/en/basics/doctypes
- Frappe Framework — Database Migrations: https://docs.frappe.io/framework/user/en/database-migrations
- Odoo — ORM: https://www.odoo.com/documentation/18.0/developer/reference/backend/orm.html
- Odoo — Upgrade scripts: https://www.odoo.com/documentation/18.0/developer/reference/upgrades/upgrade_scripts.html
- Salesforce — Metadata API: https://developer.salesforce.com/docs/atlas.en-us.api_meta.meta/api_meta/

La comparación es arquitectónica; no se afirma que estas plataformas utilicen el mismo modelo de datos ni que sus implementaciones puedan copiarse directamente.

## 5. Requisitos funcionales y técnicos propuestos

1. Un único `SchemaRegistry` declarativo debe definir cada pestaña, nombre canónico, columnas, orden inicial, tipo, requerido, valor por defecto, clave lógica, relaciones, validaciones y configuración de filtro/formato.
2. La inicialización debe ser idempotente: ejecutarla N veces no crea pestañas, columnas, filas semilla ni IDs duplicados.
3. Las reparaciones serán aditivas y no destructivas: agregar faltantes al final; no borrar, renombrar ni reordenar columnas con datos sin una migración explícita.
4. Normalización de encabezados debe tolerar diferencias seguras de espacios, mayúsculas y Unicode; si dos encabezados colisionan tras normalizarse, detener esa tabla y reportar conflicto, nunca elegir uno silenciosamente.
5. Las columnas extra desconocidas se preservan y se reportan; no se eliminan.
6. Las lecturas deben validar que existan los encabezados requeridos y devolver un error controlado si el contrato no se cumple. No devolver índices `undefined` ni crear silenciosamente tablas vacías desde una lectura.
7. Las tablas críticas deben poder distinguirse de catálogos opcionales; si una crítica no se inicializa, las operaciones que dependen de ella no deben continuar con datos parciales.
8. La inicialización debe registrar versión, estado, fecha, duración y errores sin almacenar datos personales ni credenciales en logs.
9. El lock debe abarcar la secuencia completa de inicialización; no se deben anidar locks desde `doPost`. Los contadores de IDs deben actualizarse bajo el mismo mecanismo de exclusión.
10. El proceso no debe depender de Drive para crear respaldos ni guardar documentos; esta restricción ya está vigente para GOS.
11. Configuracion mantendrá inicialmente las cuatro columnas actuales en el mismo orden para compatibilidad: Categoría, Clave, Valor, Estado. Las columnas descriptivas adicionales solo se agregarán tras mapear consumidores; los secretos no se guardarán en esa pestaña.
12. Las semillas deben ser explícitas, separadas de la creación de estructura y aplicarse solo a catálogos vacíos. No sembrar usuarios, técnicos, asignaciones ni asociaciones de ejemplo en producción.
13. Relaciones se validarán en la capa de aplicación, por ejemplo `Ordenes_Trabajo.OI_ID -> Ordenes.ID`, sin simular restricciones transaccionales que Sheets no ofrece.
14. La estrategia de migración debe ser versionada, incremental, idempotente, observable y con reversión documentada. No afirmar atomicidad multihoja: Sheets no proporciona transacción ACID para toda la inicialización.

## 6. Diseño técnico recomendado

### 6.1 Componentes

- `SchemaRegistry`: definiciones declarativas y versión objetivo.
- `SchemaValidator`: validación de definiciones, nombres normalizados, columnas duplicadas, relaciones y semillas.
- `SchemaInitializer`: inspección, creación, reparación aditiva, formato y registro de estado.
- `HeaderResolver`: mapa de encabezados normalizados y detección de ambigüedades.
- `MigrationRegistry`: pasos de migración numerados, cada uno idempotente y con precondiciones/postcondiciones.
- `Database`: acceso por nombre de campo y contratos verificados; migración gradual de consumidores desde acceso directo.

### 6.2 Secuencia segura

1. Leer configuración efectiva de Script Properties y comprobar acceso al Spreadsheet configurado, sin exponer el identificador en documentos/logs.
2. Validar todo el SchemaRegistry antes de escribir.
3. Obtener ScriptLock una sola vez en el punto de entrada de inicialización.
4. Inspeccionar pestañas/encabezados existentes y construir un informe de diferencias.
5. Aplicar solo creaciones y adiciones seguras; conservar columnas y datos desconocidos.
6. Crear filtros solo cuando no exista uno y ajustar formato sin tocar registros.
7. Sembrar catálogos aprobados solo cuando la tabla esté realmente vacía.
8. Ejecutar validaciones de relaciones, IDs y duplicados.
9. Registrar versión completada únicamente después de validar todos los elementos críticos.
10. Si hay error, dejar estado incompleto, registrar el punto de fallo y permitir reintento idempotente; no anunciar inicialización exitosa.

### 6.3 Migración gradual de consumidores

No es seguro reemplazar todos los accesos directos en un único cambio. Primero se estabiliza el esquema; después se migra cada dominio por tarea, empezando por configuración e IDs. Cada lector deberá solicitar columnas por nombre y validar su presencia. Los accesos posicionales de usuarios externos no se deben confundir con el esquema GOS ni migrar sin resolver el origen de cuentas.

## 7. Retos, riesgos y mitigaciones

- **Datos reales desconocidos:** el conector Google Drive/Sheets aparece deshabilitado por administración y no está disponible para inspeccionar el Spreadsheet efectivo. Mitigación: no ejecutar migraciones reales ni afirmar que la hoja está vacía; completar inventario mediante acceso autorizado o exportación proporcionada por el usuario.
- **Ausencia de transacciones entre hojas:** una ejecución puede fallar a mitad de inicialización. Mitigación: operaciones aditivas, estado de progreso, migraciones idempotentes y reintento; no prometer rollback automático total.
- **Concurrencia:** inicialización manual, web app y triggers podrían coincidir. Mitigación: un solo lock por punto de entrada, timeout, finally y evitar locks anidados.
- **Encabezados heredados:** renombrar/reordenar columnas rompe índices y reportes. Mitigación: alias controlados, conservar orden y añadir columnas al final.
- **Relaciones por nombre:** cambios de nombre pueden romper vínculos. Mitigación: definir IDs estables y migrar referencias por lotes con reporte de filas no resueltas.
- **Semillas de prueba:** actualmente se crean asociaciones de usuario-sector de ejemplo. Mitigación: separar seeds de catálogos y bloquear seeds operativos/demográficos en producción.
- **Cuotas y tiempo de ejecución:** llamadas individuales por celda pueden superar límites. Mitigación: lectura/escritura por rangos, caché de metadatos por ejecución y medición con hojas de tamaño representativo.
- **Backups Drive:** BackupManager guarda archivos en Drive y contradice la restricción vigente. Mitigación: no usarlo como respaldo/migración; definir un mecanismo autorizado antes de tocar datos reales.
- **Compatibilidad de nombres:** Configuracion vs CONFIGURACIÓN. Mitigación: mantener por ahora `Configuracion` como nombre canónico de código, con etiqueta legible “Configuración”; cualquier renombrado requiere migración.

## 8. Plan de pruebas y criterios de aceptación

Pruebas aisladas con mocks de SpreadsheetApp/LockService, sin tocar datos reales:

1. Spreadsheet sin pestañas: crea exactamente las tablas declaradas y sus encabezados.
2. Segunda ejecución y ejecuciones repetidas: cero pestañas/columnas/semillas duplicadas.
3. Pestaña existente sin encabezados: la repara sin borrar datos; si hay filas sin encabezado, se detiene y reporta ambigüedad.
4. Faltan columnas: se agregan al final y se preservan los valores anteriores.
5. Columnas reordenadas: el lector por nombre sigue funcionando; no se reordena la hoja.
6. Columnas extra: se conservan y se reportan.
7. Encabezados duplicados tras normalización: falla controlada, no escritura.
8. Filtros existentes: no se intenta crear un segundo filtro.
9. Catálogos parcialmente llenos: agrega solo claves faltantes si existe política de seeds; no duplica.
10. IDs duplicados y referencias huérfanas: informe con filas afectadas; no borrar ni corregir silenciosamente.
11. Concurrencia: dos inicializaciones no duplican hojas/semillas ni contadores.
12. Error a mitad del proceso: estado incompleto y reintento seguro.
13. Lock timeout y excepción: no se reporta éxito; el lock se libera si fue adquirido.
14. Compatibilidad: pruebas de regresión para OI, OT, agenda, recepción, historial, configuración, reportes y portal.

Criterios medibles: 100% de definiciones validadas antes de escritura; cero eliminación/reordenamiento automático de columnas con datos; cero duplicados después de N ejecuciones; errores de esquema explícitos; ningún flujo operativo usa una tabla crítica incompleta.

## 9. Dictamen

**Decisión técnica preliminar:** adoptar Google Apps Script nativo con un registro declarativo propio; no incorporar librerías externas ni Google Sheets API avanzada en la primera versión.

**Hallazgos confirmados:** el FindOrCreate actual no es idempotente frente a hojas existentes incompletas; el inicializador no cubre todas las tablas; faltan versión/migraciones/validación integral; existen consumidores que dependen de posiciones fijas; el esquema de la pestaña real no ha sido inspeccionado.

**Bloqueos antes de tocar el Spreadsheet real:**
- Verificar el Spreadsheet efectivo y su contenido. El conector Google Drive está deshabilitado por administración en este entorno.
- Completar inventario de encabezados, filas, duplicados y relaciones reales.
- Definir el mecanismo autorizado de respaldo/exportación fuera de Drive GOS antes de cualquier migración de datos.
- Terminar el mapa de consumidores posicionales y acordar compatibilidad de las tablas Usuarios/Configuracion.

**Estado:** BLOQUEADA PARA MIGRACIÓN/INICIALIZACIÓN EN PRODUCCIÓN. Investigación estática inicial documentada; puede continuar el diseño y la implementación aislada con mocks, pero no ejecutar cambios sobre datos reales ni declarar F-33 terminada.


## 9. Aclaración del estado inicial confirmada por el usuario (2026-11-30)

El usuario confirmó expresamente que el Spreadsheet de GOS está vacío y la carpeta de Drive de GOS también está vacía. Esta información reemplaza la hipótesis anterior de que podían existir pestañas o datos históricos que debían descubrirse antes de definir el arranque. El conector de Drive/Sheets puede continuar deshabilitado en el entorno, por lo que la confirmación se atribuye al usuario y no a una inspección técnica directa.

### Consecuencias para el diseño

1. F-33 debe diseñarse como inicialización real desde cero, no solo como reparación de una estructura preexistente.
2. El SchemaInitializer debe crear todas las pestañas y encabezados declarados, formatos, filtros, validaciones y relaciones aplicables.
3. Se requiere un inicializador de carpetas de Drive (por ejemplo, DriveFolderInitializer / FindOrCreateFolder) separado del inicializador de Sheets. Debe recorrer la jerarquía declarada, buscar cada carpeta dentro de su padre, crear únicamente las faltantes y devolver/reutilizar la referencia existente cuando ya esté creada.
4. Ambos procesos deben ser idempotentes, repetibles y seguros ante ejecuciones concurrentes; deben registrar progreso y errores y permitir reintentos sin duplicar recursos.
5. La investigación y las pruebas deben incluir el caso inicial de Spreadsheet vacío + carpeta raíz vacía, así como una segunda y tercera ejecución sin duplicados.
6. La creación de carpetas no cambia por sí sola la política de almacenamiento: sigue prohibido guardar documentos, evidencias, archivos o respaldos en Drive GOS, y BackupManager no debe utilizarse como mecanismo de respaldo. Las carpetas podrán existir como estructura organizativa hasta que se apruebe expresamente otro uso.
7. La estructura exacta y los nombres de carpetas deben quedar declarados en el esquema/configuración del proyecto; no deben inventarse durante la ejecución ni crearse de forma dispersa desde handlers.

### Ajuste del estado de F-33

- Confirmación del estado inicial vacío: CONFIRMADO POR EL USUARIO.
- Diseño del inicializador Sheets desde cero: PENDIENTE.
- Diseño del inicializador de carpetas Drive desde cero: PENDIENTE.
- Pruebas aisladas con mocks para ambos recursos: PENDIENTE.
- Prueba runtime de permisos y creación real: PENDIENTE DE ENTORNO/AUTORIZACIÓN.
- No existe una migración de datos históricos que ejecutar según la confirmación recibida; se mantiene la obligación de no alterar recursos ajenos y de verificar el destino configurado antes de escribir.


## 10. Estándar obligatorio por hoja: encabezados, estilos, filtros, ID y relaciones

Por instrucción expresa del usuario, el esquema declarativo de F-33 debe incluir estos elementos para cada hoja, no solo su lista de columnas:

1. **Encabezados normalizados:** nombres canónicos y consistentes, sin encabezados vacíos ni duplicados. Definir reglas de normalización y detección de colisiones.
2. **Estilo de encabezados:** aplicar automáticamente un diseño uniforme y legible a todas las hojas (tipografía, color, contraste, alineación y énfasis). FindOrCreate debe poder aplicar/reparar el formato sin borrar datos.
3. **Filtros:** configurar filtros en el rango de encabezados/datos correspondiente, de forma idempotente; contemplar límites de Apps Script y no crear filtros duplicados.
4. **Columna ID obligatoria:** cada hoja tendrá su propia columna ID, con nombre y formato estandarizados. Los IDs deben ser únicos, estables y ajenos a la posición física de la fila. El estándar exacto de generación (prefijo, UUID o secuencia controlada) debe investigarse y aprobarse centralmente antes de implementarlo; no asumir que el número de fila es un ID.
5. **Relaciones explícitas:** cada esquema documentará las relaciones con otras tablas cuando correspondan: campo origen/destino, cardinalidad, obligatoriedad, integridad y tratamiento de referencias inválidas. Las referencias usarán IDs estables. Una tabla sin relaciones deberá justificar su independencia; no crear vínculos artificiales.

### Cambios necesarios en el diseño
- Ampliar cada definición del SchemaRegistry con metadatos de estilo, filtro, clave primaria/ID, restricciones únicas, claves foráneas y reglas de validación.
- Elaborar una matriz relacional de todas las tablas: origen, campo, destino, campo, cardinalidad, nulabilidad y política de borrado/archivo (sin borrados destructivos por defecto).
- Revisar todos los consumidores para que consulten columnas por encabezado/contrato y usen IDs estables; registrar excepciones heredadas de índices físicos antes de migrarlas.
- Garantizar que inicialización repetida no duplique filtros, columnas ID, reglas ni relaciones, y que el formato pueda repararse sin modificar registros.

### Pruebas/criterios de aceptación añadidos
- Todas las hojas declaradas tienen encabezados completos, normalizados y con estilo consistente.
- Cada hoja tiene un filtro configurado en el rango correcto.
- Cada hoja contiene exactamente una columna ID canónica con valores únicos/estables cuando haya registros.
- Las relaciones previstas están registradas y las referencias se validan; los tests detectan IDs duplicados y referencias huérfanas.
- Dos o más ejecuciones del inicializador no duplican estilos, filtros, columnas, IDs ni relaciones.

## Aclaración de almacenamiento de respaldos (2026-11-30)
La restricción de almacenamiento no es una prohibición general sobre Drive GOS. Los respaldos sí pueden guardarse en la carpeta oficial del proyecto GOS, bajo una subcarpeta dedicada; nunca en las carpetas/recursos de consulta de GPSpedia/CATALOG. El código auditado delega en `BackupStorageDestination.save()`, que usa `CONFIG.ROOT_FOLDER_ID` y la subcarpeta `Backups`. La arquitectura existente parece alineada si la propiedad efectiva apunta a la carpeta oficial GOS. La verificación runtime de esa propiedad y permisos sigue pendiente. No deshabilitar BackupManager por la interpretación anterior y no usar CATALOG como destino alternativo.


---

## Addendum de precedencia — política vigente de almacenamiento (2026-11-30)

Las referencias anteriores de este expediente que prohíben todo uso de Drive GOS quedan supersedidas. GOS sí puede utilizar su carpeta oficial para respaldos, fotografías, firmas, documentos y evidencias. CATALOG/GPSpedia es read-only y nunca debe ser destino de escritura o respaldo. BackupManager no se elimina por una prohibición general de Drive; debe corregirse para cobertura completa, verificación de destino GOS, integridad, restauración y fallos parciales.

La ausencia de conexión directa de ChatGPT a Google Drive/Workspace no bloquea el desarrollo de Apps Script ni las pruebas mock. Los IDs de GOS están en la configuración/código. No afirmar que se realizaron pruebas runtime reales en Google si no se ejecutaron.
