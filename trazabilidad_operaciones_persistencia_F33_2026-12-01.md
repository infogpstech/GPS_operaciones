# Trazabilidad estática de operaciones y persistencia — F-33 / Gate 0
Fecha: 2026-12-01
Rama auditada: v1_work

## Alcance y método
Revisión estática de `services/gos/gos-core.js`, incluyendo capa Database, inicializador, utilidades de encabezados/IDs y handlers visibles para órdenes, estado, historial, configuración y asignación. No se realizó ejecución Apps Script, conexión a Sheets/Drive ni prueba runtime. El análisis no cubre todavía todos los archivos ni todas las rutas de entrada; por tanto, este documento es una ampliación parcial del catálogo preliminar, no inventario definitivo.

## Mapa de operaciones confirmado en el código inspeccionado

| Operación / función | Lectura | Escritura / efecto lateral | Relación / riesgo F-33 |
|---|---|---|---|
| `Database.findOrCreateTable` | busca pestaña | crea si falta mediante helper | capa DAO delega a helper sin contrato de esquema |
| `Database.getTableValues` | rango completo | indirectamente puede crear pestaña vacía | un getter no es necesariamente de solo lectura |
| `Database.appendRow` | busca/crea | inserta fila | no valida columnas, ID, FK ni idempotencia |
| `Database.updateCell` | busca/crea | actualiza coordenada física | no valida campo canónico ni entidad/ID |
| `Database.deleteRow` | busca/crea | elimina fila física | operación destructiva sin validación referencial visible |
| `BackupManager.generateBackup` | lee lista fija de pestañas | guarda JSON en carpeta oficial GOS; registra Auditoria/Logs | omite tablas fuera de lista; captura errores por hoja y continúa, por lo que puede producir backup parcial sin fallo global |
| `findOrCreateSheet` | busca por nombre | crea pestaña y encabezados solo si no existe | no repara hojas existentes, no compara esquema, filtros/estilo solo en creación |
| `initializeSystem` | consulta estado de hojas | crea 17 tablas y semillas en varias tablas | no cubre todos los nombres usados por handlers; siembra cuentas/sectores genéricos de ejemplo |
| `getHeaderMap` | lee fila 1 | — | usa trim solamente; encabezados vacíos/duplicados o colisiones tras normalización no se detectan |
| `getNextId` | lee Configuracion | incrementa contador o inserta clave | secuencia no verifica colisión en tabla destino; depende de configuración y serialización global |
| `handleCreateOrder` | — | genera ID, inserta fila en Ordenes | crea columnas en orden propio; sin FK explícitas visibles |
| `handleGetOrders` | lee Ordenes | invoca expiración de borradores y actualización de retrasos antes de responder | getter con efectos laterales; debe separarse lectura de mantenimiento |
| `handleUpdateOrderStatus` | busca orden por ID | cambia estado, opcionalmente firma/fecha/observaciones; añade Historial_Estados; al finalizar ejecuta reajuste de almuerzo y métricas | cambio principal e historial no transaccionales; errores de historial se absorben; evento duplicable/reintento no idempotente visible |
| `handleGetVehicleHistory` | lee Ordenes y RecepcionVehiculos | — | relaciona por OrdenID, pero no verifica FK ni duplicados; JSON Fotos parseado tolerando error |
| `handleGetSystemConfig` | lee Configuracion | cuando está vacía inserta defaults y llama initializeSystem | getter inicializador; crea valores de ejemplo y dispara múltiples escrituras |
| `handleGetAgendaConfig` | consume configuración | — | fallback hardcodeado a turnos/cantidad |
| `hashPassword` / `verifyPassword` | — | — | no persiste aquí; SHA-256 simple y aceptación de texto plano ya documentados en hallazgos RBAC |
| `handleAutoAssignTechnical` | lee Tecnicos, Configuracion y Ordenes | actualiza rotación/configuración y asignación (bloque posterior por inspeccionar) | selección por nombre/sector; posible desacople de ID estable; faltan elegibilidad/relaciones verificadas |

## Hallazgos concretos adicionales
1. **La capa Database no centraliza integridad.** Es un wrapper delgado de SpreadsheetApp; operaciones CRUD no muestran contrato de columnas, validación de IDs/FK, auditoría común ni clave idempotente.
2. **FindOrCreate no es reconciliador.** Si la pestaña existe, devuelve la hoja sin validar ni reparar encabezados, filtros, formato o columna ID.
3. **Inicialización y lecturas están mezcladas.** `handleGetSystemConfig`, `handleGetOrders` y `Database.getTableValues` pueden mutar estado aunque sus nombres aparenten consulta.
4. **Semillas de datos operativos.** `initializeSystem` inserta sectores, mapeos Usuario-Sector, tipos, estados, prioridades, servicios y turnos de muestra cuando las tablas están vacías. Deben decidirse como catálogo inicial oficial o datos de demostración; no deben confundirse con usuarios/sectores reales.
5. **Historial de estados no tiene identidad propia en el encabezado inspeccionado.** Se escribe Fecha/Hora/OrdenID/Estado anterior/nuevo/Usuario/Observaciones, sin ID propio visible; contradice el requisito F-33 de ID en cada tabla.
6. **Relaciones aún basadas en valores visibles.** Usuarios_Sectores usa Usuario y Sector como texto; Ordenes guarda Técnico Asignado por nombre; Historial_Estados usa OrdenID pero no se observó validación de existencia.
7. **Backup potencialmente parcial.** Los fallos de lectura por hoja se registran como warning y el ciclo continúa; el método puede devolver éxito aun cuando falten tablas. No se verifican checksum, restauración ni versión de esquema.
8. **Datos de configuración duplican responsabilidades.** El contador de IDs y el índice de rotación se guardan en Configuracion como claves, sin registro central de tipo/validación/propietario.
9. **La consulta técnica permanece simulada.** `handleGetTechnicalConsultation` deriva Sí/No de campos del payload; no constituye consumo real de CATALOG. Es un hallazgo de integración, no parte de la implementación F-33.

## Relaciones candidatas que requieren confirmación en todos los consumidores
- Ordenes.ID <- Ordenes_Trabajo.OI_ID y RecepcionVehiculos.OrdenID; Historial_Estados.OrdenID; Historial_Viajes_Especiales.OrdenID; Notificaciones/archivos si usan referencias a orden.
- Tecnicos.ID <- asignaciones y registros de indisponibilidad/firmas; hoy hay consumidores por nombre que deben mapearse.
- Usuarios.ID <- Usuarios_Sectores.Usuario y actor de auditoría; hoy se observan valores de usuario/rol como texto.
- Sectores.ID <- Usuarios_Sectores.Sector, Tecnicos.Sector, Indisponibilidad.División y orden/ubicación; hay mezcla de nombre y división.
Estas son relaciones propuestas para el análisis, no relaciones declaradas o verificadas en el esquema real.

## Siguientes pasos de auditoría
1. Recuperar y revisar el dispatcher `doPost`/mapa de acciones y enumerar cada handler expuesto.
2. Trazar cada handler hasta todas las tablas/columnas y side-effects, incluyendo servicios auxiliares y frontend que consume contratos.
3. Inspeccionar los bloques restantes de `handleAutoAssignTechnical`, recepción OI/OT, archivado, usuarios, notificaciones, métricas, Drive y firmas.
4. Buscar accesos por índice físico, escrituras indirectas, nombres de hoja construidos dinámicamente y referencias a tablas no declaradas.
5. Consolidar las relaciones y claves candidatas en el SchemaRegistry propuesto, sin implementarlo hasta cerrar inventario y pruebas aisladas.

## Estado
- Resultado: auditoría estática parcial; hallazgos registrados como pendientes.
- No se modificó código funcional.
- No se ejecutaron pruebas ni se accedió a Sheets/Drive.
- Gate 0 / F-33 permanece BLOQUEADO para implementación funcional.
