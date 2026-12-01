# Inventario de acciones API y consumidores de persistencia — F-33
Fecha: 2026-12-01
Fuente auditada: services/gos/gos-core.js (3,325 líneas en la revisión)
Estado: inspección estática; no runtime.

## Dispatcher doPost
Acciones enumeradas en el switch del dispatcher (líneas aproximadas 2476–2525):
- OI/OT: createOrder, getOrders, updateOrderStatus, createOT, saveOTDetails, getOTDetails, lockSlot, unlockSlot, updateOrderTechnician, reassignNextJob.
- Recepción/portal/historial: saveVehicleReception, getClientPortalData, getVehicleHistory.
- Técnicos/agenda: getTechnicians, autoAssignTechnical, updateTechnicianLocation, getDivisionTechniciansCount, saveUnavailability, getUnavailability, getAgendaConfig, getSystemConfig, updateOTConfig.
- Usuarios/sectores: getUsersList, createUser, updateUser, deleteUser, verifyPassword, changePassword, getUserSector, updateUserSector.
- Catálogos y ubicaciones: getClients, createClient, getSavedLocations, saveSavedLocation, getSpecialTravelHistory.
- Firmas: saveTechnicianSignature, getTechnicianSignature, deleteTechnicianSignature, getSavedSignatures.
- Operación transversal: updateStatistics, getOvertimeReport, generateReport, sendNotification, generateBackup, getTechnicalConsultation, initializeSystem.
Nota: este listado refleja los case encontrados en el switch de doPost, no una garantía de que cada acción esté disponible/consumida por el frontend o que tenga autorización correcta.

## Inventario handler -> recursos -> efectos
| Handler / grupo | Hojas/recursos detectados | Efectos y dependencias |
|---|---|---|
| initializeSystem | Roles, Estados, Prioridades, TiposTrabajo, Servicios, Turnos, Permisos, Auditoria, Logs, Sectores, Usuarios_Sectores, RecepcionVehiculos, UbicacionesGuardadas, Indisponibilidad, Ordenes_Trabajo, Firmas_Tecnicos, Historial_Viajes_Especiales; además crea/siembra Sectores, Usuarios_Sectores, TiposTrabajo, Estados, Prioridades, Servicios y Turnos | Inicialización parcial, seeds de ejemplo |
| getNextId | Configuracion | contador por prefijo |
| createOrder / getOrders / updateOrderStatus | Ordenes; Historial_Estados; indirectamente Notificaciones, métricas y reajuste | alta, lectura con mantenimiento, cambio de estado y side-effects |
| getVehicleHistory | Ordenes, RecepcionVehiculos | relación por VIN y OrdenID; parseo JSON de Fotos |
| autoAssignTechnical / updateTechnicianLocation / getTechnicians / getDivisionTechniciansCount | Tecnicos, Configuracion, Ordenes, Historial_Viajes_Especiales, Indisponibilidad | asignación, rotación, ubicación, elegibilidad |
| updateStatistics / handleLogPerformance / getTechnicianMetrics | Estadisticas, Ordenes, Ordenes_Trabajo, Log_Rendimiento | acumulados y registro de rendimiento |
| getOrCreateOrderFolder | Google Drive | crea carpetas; requiere destino GOS verificado |
| archiveOldOrders | Ordenes, Ordenes_Archivo | copia y luego elimina; no se observa transacción/recuperación atómica |
| generateReport / getOvertimeReport | Ordenes, Historial_Estados, Reporte_Horas_Extras | reporte; el informe de horas extra puede insertar datos calculados |
| sendNotification / checkAndUpdateJobDelays / handleLunchAndRescheduling | Notificaciones, Ordenes, Historial_Estados, Tecnicos | notificaciones y cambios derivados |
| getClients / createClient | Clientes | lectura y alta |
| getUserSector / updateUserSector | Usuarios_Sectores, Tecnicos | relación usuario-sector, basada en valores de texto |
| saveVehicleReception / getClientPortalData | RecepcionVehiculos, Ordenes_Trabajo, Ordenes | operación multi-tabla, consulta pública/portal |
| getUsersList / createUser / updateUser / deleteUser / verifyPassword / changePassword | hoja Users externa vía getGpsPediaUsersSheet; Usuarios_Sectores | dependencia de almacenamiento externo y desactivación/eliminación de relación |
| getSavedLocations / saveSavedLocation | UbicacionesGuardadas | lectura, alta/actualización y contador/uso |
| saveUnavailability / getUnavailability | Indisponibilidad | alta/lectura |
| getOTConfig / updateOTConfig | Configuracion | lectura/actualización de claves de configuración |
| save/get/deleteTechnicianSignature, getSavedSignatures | Firmas_Tecnicos | alta/actualización/eliminación/lectura |
| createOT / saveOTDetails / getOTDetails | Ordenes, Configuracion, Ordenes_Trabajo | secuencia OI→OT, referencias y cambios multi-hoja |
| lockSlot / unlockSlot | Ordenes, Usuarios | inserta/elimina reserva; depende de actor/usuario |
| expireDrafts / updateJobDelays / reassignNextJob | Ordenes, Historial_Estados, Notificaciones, Tecnicos | procesos automáticos que alteran datos y generan eventos |
| special travel history / rotation | Tecnicos, Historial_Viajes_Especiales | consulta/selección por histórico |

## Riesgos y requisitos que se derivan
1. **Dispatcher amplio:** cada acción debe tener contrato de entrada/salida, permiso mínimo, actor de servidor y pruebas negativas; no inferir seguridad por estar en switch.
2. **Operaciones multi-hoja:** createOT, saveVehicleReception, updateOrderStatus, archiveOldOrders, reassignNextJob y reajuste requieren estrategia explícita de atomicidad o compensación e idempotencia.
3. **Lecturas con escrituras:** getOrders ejecuta expiración de borradores y revisión de retrasos; getSystemConfig inicializa; getOvertimeReport puede escribir. Separar consultas de comandos o documentar claramente los comandos.
4. **Datos externos:** CRUD de usuarios usa getGpsPediaUsersSheet; no puede considerarse persistencia GOS independiente. Migración requiere decisión y transición reversible autorizada.
5. **IDs/FK:** revisar IDs propios y referencias en Ordenes_Trabajo.OI_ID, RecepcionVehiculos.OrdenID, Historial_Estados.OrdenID, Historial_Viajes_Especiales.OrdenID, firmas, notificaciones, disponibilidad, usuarios/sectores y técnicos.
6. **Borrado/archivo:** archiveOldOrders copia y elimina en pasos separados; unlockSlot y deleteUser eliminan/alteran datos sin una capa referencial común.
7. **Drive:** getOrCreateOrderFolder y BackupManager deben validar destino oficial GOS y fallar de forma segura; ninguna documentación registra IDs/enlaces externos.
8. **Cobertura del inventario:** funciones auxiliares también escriben (expiración, retrasos, lunch/rescheduling, log performance); revisar llamadas indirectas además del switch.

## Próxima inspección
- Leer completos los bloques de doPost, recepción OI/OT, usuarios, archivado, notificaciones y backups.
- Comprobar validación de payload y autorización por acción, actor confiable y límites del portal.
- Trazar consumidores frontend y rutas indirectas; detectar funciones no expuestas y acciones del frontend sin case.
- Verificar todas las columnas de las tablas y los índices posicionales restantes.
- Consolidar contratos y pruebas mock; F-33 permanece bloqueado hasta completar Gate 0.



## Ampliación — matriz de persistencia detallada
La matriz completa de 50 acciones, tablas, columnas, índices, escrituras y efectos indirectos se encuentra en `matriz_handler_persistencia_columnas_GOS_F33_2026-12-01.md`. La matriz diferencia consultas puras de consultas que crean hojas, inicializan seeds, expiran reservas, actualizan retrasos, escriben reportes o crean carpetas.
