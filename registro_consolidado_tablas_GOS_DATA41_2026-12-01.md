# GOS-DATA-41 — Registro consolidado de tablas, columnas, propietarios y handlers

**Fecha:** 2026-12-01  
**Rama:** `v1_work`  
**Estado:** INVENTARIO CONSOLIDADO PROVISIONAL; NO ES SCHEMAREGISTRY APROBADO.  
**Base:** `83b23595962daff9bfc84940a24b8421d5423078`.  
**Solicitud:** «Continua».

## 1. Fuentes y método

Se consolidan sin modificar los hallazgos de:
- `inventario_esquema_tablas_columnas_GOS_F33_2026-12-01.md`;
- `matriz_handler_persistencia_columnas_GOS_F33_2026-12-01.md`;
- `inventario_indices_seeds_compatibilidad_GOS_2026-12-01.md`;
- `matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md`;
- `auditoria_fronteras_persistencia_servicios_GOS_DATA34_2026-12-01.md`;
- `reconciliacion_usuarios_seguridad_simple_GOS_DATA36_2026-12-01.md`.

La extracción estática de `services/gos/gos-core.js` produce:
- 17 nombres en el arreglo de `initializeSystem()`;
- 24 nombres literales en llamadas a `findOrCreateSheet()`;
- 13 coincidencias;
- unión de 28 recursos/tablas distintos.

Este inventario describe nombres y encabezados usados por código. No afirma que existan 28 pestañas reales, ni que los encabezados sean definitivos.

## 2. Registro consolidado de las 28 tablas

| Tabla | Columnas actuales observadas | ID propio | Propietario propuesto | Handlers/funciones de procedencia | Brecha principal |
|---|---|---|---|---|---|
| Roles | ID, Nombre, Nivel, Estado | Sí | GOS-Admin | initializeSystem; catálogo de UI | Definir RoleID/clave única y consumidores |
| Estados | ID, Nombre, Color, Estado | Sí | GOS-Admin | initializeSystem; createOrder/createOT/updateOrderStatus/getOrders | Reconciliar FSM, estados y transiciones |
| Prioridades | ID, Nombre, Color, Estado | Sí | GOS-Admin | initializeSystem; createOrder | Claves y valores permitidos |
| TiposTrabajo | ID, Nombre, Duración (min), Estado | Sí | GOS-Admin | initializeSystem; createOrder/createOT/agenda | Validar duración y relación OI/OT |
| Servicios | ID, Nombre, Estado | Sí | GOS-Admin | initializeSystem; createOrder/recepción | Claves y catálogo oficial |
| Turnos | ID, Hora, Estado | Sí | GOS-Scheduler | initializeSystem; getAgendaConfig | Relación con reservas/agenda |
| Permisos | ID, Rol, Módulo, Acción, Estado | Sí | GOS-Admin | initializeSystem | Uso actual limitado; catálogo UI pendiente |
| Auditoria | Fecha, Usuario, Módulo, Acción, Resultado, Detalles | No | GOS-Admin | logToSheet; llamadas desde handlers | Añadir ID de evento y política de retención |
| Logs | Fecha, Usuario, Módulo, Nivel, Mensaje, Stack | No | GOS-Admin (registro central) | logToSheet; BackupManager | ID/retención; distinguir log técnico de auditoría |
| Sectores | ID, Nombre, Estado | Sí | GOS-Admin | initializeSystem; getUserSector; lockSlot/dispatch | Normalizar claves y referencias |
| Usuarios_Sectores | Usuario, Sector, Estado | No | GOS-Admin | getUserSector, updateUserSector, deleteUser, initializeSystem | Hoy usa texto; migrar a UsuarioID/SectorID |
| RecepcionVehiculos | ID, OrdenID, Tecnico, FechaHora, Sector, ClienteInfo, VehiculoInfo, Fotos, Danos, CalidadCheck | Sí | GOS-Reception | saveVehicleReception, getClientPortalData, getVehicleHistory | FK/ID de OT, fotos y JSON en celdas |
| UbicacionesGuardadas | ID, Nombre, Dirección, Coordenadas, División, Usos, Historial | Sí | GOS-Dispatch | saveSavedLocation, getSavedLocations | División por texto; clave única/idempotencia |
| Indisponibilidad | ID, Técnico, Fecha Inicio, Fecha Fin, Es Parcial, Hora Retorno, División, Estado | Sí | GOS-Scheduler | saveUnavailability, getUnavailability, getDivisionTechniciansCount | Técnico/Sector por nombre; solapes |
| Ordenes_Trabajo | ID, OI_ID, Estado, Firma_Tecnico, Firma_Cliente_Recepcion, Firma_Cliente_Entrega, FechaHora_Recepcion, FechaHora_Inicio, FechaHora_Pruebas, FechaHora_Fin, FechaHora_Abandono, FechaHora_Entrega, IMEI, SIM, Info_Interna, Datos_Prog, Funcionalidades, Segundo_GPS, Segundo_GPS_Info, Tipo_Apagado_Remoto, Otras_Funcionalidades, Fotos, Danos, CalidadCheck, Observaciones | Sí | GOS-Orders | createOT, saveOTDetails, getOTDetails, saveVehicleReception, getClientPortalData | OI_ID sin FK/unique; proyección sensible y campos por etapa |
| Firmas_Tecnicos | Tecnico, Firma | No | GOS-Reception | saveTechnicianSignature, getTechnicianSignature, deleteTechnicianSignature, getSavedSignatures | Técnico por nombre; sin ID ni ownership |
| Historial_Viajes_Especiales | ID, Fecha, Técnico, Tipo Viaje, Destino, OrdenID | Sí | GOS-Dispatch | autoAssignTechnical, getSpecialTravelHistory, reassignNextJob | Técnico/Orden por texto; evento idempotente |
| Configuracion | Categoría, Clave, Valor, Estado | No | GOS-Admin | getSystemConfig, getNextId, getOTConfig/updateOTConfig, getAgendaConfig, getOrCreateOrderFolder, BackupManager | Clave natural sin unique; mezcla parámetros y contadores; RootFolderId operativo |
| Ordenes | ID, Fecha, Hora, Cliente, Contacto, Teléfono, Dirección, Coordenadas, Link Maps, Marca, Modelo, VIN, Motor, Año, Placa, Servicio, Inventario, Tipo Trabajo, Prioridad, Técnico Asignado, Estado, Observaciones, Sector, Vendedor, Color, Fecha Instalacion, Token, Clasificación Vehículo, Firma Digital, Contacto Nombre, Contacto Teléfono | Sí | GOS-Orders | createOrder, getOrders, lockSlot, unlockSlot, updateOrderStatus, updateOrderTechnician, archiveOldOrders, getClientPortalData | Mezcla planificación/datos/portal; FK por texto |
| Historial_Estados | Fecha, Hora, OrdenID, Estado Anterior, Estado Nuevo, Usuario, Observaciones | No | GOS-Orders | updateOrderStatus, checkAndExpireDrafts, checkAndUpdateJobDelays, getOvertimeReport | Sin EventID/idempotency; reportes usan índices físicos |
| Tecnicos | ID, Nombre, Lat, Lng, UltimaAct, Sector | Sí | GOS-Dispatch | getTechnicians, autoAssignTechnical, updateTechnicianLocation, getTechnicianMetrics, getSpecialTravelHistory | Algunos consumidores por nombre/posición |
| Estadisticas | Marca, Modelo, Técnico, Tipo Trabajo, Cantidad, Promedio, Última Act, Zona, Servicio | No | GOS-Reports | updateStatistics | Sin ID/clave única ni idempotencia |
| Ordenes_Archivo | Sin encabezados explícitos; copia fila de Ordenes | No propio; hereda OI ID | GOS-Orders | archiveOldOrders | Sin esquema, dedupe, verificación de copia o rollback |
| Notificaciones | Fecha, Destinatario, Tipo, Mensaje, Estado | No | GOS-Admin | sendNotification, checkAndUpdateJobDelays, updateOrderStatus | Sin ID ni clave de deduplicación |
| Clientes | Nombre, Empresa, Teléfono, Correo, RTN, Dirección, Observaciones, Fecha Registro | No | GOS-Orders | getClients, createClient, createOrder | Sin ID; Ordenes referencia nombre libre |
| Reporte_Horas_Extras | Mes, Técnico, Horas Extras, Fecha Generación | No | GOS-Reports | getOvertimeReport | Sin ID/revisión; dedupe por mes |
| Usuarios (local GOS) | Sin encabezados declarados; lockSlot espera Nombre_Usuario/Sector | No | GOS-Admin | lockSlot | No tiene esquema; no es la fuente de CRUD actual |
| Log_Rendimiento | ID, Técnico, Fecha, Hora Programada, Hora Recepción, Hora Fin, Duración Minutos, Tipo Trabajo, Vehículo Rango, Ubicación Tipo, Servicio Tipo, Retraso, Puntualidad | Semánticamente inválido: ID reutiliza OI ID | GOS-Reports | handleLogPerformance, updateOrderStatus, getTechnicianMetrics | ID no identifica evento; duplicable |

## 3. Calidad de identidad y encabezados

- 16 tablas declaran una columna llamada ID; dos casos no satisfacen identidad propia: Log_Rendimiento reutiliza OI ID y Ordenes_Archivo hereda el ID de la OI.
- Las otras 12 tablas carecen de ID propio o de encabezados verificables.
- No hay definición canónica de tipos, nullability, campos requeridos, claves únicas, relaciones, sensibilidad, retención, política de borrado/archivo o versiones.
- `getHeaderMap` solo aplica trim; no detecta encabezados vacíos/duplicados/colisiones normalizadas.
- `Database.getTableValues` y `getColHeaders` usan FindOrCreate, por lo que una lectura puede crear pestañas (H-132, caracterizado en DATA-35).
- `Users` externa de GPSpedia no forma parte de las 28 tablas GOS; debe migrarse a Usuarios/Credenciales GOS. CATALOG y Legacy se excluyen del SchemaRegistry GOS.

## 4. Entidades nuevas candidatas (no incluidas en las 28)

| Entidad | Propietario | Campos mínimos candidatos | Estado |
|---|---|---|---|
| Credenciales | GOS-Auth | ID, UsuarioID, PasswordHash, HashVersion, Estado, Fecha_Cambio | Diseño DATA-36; hash sencillo, sin sesión/KDF |
| Archivos | GOS-Files | ID, entidad/registro, tipo, referencia Drive, MIME, tamaño, hash, fecha, estado | Propuesta; campos y retención pendientes |
| Reservas | GOS-Scheduler | ID, fecha/turno/sector, solicitante, estado, expiración, idempotency key | Propuesta; cardinalidad y migración desde Ordenes pendientes |
| EventosRecepcion | GOS-Reception | ID, OT_ID, versión checklist, estado, fecha, evidencia | Condicional; decidir si se separa de OT |

## 5. Propiedad propuesta y límites

La propiedad indicada es la matriz objetivo, no una implementación real:
- GOS-Admin: catálogos globales, Usuarios, Usuarios_Sectores, Configuracion, Auditoria/Logs y Notificaciones.
- GOS-Auth: Credenciales y funciones de contraseña; no sesiones firmadas ni autorización de roles.
- GOS-Orders: Ordenes, Ordenes_Trabajo, Historial_Estados, Clientes y Ordenes_Archivo.
- GOS-Scheduler: Turnos, Indisponibilidad y Reservas.
- GOS-Dispatch: Tecnicos, UbicacionesGuardadas e Historial_Viajes_Especiales.
- GOS-Reception: RecepcionVehiculos, Firmas_Tecnicos y, si se aprueba, EventosRecepcion.
- GOS-Reports: Estadisticas, Reporte_Horas_Extras y Log_Rendimiento.
- GOS-Files: binarios y metadatos de Archivos.

## 6. Pendientes antes de SchemaRegistry

1. Aprobar tipos, required/nullable, unique keys, IDs, FKs y cardinalidad por tabla.
2. Confirmar owners/consumidores y mapear cada handler a su operación QUERY/COMMAND.
3. Resolver campos de orden/OT, datos sensibles y proyecciones del portal.
4. Resolver identidad GOS y migración reversible; no usar Users externo como fuente final.
5. Separar Eventos de Historial_Estados, Log_Rendimiento y Notificaciones con IDs de evento.
6. Definir la clave natural de Configuracion y separar contadores.
7. Definir Archivado idempotente y reversible.
8. Definir entidades Credenciales, Archivos, Reservas y EventosRecepcion.
9. Validar seeds aprobadas y eliminar relaciones de demostración.
10. Diseñar lectura read-only y bootstrap no destructivo.

## 7. Dictamen

**GOS-DATA-41: REGISTRO CONSOLIDADO PROVISIONAL COMPLETADO.** La matriz consolida 28 tablas con encabezados actuales, estado de ID, propietario propuesto y procedencia de handlers, además de cuatro entidades nuevas candidatas. No es un SchemaRegistry aprobado y no autoriza inicialización ni migración. Gate 0/F-33 permanece bloqueado hasta resolver los pendientes.
