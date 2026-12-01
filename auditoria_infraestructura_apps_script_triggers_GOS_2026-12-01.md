# Auditoría de infraestructura Apps Script, triggers y preparación de pruebas — GOS

**Fecha:** 2026-12-01  
**Rama:** `v1_work`  
**HEAD de entrada:** `46809a17db91379f20bfe9f269bb055618cd1b2f`  
**Método:** inspección estática del árbol Git y de fuentes ejecutables; no se consultó el editor Apps Script ni la consola de despliegues.

## 1. Resultado del inventario de infraestructura

El árbol Git inspeccionado contiene **115 entradas**. La revisión de rutas confirma:

| Elemento requerido | Evidencia en el repositorio | Estado |
|---|---|---|
| Código Apps Script GOS actual | `services/gos/gos-core.js` y `services/gos/despachador.js` | Monolito actual; no equivale a ocho servicios |
| Ocho proyectos/deployments GOS independientes | No hay ocho directorios de servicio ni manifiestos por dominio | No evidenciado en el repositorio |
| Manifiesto Apps Script de GOS | No existe `appsscript.json` en raíz ni en `services/gos/` | Pendiente |
| Configuración de despliegue reproducible | No existe `.clasp.json` para GOS | Pendiente |
| Versionado/deploy automatizado | No existe `.github/workflows/` ni workflow de despliegue | No evidenciado |
| Harness o suite de pruebas | No existe `package.json`, carpeta `tests/` ni configuración de runner | No implementado |
| Pruebas Beta de despliegue | Existe `pruebas_beta.md` con nueve casos | Planificadas; las nueve siguen pendientes |
| Triggers definidos como código | No se encontraron llamadas `ScriptApp.newTrigger`, `newTrigger`, `timeBased` ni manejadores `onOpen/onEdit` en las fuentes GOS inspeccionadas | No evidenciados en código |
| Entry points Apps Script | `doGet` y `doPost` en `gos-core.js` | Un solo backend GOS localizado |
| Manifest legado | Existe `Legacy/imagen/appsscript.json` | No pertenece a GOS ni demuestra despliegue de GOS/CATALOG |

La ausencia de manifiestos, workflows o definiciones de triggers en Git **no demuestra** que no existan proyectos o triggers configurados directamente en Google Apps Script. Solo demuestra que no están versionados ni pueden reproducirse/verificarse desde este repositorio.

## 2. Triggers y tareas programadas

Se buscaron patrones de triggers en `main.js`, `Utilidades/*`, todos los motores de negocio, `services/gos/gos-core.js`, despachadores, portal y fuentes Legacy inspeccionadas.

Resultado en el código GOS:
- No se localizaron definiciones de triggers instalables o temporizados.
- `gos-core.js` expone `doGet(e)` y `doPost(e)`; no contiene un registro de tareas programadas.
- Hay automatismos que se ejecutan como efecto de peticiones de usuario, por ejemplo expiración de borradores y actualización de retrasos desde `getOrders`. Esto no equivale a un trigger autónomo y hace que su ejecución dependa de que alguien consulte el endpoint.
- El historial de horas extra requiere generación automática mensual, pero no hay un trigger mensual declarado en el código inspeccionado.

**Límite de verificación:** los triggers instalables de Apps Script pueden existir como configuración del proyecto y no estar representados en el código. Para resolverlo se necesita inventario autorizado desde el proyecto Apps Script: nombre de función, tipo/frecuencia, propietario, zona horaria, deployment/proyecto y estado. No se deben crear ni borrar triggers hasta confirmar ese inventario.

## 3. Acciones del dispatcher sin consumidor frontend localizado

El rastreo se amplió a `main.js`, portal operativo, `Utilidades/api-config.js`, motores de negocio, helpers y despachadores. No se encontró consumidor frontend literal para estas doce acciones:

| Acción | Handler / efecto observado | Riesgo / decisión |
|---|---|---|
| `updateOTConfig` | Actualiza configuración de numeración OT | Mutación de configuración; requiere autorización privilegiada |
| `deleteTechnicianSignature` | Elimina firmas por nombre de técnico | Operación destructiva; exige ownership y permiso |
| `getOTDetails` | Devuelve todas las columnas de una OT | Lectura amplia; requiere proyección y alcance sectorial |
| `getSavedSignatures` | Lista nombres con firma registrada | Datos internos; definir consumidor y alcance |
| `getTechnicalConsultation` | Calcula capacidades mediante reglas locales del payload | No es CATALOG; respuesta simulada/heurística, no debe considerarse dato técnico real |
| `getSpecialTravelHistory` | Consulta rotación por división recibida en payload | Requiere división derivada del actor y filtro de alcance |
| `generateBackup` | Genera respaldo en destino Drive configurado | Mutación de archivos; permiso y destino deben validarse |
| `initializeSystem` | Inicializa hojas/semillas | Operación estructural privilegiada; nunca exponer sin control |
| `getAgendaConfig` | Devuelve configuración de agenda | Lectura de configuración; confirmar consumidor/alcance |
| `updateStatistics` | Actualiza métricas agregadas | Escritura; idempotencia y origen de evento requeridos |
| `archiveOldOrders` | Copia órdenes antiguas y elimina originales | Operación destructiva multihoja; verificación/compensación requeridas |
| `updateUserSector` | Modifica relación usuario-sector | Mutación de privilegios; GOS-Admin y autorización obligatorios |

Estas acciones continúan expuestas por el switch de `doPost`; que no tengan botón o consumidor frontend localizado **no las vuelve inaccesibles**. No se deben eliminar por ahora: podrían existir consumidores externos/manuales no versionados. Tampoco se deben dejar accesibles sin la política central de autorización registrada en H-103/H-109 y GOS-RV-081/GOS-RV-087.

## 4. Seguridad de entrada y bloqueo de ejecución

- El dispatcher procesa `request.action` y `request.payload`; en el bloque inspeccionado no aparece una validación central de sesión/actor antes del switch. Revalidación vinculada a H-103/H-109.
- `doPost` adquiere `LockService.getScriptLock()` para las acciones, excepto `getTechnicalConsultation`; el lock es local a este proyecto y no sustituye autorización, transacción multihoja ni coordinación entre futuros deployments.
- `initializeSystem` y las funciones mutadoras llamadas por handlers deben compartir una única política de lock; evitar reentrancia/locks anidados.
- No se observan contratos de request/response versionados ni catálogo de permisos por acción en el dispatcher actual.

## 5. Preparación de pruebas y herramientas

- `pruebas_beta.md` define nueve pruebas de despliegue (BETA-GOS-001..009), todas en estado PENDIENTE. No hay evidencia de despliegue o prueba Beta ejecutada.
- No hay harness local, package manifest, runner, fixtures ni mocks instalados en el árbol actual. GOS-RV-021 permanece pendiente.
- Node.js y npm están disponibles en el entorno de trabajo de esta sesión; por tanto, no se detectó un bloqueo de Node. Sin embargo, el repositorio no está montado como checkout local en este entorno y no existe un comando de pruebas del proyecto que ejecutar.
- GitHub API permitió inspeccionar y registrar archivos; no se necesitó GitHub CLI ni GitHub Actions. No existe workflow de Actions en el árbol auditado.
- No se rebajó ningún control ni se omitió una prueba para sortear herramientas.

## 6. Acciones requeridas antes de despliegue/implementación

1. Crear un inventario verificable de proyectos Apps Script y deployments existentes; mapear cada uno a GOS-Auth, GOS-Admin, GOS-Orders, GOS-Scheduler, GOS-Dispatch, GOS-Reception, GOS-Files y GOS-Reports.
2. Obtener/exportar, sin publicar URLs ni IDs de recursos en documentos, los manifiestos, configuraciones, versiones y triggers de cada proyecto. Mantener los valores sensibles solo en configuración autorizada.
3. Confirmar si hay triggers instalables activos; registrar propietario, frecuencia, zona horaria, handler, servicio y comportamiento de reintento.
4. Formalizar las doce acciones sin consumidor frontend: propietario, propósito, actor permitido, permisos, consumidor real o decisión documentada de retirada. Hasta entonces, mantenerlas bloqueadas por autorización deny-by-default.
5. Crear harness local y mocks para dispatcher, SpreadsheetApp, LockService, DriveApp, PropertiesService y servicios HTTP; separar tests puros, contractuales y Beta.
6. Describir en `pruebas_beta.md` procedimientos y precondiciones detalladas para los nueve casos antes de ejecutar cualquier deployment.
7. No realizar pruebas contra Spreadsheet/Drive reales ni publicar endpoints sensibles hasta que destino, aislamiento, autorización, respaldo y rollback estén verificados.

## 7. Dictamen

**NO LISTO PARA IMPLEMENTACIÓN FUNCIONAL NI DESPLIEGUE.** La auditoría de código puede continuar y el harness puede prepararse de forma aislada, pero faltan la trazabilidad documental completa, el inventario de triggers/deployments, la matriz de consumidores y permisos, los contratos F-33 y las pruebas mock. Gate 0 y F-33 permanecen abiertos.

No se modificó código funcional, no se llamó ningún endpoint, no se accedió ni escribió en Google Sheets/Drive y no se desplegó Apps Script.
