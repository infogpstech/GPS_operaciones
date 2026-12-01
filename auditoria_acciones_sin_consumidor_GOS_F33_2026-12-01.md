# Auditoría de acciones del dispatcher sin consumidor frontend localizado — GOS F-33

**Fecha:** 2026-12-01  
**Rama auditada:** `v1_work`  
**Estado:** auditoría estática completada sobre el árbol Git disponible; consumidores externos/deployments no verificados.

## 1. Método y alcance

- Se extrajeron las 50 acciones del `switch (request.action)` de `services/gos/gos-core.js`.
- Se buscaron los 12 nombres previamente identificados en 21 archivos frontend y un wrapper de servicio adicional (22 archivos JavaScript/HTML en total): interfaz principal, portal, motores de negocio, utilidades y módulos heredados.
- Se inspeccionaron los handlers y auxiliares relevantes en `services/gos/gos-core.js`.
- No se encontraron referencias literales a estas doce acciones en los 21 archivos frontend revisados y un wrapper de servicio adicional (22 archivos JS/HTML en total) ni llamadas directas `routeAction('GOS_CORE', acción)`.
- Esto demuestra ausencia de consumidor literal en el código revisado, no ausencia de clientes externos, llamadas dinámicas, integraciones no versionadas o deployments Apps Script.

## 2. Acciones sin consumidor literal localizado

| Acción | Clasificación | Recursos y efecto observado | Hallazgo / condición pendiente |
|---|---|---|---|
| `updateOTConfig` | Escritura | Actualiza/agrega claves de `Configuracion` | Usa posiciones físicas B/C para Clave/Valor; no concilia duplicados ni valida esquema canónico |
| `deleteTechnicianSignature` | Escritura destructiva | Elimina filas de `Firmas_Tecnicos` por nombre de técnico | Usa primera columna por posición y elimina todas las coincidencias; no utiliza ID estable |
| `getOTDetails` | Lectura | Lee `Ordenes_Trabajo` y devuelve todos los campos del registro | Proyección amplia; puede crear una hoja vacía por `findOrCreateSheet` si falta |
| `getSavedSignatures` | Lectura | Lee `Firmas_Tecnicos` y devuelve nombres de técnicos | Puede crear hoja/encabezados si no existe; no devuelve la firma binaria |
| `getTechnicalConsultation` | Cálculo sin persistencia | Calcula capacidades Sí/No usando categoría y texto recibido | No consulta CATALOG; es una respuesta derivada del payload, no una consulta técnica real |
| `getSpecialTravelHistory` | Lectura/cálculo | Lee `Tecnicos` y `Historial_Viajes_Especiales`; calcula rotación por división | La división viene del payload y tiene fallback fijo; FindOrCreate puede crear hojas faltantes |
| `generateBackup` | Comando con escritura en Drive | Lee una lista fija de 10 tablas y guarda JSON en carpeta de respaldos | F-33 identifica 28 recursos; errores por hoja se absorben y el archivo puede resultar parcial sin fallo global |
| `initializeSystem` | Comando con escrituras múltiples | Crea 17 hojas y agrega catálogos/relaciones iniciales | Incluye semillas demostrativas de sectores y Usuarios_Sectores; bootstrap parcial ya caracterizado |
| `getAgendaConfig` | Lectura nominal con efecto indirecto | Llama a `handleGetSystemConfig` | Si Configuracion está vacía, puede insertar defaults e inicializar/sembrar otras hojas |
| `updateStatistics` | Escritura | Inserta o incrementa agregados en `Estadisticas` | No recibe clave de idempotencia; un reintento puede incrementar el conteo otra vez; tabla sin ID propio visible |
| `archiveOldOrders` | Comando destructivo | Copia órdenes Finalizadas de más de 30 días a `Ordenes_Archivo` y luego elimina filas originales | No verifica cada copia antes del borrado, no evita duplicados en reintento y no implementa compensación |
| `updateUserSector` | Escritura | Actualiza/agrega relación en `Usuarios_Sectores` y registra Auditoria | Relación por username/sector de texto; no usa IDs estables |

## 3. Resumen de clasificación

- 7 acciones realizan escrituras explícitas o comandos que modifican persistencia/Drive: `updateOTConfig`, `deleteTechnicianSignature`, `generateBackup`, `initializeSystem`, `updateStatistics`, `archiveOldOrders`, `updateUserSector`.
- `getAgendaConfig` es una consulta nominal que puede activar bootstrap y escrituras a través de `getSystemConfig`.
- 3 acciones de lectura pueden crear una hoja si el recurso falta debido a FindOrCreate: `getOTDetails`, `getSavedSignatures`, `getSpecialTravelHistory`.
- `getTechnicalConsultation` es cálculo sobre el payload y no realiza persistencia en el handler.

## 4. Decisión de tratamiento

1. No eliminar ni renombrar las doce acciones únicamente por no tener botón o llamada literal en el frontend.
2. Mantener la verificación de consumidores externos/deployments como pendiente hasta revisar los proyectos Apps Script, sus versiones y clientes externos autorizados.
3. Antes de mantener, retirar o migrar cada acción, definir propietario de datos, contrato de entrada/salida, proyección de lectura o efecto de escritura, idempotencia y manejo de errores.
4. Separar consultas puras de comandos; extraer el bootstrap de `getAgendaConfig` para que una consulta ordinaria no inicialice el sistema.
5. Priorizar integridad en `archiveOldOrders`, `generateBackup`, `initializeSystem`, `updateStatistics` y las escrituras por índice fijo.
6. No introducir autenticación de servidor, validaciones de sesión/usuario/rol ni llamadas adicionales como consecuencia de esta auditoría. Aplicar la política vigente de `Instrucciones.md`; centrar correcciones en contratos técnicos, propiedad de datos e integridad.
7. La ausencia de consumidor frontend no demuestra que una acción no pueda invocarse en un deployment público. La exposición efectiva depende del deployment externo y no se verificó aquí.

## 5. Prueba de regresión documental

Se amplía `tests/gos/static-audit.test.js` para revisar los 21 archivos frontend/versionados del inventario y asegurar que los doce nombres permanezcan identificados en este expediente. Es una prueba estática y no sustituye la búsqueda de clientes externos ni la prueba de Apps Script.

## 6. Estado

- Inventario estático de las doce acciones: completado.
- Verificación de consumidores en el árbol Git: sin coincidencias literales en los 22 archivos revisados.
- Consumidores externos/deployments: pendiente.
- Cambios productivos: ninguno.
- Datos reales, Google Sheets, Drive y Apps Script: no consultados ni modificados.
- Gate 0/F-33: continúa BLOQUEADO.
