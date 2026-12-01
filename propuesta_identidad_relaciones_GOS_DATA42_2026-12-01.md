# GOS-DATA-42 — Candidaturas de identidad, claves y relaciones (2026-12-01)

**Estado:** PROPUESTA DE CONTRATO PARA REVISIÓN; NO APROBADA, NO IMPLEMENTADA.
**Base documental:** DATA-41 y sus inventarios estáticos. No se consultó Spreadsheet, Apps Script Properties ni Drive real.

## 1. Propósito y límites
Convertir el inventario DATA-41 en una matriz de decisiones de identidad y relación, sin crear SchemaRegistry, hojas, seeds ni migraciones. Tipos y restricciones aquí son candidatos: se deben validar contra todos los handlers, reportes, portales, compatibilidad y pruebas antes de aprobar.

## 2. Reglas de diseño candidatas
- IDs persistentes: texto opaco (UUID o prefijo + UUID), no derivado del conteo de filas. Evitar que un ID de dominio se recicle.
- Referencias: conservar ID de entidad referida; no basar nuevas relaciones en nombre visible. Nombre y sector pueden cambiar.
- Unicidad: solo declarar UNIQUE cuando sea compatible con históricos, duplicados existentes y reglas de negocio. El documento no autoriza deduplicar automáticamente.
- Fechas: normalizar el formato y zona horaria de almacenamiento/visualización antes de aprobar; no reinterpretar datos históricos.
- Booleanos: valores explícitos; no inferir false a partir de celdas vacías sin reglas.
- Estado: enums/catálogos centralizados, transiciones definidas por el dominio; no aceptar textos arbitrarios sin contrato.
- FK: las relaciones propuestas son lógicas y no aplican enforcement automático hasta que Sheets y handlers dispongan de mecanismo de integridad probado.
- Campos de evidencia/binarios: no almacenar contenido binario grande en una celda; referencias a Drive y metadatos deben tener contrato, privacidad y destino GOS confirmado.

## 3. Candidaturas por tabla

| Tabla | Identidad / clave candidata | Relaciones candidatas | Decisión pendiente / riesgo |
|---|---|---|---|
| Roles | RoleID (ID actual) | Permisos.RolID | validar unicidad y compatibilidad con texto Rol |
| Estados | EstadoID (ID actual) | Ordenes.EstadoID; OT.EstadoID; historial | reconciliar FSM, textos y transiciones |
| Prioridades | PrioridadID (ID actual) | Ordenes.PrioridadID | definir valores y claves estables |
| TiposTrabajo | TipoTrabajoID (ID actual) | Ordenes/OT/Turnos/reportes | revisar duración y vínculos |
| Servicios | ServicioID (ID actual) | Ordenes, recepción, estadísticas | catálogo y aliases |
| Turnos | TurnoID (ID actual) | Reservas (entidad propuesta) | slot, horario, sector y disponibilidad |
| Permisos | PermisoID (ID actual) | RoleID candidato | UNIQUE candidata (RoleID, módulo, acción), no aprobada |
| Auditoria | EventID candidato | usuario/módulo/evento | retención, correlación y payload mínimo |
| Logs | LogID candidato | servicio/origen | política de retención y datos sensibles |
| Sectores | SectorID (ID actual) | Usuarios_Sectores, técnicos, agenda | clave natural y renombre |
| Usuarios_Sectores | relación UsuarioID+SectorID candidata | Usuarios, Sectores | estados, duplicados y migración textual |
| RecepcionVehiculos | ReceptionID (ID actual) | OT_ID, técnico/sector | contrato fotos/checklist y OT |
| UbicacionesGuardadas | LocationID (ID actual) | división/sector | clave de dedupe, coordenadas y propiedad |
| Indisponibilidad | UnavailabilityID (ID actual) | TécnicoID, SectorID | intervalos, solapes, parcialidad |
| Ordenes_Trabajo | OT_ID (ID actual) | OI_ID, técnico/recepción | OI_ID candidata UNIQUE; revisar histórico |
| Firmas_Tecnicos | SignatureID candidato | TécnicoID | política de sustitución y eliminación |
| Historial_Viajes_Especiales | TravelEventID (ID actual) | TécnicoID, OI_ID | evento, dedupe e integridad |
| Configuracion | ConfigID candidato; clave natural (categoría, clave) | — | separar contadores; definir unique y migración |
| Ordenes | OI_ID (ID actual) | ClienteID, técnico, SectorID, ServicioID, TipoTrabajoID, EstadoID | migrar referencias textuales y portal |
| Historial_Estados | StatusEventID candidato | OI_ID, EstadoID previo/nuevo, actor | idempotencia; reportes dependen índices |
| Tecnicos | TécnicoID (ID actual) | SectorID, órdenes/OT | normalizar nombres y geolocalización |
| Estadisticas | StatsKey candidato compuesto por dimensiones | dimensiones catálogo/tecnico | definir grain, recalculación e idempotencia |
| Ordenes_Archivo | conservar OI_ID de origen; ArchiveRecordID candidato | OI_ID | copia idempotente, reversible, esquema de archivo |
| Notificaciones | NotificationID candidato | destinatario/entidad/evento | deduplicación, entrega y retención |
| Clientes | ClienteID candidato | Ordenes | dedupe, privacidad, datos históricos |
| Reporte_Horas_Extras | ReportID candidato o clave (periodo, técnico) | TécnicoID | período, revisión, idempotencia |
| Usuarios local GOS | no usar como entidad final; reemplazo por Usuarios GOS | Credenciales, sector | hoja incompleta; eliminar de dependencia solo tras migración |
| Log_Rendimiento | PerformanceEventID candidato (no OI_ID) | OI_ID, TécnicoID | granularidad, duplicados y acumulación |

## 4. Entidades nuevas candidatas

| Entidad | ID | Claves/relaciones candidatas | Condición |
|---|---|---|---|
| Credenciales | CredentialID | UsuarioID | migración independiente de GPSpedia; hash simple conforme a norma |
| Archivos | FileID | entidad/record ID; referencia Drive | destino Drive GOS y permisos/retención confirmados |
| Reservas | ReservationID | TurnoID, SectorID, OI_ID, solicitante | definir expiración, concurrencia e idempotencia |
| EventosRecepcion | ReceptionEventID | OT_ID | decidir separación frente a RecepcionVehiculos y eventos |

## 5. Bloqueos concretos y solución de bajo riesgo
1. **ID no propio / heredado:** crear pruebas mock de duplicados y migración antes de asignar IDs a Auditoria, Logs, Historial_Estados, Notificaciones, Clientes, Estadisticas, Reporte_Horas_Extras, Usuarios_Sectores, Firmas_Tecnicos, Configuracion, Ordenes_Archivo, Usuarios y Log_Rendimiento.
2. **Relaciones textuales:** generar mapa de resolución que liste los valores no resolubles y duplicados; no convertir ni eliminar hasta que la resolución sea revisada.
3. **Campos de dominio ambiguos:** marcar campos no tipados como JSON/serializados (Fotos, ClienteInfo, VehiculoInfo, Danos, CalidadCheck, coordenadas, Historial) para contratos específicos.
4. **Referencias posicionales:** caracterizar handlers que aún dependen de índices físicos antes de SchemaRegistry; no considerar los headers por sí solos suficiente.
5. **Compatibilidad:** preparar un contrato de transición lectura/escritura con matriz de handlers y pruebas de reordenación, duplicados, valores nulos, celdas vacías, fallos parciales y rollback.

## 6. Puerta de aceptación propuesta DATA-42
- Cada tabla tiene identidad/clave candidata y responsable; candidatos no equivalen a aprobación.
- Las relaciones tienen fuente, destino, consumidor y migración definida.
- Duplicados/ambigüedades documentados con datos sintéticos en pruebas.
- No se ejecuta bootstrap ni migración real.
- Code review del expediente y matriz de pruebas requerida antes de SchemaRegistry.

## 7. Resultado
DATA-42 produce una matriz de candidaturas y dependencias; no resuelve ni aprueba todas las decisiones. El siguiente trabajo recomendado es DATA-43: caracterización mock de IDs/relaciones y plan de migración reversible, priorizando Ordenes–Ordenes_Trabajo–Historial_Estados–RecepcionVehiculos y Usuarios–Usuarios_Sectores–Credenciales.
