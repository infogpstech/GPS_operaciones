# Arquitectura de carpetas y estructura de datos de GOS

**Estado:** documento vivo. La estructura descrita debe cotejarse con el árbol real del repositorio y con la hoja de cálculo antes de declarar cualquier inventario como verificado. Actualizar al modificar estructura, tablas, columnas o configuraciones.

## 1. Jerarquía del repositorio

Registrar aquí el árbol real de directorios y archivos de la aplicación, agrupado por responsabilidad, incluyendo interfaces, módulos, servicios, librerías, recursos, configuración, pruebas y documentación. No se deben inventar rutas ni dar por existente una estructura propuesta.

| Ruta / archivo | Tipo / responsabilidad | Consumidores / dependencias | Estado |
|---|---|---|---|
| Pendiente de inventario | Documentar cada elemento del árbol real | Por verificar | No auditado |

### Criterios de organización
- Interfaces y estilos visuales separados de lógica de negocio y servicios.
- Motores/librerías reutilizables aislados del UI y de proveedores externos.
- Integraciones encapsuladas mediante adaptadores sustituibles.
- Configuración operativa consultada desde el repositorio de configuración centralizado; evitar parámetros dispersos.
- La carpeta oficial del proyecto GOS puede almacenar documentos, evidencias, archivos y respaldos. CATALOG/GPSpedia es read-only y nunca será destino de escritura.

## 2. Inventario de hojas de cálculo

Inventariar la hoja real utilizada por GOS, incluyendo cada pestaña (hoja), su nombre exacto, columnas, orden, cantidad de columnas, tipo/formato, significado, ejemplo no sensible, reglas de validación y módulos que consumen o escriben. Este inventario está pendiente de auditoría; no se presupone ninguna hoja ni esquema.

| Hoja (nombre exacto) | N.º columnas | Finalidad | Estado |
|---|---:|---|---|
| Pendiente de inspección | — | Inventario verificado de pestañas | No auditado |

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

La topología aprobada exige ocho servicios GOS independientes, cada uno con su propio deployment de Apps Script y configuración. No se afirma que ya estén desplegados. El frontend centralizará las URLs en un único ServiceRouter; CATALOG será una integración externa read-only y no un noveno servicio. La independencia física no se pospone: la integridad se protege asignando un único servicio escritor por entidad y definiendo idempotencia/compensaciones para operaciones entre dominios, porque ScriptLock no se comparte entre proyectos. Gate 0, F-33 y GOS-RV-040/045 son dependencias previas a habilitar operaciones productivas.
