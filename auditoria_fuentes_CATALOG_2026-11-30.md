# Auditoría de trazabilidad de fuentes y deployment CATALOG

- Fecha: 2026-11-30
- Repositorio: infogpstech/GPS_operaciones
- Rama: v1_work
- Snapshot: 2f84099b372456d8fa26c115f9d791b264a5250f
- Tareas: GOS-RV-077 / GOS-RV-078
- Hallazgos: H-99 / H-100
- Estado: INVESTIGACIÓN REPOSITORIO COMPLETADA; VERIFICACIÓN DE DEPLOYMENT EXTERNO PENDIENTE

## 1. Alcance
Determinar si services/GPSpedia/catalog.js está referenciado por GOS, si existe configuración de deployment dentro del repositorio, qué fuentes CATALOG duplicadas existen y qué contrato se puede verificar estáticamente.

## 2. Evidencia del repositorio
- Árbol completo: 99 entradas, sin truncamiento.
- No se encontró .clasp.json, .github/workflows ni script de deployment.
- No existe appsscript.json bajo services/GPSpedia.
- El único appsscript.json del árbol está en Legacy/imagen y no corresponde al servicio CATALOG.
- En los puntos de entrada/módulos ejecutables inspeccionados no se encontró importación explícita de services/GPSpedia/catalog.js.
- services/GPSpedia/catalog.js: 2,355 líneas, cabecera GPSpedia-CATALOG versión 2.4.1, configuración de Spreadsheet propia.
- Legacy/catalog/catalog.js: 620 líneas, cabecera GPSpedia-CATALOG versión 2.4.0, configuración distinta.
- La URL CATALOG configurada por GOS coincide con la declarada en Legacy/gpspedia/api-config.js. Esta coincidencia no permite identificar el archivo fuente desplegado.

## 3. Contrato estático observado
- main.js consume CATALOG/getCatalogData.
- En la fuente 2.4.1 el router contiene getCatalogData, getVehicleProjection, getContributionCandidates, getMyContributionHistory y acciones de publicación del feed. GOS no debe consumir acciones mutadoras; mantener allowlist read-only.
- handleGetCatalogData construye una respuesta amplia que incluye cortes, cortesPhysical, categorías/conteos, logos, tutoriales y otras colecciones. No es un DTO mínimo.
- La UI actual trabaja sobre registros crudos; se requiere un adaptador read-only que proyecte exclusivamente los campos permitidos.
- La semántica real de bloqueo/apertura no queda demostrada por el nombre de campos ni por heurísticas de UI; debe contrastarse con respuesta real del deployment y registros representativos.

## 4. Límites
No se dispone desde este entorno de acceso a Apps Script para verificar proyecto propietario, deployments activos, versiones, Script Properties, permisos ni Spreadsheet. La ausencia de archivos de despliegue en Git no demuestra que no exista deployment externo. No se inspeccionaron ni modificaron servicios de Google.

## 5. Dictamen
H-99/GOS-RV-077 sigue abierto: no se puede atribuir services/GPSpedia/catalog.js a un deployment ni retirarlo con seguridad.
H-100/GOS-RV-078 sigue abierto: se confirma la ruta declarada y el contrato estático, pero no la respuesta real ni la semántica de capacidades.
No copiar, desplegar, modificar ni eliminar el código de CATALOG hasta resolver procedencia y consumers externos. GOS-RV-080 permanece bloqueado por GOS-RV-078.
