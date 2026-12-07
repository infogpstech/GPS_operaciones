# GOS-DATA-83 — SchemaRegistry preliminar F-33 (2026-12-01)

**Estado: BORRADOR NO APROBADO.** Inventario estático; no valida hojas live ni autoriza migración, escrituras, seeds o cambios productivos.

## Convenciones
- Headers: columnas observadas en código; signo ? indica esquema incompleto/dinámico/externo.
- PK/FK: candidatos únicamente; no son constraints aprobadas ni se ha verificado unicidad.
- Tipos, nullability, defaults y retención: pendientes de revisión campo por campo.
- Owner: propuesta de la matriz de propiedad única, no despliegue ya implementado.
- Roles y visibilidad se organizan en frontend según Instrucciones.md; no se incorpora RBAC/middleware/sesión de servidor.

## Registro de 28 tablas actuales

| Tabla | Owner propuesto | Headers / columnas observadas | PK/FK candidatos | Sensibilidad / observaciones |
|---|---|---|---|---|
| Ordenes | GOS-Orders | ID, Fecha, Hora, Cliente, Contacto, Teléfono, Dirección, Coordenadas, Link Maps, Marca, Modelo, VIN, Motor, Año, Placa, Servicio, Inventario, Tipo Trabajo, Prioridad, Técnico Asignado, Estado, Observaciones, Sector, Vendedor, Color, Fecha Instalacion, Token, Clasificación Vehículo, Firma Digital, Contacto Nombre, Contacto Teléfono | PK ID | 31 columnas; contacto, teléfono, dirección, coordenadas, VIN, token y firma sensibles. |
| Ordenes_Trabajo | GOS-Orders | ID, OI_ID, Estado, Firma_Tecnico, Firma_Cliente_Recepcion, Firma_Cliente_Entrega, FechaHora_Recepcion, FechaHora_Inicio, FechaHora_Pruebas, FechaHora_Fin, FechaHora_Abandono, FechaHora_Entrega, IMEI, SIM, Info_Interna, Datos_Prog, Funcionalidades, Segundo_GPS, Segundo_GPS_Info, Tipo_Apagado_Remoto, Otras_Funcionalidades, Fotos, Danos, CalidadCheck, Observaciones | PK ID; FK candidata OI_ID→Ordenes.ID | 25 columnas; IMEI/SIM, notas, programación, fotos, daños y firmas sensibles. DATA-73/74 muestra mutación de ID/OI_ID/Estado por saveOTDetails. |
| RecepcionVehiculos | GOS-Reception | ID, OrdenID, Tecnico, FechaHora, Sector, ClienteInfo, VehiculoInfo, Fotos, Danos, CalidadCheck (legacy) | PK candidata ID; FK candidata OrdenID→Ordenes.ID; Técnico/Sector textuales deben mapearse a TecnicoID/SectorID | 10 columnas; ClienteInfo/VehiculoInfo/fotos/daños sensibles. No contiene OT_ID. |
| Historial_Estados | GOS-Orders | Fecha, Hora, OrdenID, Estado Anterior, Estado Nuevo, Usuario, Observaciones | FK candidata OrdenID→Ordenes.ID; sin PK observado | 7 columnas; falta ID de evento/idempotency key. |
| Historial_Viajes_Especiales | GOS-Dispatch | ID, Fecha, Técnico, Tipo Viaje, Destino, OrdenID (legacy) | PK candidata ID; FK OrdenID→Ordenes.ID; Técnico textual debe migrar a TecnicoID→Tecnicos.TecnicoID | Destino/técnico son datos operativos. |
| Tecnicos | GOS-Admin | ID, Nombre, Lat, Lng, UltimaAct, Sector (headers legacy observados) | PK legacy candidata ID; objetivo lógico: TecnicoID PK, UsuarioID UNIQUE/FK→Usuarios.UsuarioID, SectorBaseID FK→Sectores.SectorID | Owner objetivo GOS-Admin según D26. La hoja actual mezcla identidad y ubicación; Lat/Lng/UltimaAct son campos legacy operativos pendientes de separación. No implica doble writer ni migración aprobada. |
| Usuarios_Sectores | GOS-Admin | Usuario, Sector, Estado (headers legacy observados) | Objetivo: ID PK, UsuarioID FK→Usuarios.UsuarioID, SectorID FK→Sectores.SectorID | No depender de Users externo ni de nombres visibles; cardinalidad/uso pendiente de reconciliar con D25/D26. |
| Users (hoja GPSPEDIA externa) | GPSpedia (externo; no owner GOS) | A: ID, B: username, C: password hash, D: privilegios, E: teléfono, F: correo, G: nombre completo, H: vacío/desconocido | A data.length-derived; B username | Recurso externo; GOS core actualmente lee/escribe mediante handlers de usuarios (H-101), en contradicción con README.MD/Instrucciones.md. No autorizado como dependencia GOS. |
| Configuracion | GOS-Admin | Categoría, Clave, Valor, Estado | Sin PK; Clave candidata única | Mezcla parámetros y contadores; valor depende de clave. |
| Sectores | GOS-Admin | ID, Nombre, Estado | PK candidata ID; Nombre candidata única | Seeds demostrativos; no aplicar en producción. |
| Roles | GOS-Admin | ID, Nombre, Nivel, Estado | PK candidata ID; Nombre candidata única | Catálogo funcional de interfaz; no autorización backend. |
| Permisos | GOS-Admin | ID, Rol, Módulo, Acción, Estado (headers legacy observados) | PK candidata PermissionID; RoleID FK→Roles.RoleID; UNIQUE(RoleID, Modulo, Accion) candidata | Permisos de UI; no autorización backend. Migrar referencia textual Rol a RoleID. |
| Estados | GOS-Admin | ID, Nombre, Color, Estado | PK candidata ID; Nombre candidata única | FSM/transiciones no aprobadas. |
| Prioridades | GOS-Admin | ID, Nombre, Color, Estado | PK candidata ID; Nombre candidata única | Seed/unicidad pendientes. |
| TiposTrabajo | GOS-Admin | ID, Nombre, Duración (min), Estado | PK candidata ID; Nombre candidata única | Reglas por tipo pendientes. |
| Servicios | GOS-Admin | ID, Nombre, Estado | PK candidata ID; Nombre candidata única | Catálogo. |
| Turnos | GOS-Scheduler | ID, Hora, Estado | PK candidata ID; Hora candidata única | Propiedad Scheduler propuesta. |
| UbicacionesGuardadas | GOS-Dispatch | ID, Nombre, Dirección, Coordenadas, División, Usos, Historial | PK candidata ID; División legacy→SectorID→Sectores.SectorID | Dirección/coordenadas/historial sensibles. |
| Indisponibilidad | GOS-Scheduler | ID, Técnico, Fecha Inicio, Fecha Fin, Es Parcial, Hora Retorno, División, Estado (legacy) | PK candidata ID; Técnico textual→TecnicoID→Tecnicos.TecnicoID; División textual→SectorID→Sectores.SectorID | Fechas/sector/técnico; tipos y solapes pendientes. |
| Firmas_Tecnicos | GOS-Reception | Tecnico, Firma (legacy) | Sin PK; relación objetivo por TecnicoID→Tecnicos.TecnicoID; no usar nombre visible como FK | Firma sensible; procedencia/retención pendientes. |
| Clientes | GOS-Orders | Nombre, Empresa, Teléfono, Correo, RTN, Dirección, Observaciones, Fecha Registro | Sin PK observado; RTN candidato no aprobado | Teléfono/correo/RTN/dirección/observaciones sensibles. |
| Estadisticas | GOS-Reports | Marca, Modelo, Técnico, Tipo Trabajo, Cantidad, Promedio, Última Act, Zona, Servicio (legacy) | Clave compuesta candidata con TecnicoID en lugar de Técnico visible | Agregados; idempotencia no garantizada. |
| Log_Rendimiento | GOS-Reports | ID, Técnico, Fecha, Hora Programada, Hora Recepción, Hora Fin, Duración Minutos, Tipo Trabajo, Vehículo Rango, Ubicación Tipo, Servicio Tipo, Retraso, Puntualidad (legacy) | ID usa actualmente OI_ID en handleLogPerformance; Técnico visible debe mapearse a TecnicoID | Eventos duplicables; técnico/horarios son datos operativos. |
| Notificaciones | GOS-Admin | Fecha, Destinatario, Tipo, Mensaje, Estado | Sin PK/idempotency key observados | Destinatario/mensaje pueden contener datos personales. |
| Reporte_Horas_Extras | GOS-Reports | Mes, Técnico, Horas Extras, Fecha Generación | Mes+Técnico candidato | El handler puede insertar durante consulta; versionado pendiente. |
| Ordenes_Archivo | GOS-Orders | Copia de las 31 columnas de Ordenes; encabezados propios no observados | ID copiado de Ordenes | Append y delete separados; rollback/retención pendientes. |
| Auditoria | GOS-Admin | Fecha, Usuario, Módulo, Acción, Resultado, Detalles | Sin PK/event ID observado | Detalles pueden contener PII; logger absorbe fallos. |
| Logs | GOS-Admin | Fecha, Usuario, Módulo, Nivel, Mensaje, Stack | Sin PK/event ID observado | Mensaje/stack pueden contener PII; redacción/retención pendientes. |

## Entidades candidatas fuera de las 28 actuales

| Entidad | Owner propuesto | Estado |
|---|---|---|
| Credenciales | GOS-Auth | Entidad nativa GOS candidata; CredentialID PK, UsuarioID FK UNIQUE→Usuarios.UsuarioID, hash sencillo y metadatos mínimos; sin importar Users externo, sin sesiones/claims. |
| Archivos | GOS-Files | Candidata; metadatos Drive; no crear sin contrato/destino aprobado. |
| Reservas | GOS-Scheduler | Candidata; reemplazo de locks temporales en Ordenes; requiere contrato. |
| EventosRecepcion | GOS-Reception | Candidata; normalización opcional; no crear sin aprobación. |
| Tecnicos_Ubicacion | GOS-Dispatch (propuesto; aprobación pendiente) | TecnicoID FK→Tecnicos.TecnicoID, Lat, Lng, UltimaAct; telemetría/ubicación contextual separada del perfil; no crear sin aprobación. |

## Bloqueos para convertir este borrador en contrato
1. Verificar headers y posiciones físicas en snapshot aislado autorizado; no asumir que código coincide con Sheets live.
2. Definir tipo, formato, nullability, default y validación por columna.
3. Aprobar PK/UK/FK y cardinalidad OI↔OT; no imponer UNIQUE por inferencia.
4. Aprobar owner único y comandos permitidos; los servicios propuestos no se consideran implementados.
5. Definir sensibilidad, retención, redacción y proyecciones del portal.
6. No acceder a Users externo. Retirar call sites GOS heredados con fixtures; no inspeccionar, exportar, importar, sincronizar ni escribir en GPSpedia.
7. Definir IDs/idempotency keys para Historial_Estados, RecepcionVehiculos, Notificaciones y Log_Rendimiento.
8. Confirmar triggers/topología Apps Script live con autorización.
9. Mantener las cinco entidades candidatas fuera del esquema hasta aprobación; Tecnicos_Ubicacion requiere además aprobación de su owner propuesto.

**Dictamen:** 28 tablas inventariadas; campos y claves son evidencia/candidatos, no contrato. Gate 0/F-33 permanece BLOQUEADO.

## Recursos auxiliares fuera del inventario de 28

| Recurso | Evidencia | Estado |
|---|---|---|
| Usuarios (hoja local GOS) | handleLockSlot usa findOrCreateSheet("Usuarios") y espera Nombre_Usuario/Sector; no aparece en initializeSystem ni en el catálogo de 28 | Recurso auxiliar no registrado. DATA-84 caracteriza su creación y fallback de sector. No se incorpora al conteo de 28 hasta definir si es tabla real o residuo legacy. |
| Hojas auxiliares dinámicas | initializeSystem 17; findOrCreateSheet 24 nombres locales; logToSheet Auditoria/Logs; Database solo BackupManager con 10 nombres fijos | Búsqueda global DATA-97 completada: no se hallaron nombres adicionales activos. Mantener revisión obligatoria para nuevos call sites del wrapper. |

## Reconciliación de nombres y conteos

- El registro contiene 28 tablas actuales. Los encabezados Roles y Permisos se separan, aunque el catálogo preliminar los agrupa como “Roles / Permisos”.
- Users externo queda excluido y prohibido como fuente de GOS; su existencia se registra solo como deuda estática del código heredado, sin acceso a la hoja.
- “Otras tablas dinámicas” del catálogo es una categoría agregada, no una tabla individual.
- Las cinco entidades candidatas (Credenciales, Archivos, Reservas, EventosRecepcion, Tecnicos_Ubicacion) se listan fuera de las 28; Tecnicos_Ubicacion es una propuesta pendiente de aprobación.
- La hoja local Usuarios se documenta como recurso auxiliar no registrado; no se confunde con Users externo.


## Resultado de búsqueda global — DATA-97 (2026-12-02)
- Fuentes activas GOS: services/gos/gos-core.js es el único módulo inspeccionado con SpreadsheetApp/DriveApp/PropertiesService/LockService directos.
- initializeSystem: 17 hojas declaradas. findOrCreateSheet: 24 nombres locales literales (incluye Usuarios auxiliar). logToSheet: solo Auditoria/Logs. Database dinámico: call sites actuales solo BackupManager con 10 nombres fijos.
- Unión: 27 tablas locales registradas + Users externo = 28 recursos del catálogo. Usuarios local sigue fuera del conteo y sin contrato aprobado.
- No se encontraron otras hojas auxiliares activas. services/GPSpedia/catalog.js y Legacy contienen almacenamiento propio, pero no hay importación explícita desde el flujo activo GOS; deployment CATALOG no verificable (H-99/H-100).
- Estado de la fila “Hojas auxiliares dinámicas”: búsqueda global del repositorio completada; sin nuevos nombres activos. Mantener revisión obligatoria si se agregan nuevos call sites al wrapper Database.


## Corrección normativa DATA-97 — Users externo (2026-12-02)
- El hallazgo inicial de “Users externo solo lectura” era incorrecto. `getGpsPediaUsersSheet` se usa por getUserRole y handlers de usuarios; hay lecturas y escrituras (appendRow/setValue/deleteRow) desde GOS core.
- main.js consume los handlers de listado/alta/actualización/baja/verificación/cambio de contraseña y getOvertimeReport.
- H-101: escritura GOS sobre Users externo heredado; H-102: autenticación/validación de roles en servidor. Ambos contradicen README.MD e Instrucciones.md y bloquean Gate 0/F-33.
- Users externo sigue fuera del ownership de GOS; no ejecutar ni modificar estas rutas en datos reales. DATA-92/93 son solo caracterización del comportamiento actual, no aprobación normativa.

 
## Addendum DATA-169 — identidad nativa GOS (2026-12-03)

La directiva del usuario revoca/supersede D23=A. Users externo de GPSpedia queda excluido del inventario operativo y no se inspecciona, consulta, exporta, copia, sincroniza, modifica ni migra. CATALOG read-only es la única integración externa permitida.

- Usuarios — GOS-Admin: entidad nativa candidata. UsuarioID estable como PK; Nombre_Usuario normalizado único; Nombre_Completo, RoleID, Estado, Telefono, Correo_Electronico y timestamps mínimos. No contiene credenciales.
- Credenciales — GOS-Auth: entidad nativa candidata. CredentialID PK y UsuarioID FK UNIQUE a Usuarios; PasswordHash, estado/hash metadata mínimo y Fecha_Cambio. Sin sesión/token/claims ni mecanismos criptográficos avanzados.
- Usuarios_Sectores — GOS-Admin: UsuarioID y SectorID como FKs estables; ID de relación; Estado y fechas. Usuarios_Sectores es relación legacy independiente; no representa la asignación temporal D25 de técnicos, cuyo sujeto es TecnicoID.
- Roles/Permisos/Sectores: RoleID, PermissionID y SectorID son IDs estables candidatos; Permisos.RoleID referencia Roles y la combinación RoleID+Módulo+Acción es UNIQUE candidata.
- El recurso local auxiliar Usuarios que usa lockSlot no tiene encabezados ni contrato; debe desaparecer como fuente independiente y sustituirse por el contrato GOS propietario, sin fallback externo.
- GOS crea cuentas nativamente; no existe proceso de migración de Users externo.

**Evidencia:** auditoría estática DATA-169 en auditoria_DATA169_identidad_nativa_GOS_2026-12-03.md. El código actual aún contiene llamadas externas y rutas AUTH; no se han eliminado.

**Estado:** BORRADOR NO APROBADO. DATA-169 parcialmente avanzada; D25 pendiente. No implementar constraints ni cambiar handlers hasta cerrar cardinalidad y completar pruebas/Code Review.


## Resolución DATA-169 / D25 — modelo sectorial temporal (2026-12-03)

La decisión D25 queda resuelta: no se manejarán varios sectores activos simultáneos como membresías equivalentes. Se separa un sector base permanente de una asignación temporal efectiva.

### Entidades candidatas

- **Tecnicos:** incorpora SectorBaseID (FK a Sectores) como asignación base permanente del técnico. Owner GOS-Admin.
- **Tecnicos_Ubicacion (propuesta pendiente de aprobación):** entidad candidata GOS-Dispatch con TecnicoID FK a Tecnicos, Lat, Lng, UltimaAct; solo ubicación contextual/telemetría, sin perfil/rol/sector base. No crear hasta aprobar owner y contrato.
- **Asignaciones_Temporales_Sector:** tabla nueva propiedad de GOS-Admin:
  - AsignacionTemporalID PK estable.
  - TecnicoID FK a Tecnicos (D25/D26; no UsuarioID).
  - SectorDestinoID FK a Sectores.
  - FechaInicio, FechaFin (intervalo inclusivo en zona horaria operativa GOS).
  - Estado (Programada, Activa, Finalizada, Cancelada).
  - Motivo obligatorio.
  - FechaCierre y MotivoCierre para terminación anticipada.
  - CreatedAt, UpdatedAt.
- El sector efectivo del técnico es el destino de la asignación temporal vigente; si no existe, es Tecnicos.SectorBaseID.
- Se conserva historial de asignaciones finalizadas/canceladas. Se permiten asignaciones futuras no superpuestas.
- No se permiten intervalos superpuestos para el mismo TecnicoID ni dos asignaciones temporales efectivas simultáneas.
- El Sector del DTO frontend sigue siendo el sector efectivo para compatibilidad; agregar SectorBase, AsignacionTemporal y vigencia como campos complementarios.
- No se permite fallback automático a San Pedro Sula ni a Tecnicos cuando falte SectorBaseID o la relación temporal esté ambigua.

**Restricción pendiente de formalización técnica:** prevenir solapamiento de intervalos por TecnicoID, normalizar fecha/hora y zona horaria, y definir la transición Programada→Activa→Finalizada sin depender de procesos de despliegue no aprobados. La regla funcional sí está aprobada; SchemaRegistry sigue borrador hasta DATA-170 y revisión.


### Contrato de vigencia y validación de asignaciones temporales

- La vigencia efectiva del técnico se calcula por fecha en lectura; no requiere trigger/batch para restaurar el sector base.
- Inicio y fin se almacenan como fecha ISO inclusiva. La zona horaria se toma de configuración única de GOS; su valor concreto se confirma al cerrar DATA-170.
- Se rechazan intervalos que se solapen para un mismo TecnicoID. Condición de solapamiento: InicioA <= FinB && InicioB <= FinA. Fechas contiguas sin día compartido son válidas.
- Un registro cancelado/cerrado anticipadamente deja de ser efectivo; se conserva como historial.
- Si hay múltiples asignaciones efectivas, técnico sin SectorBaseID o destino inválido, el servicio devuelve conflicto/error explícito; nunca selecciona la primera fila ni usa fallback.
- El DTO de técnico conserva Sector (efectivo) y agrega SectorBase, EsAsignacionTemporal, SectorTemporal, FechaInicioTemporal, FechaFinTemporal y EstadoAsignacionTemporal.
- Pruebas contractuales sintéticas propuestas en auditoria_DATA169_identidad_nativa_GOS_2026-12-03.md, sección 9. Aún no ejecutadas.


## DATA-169-R2 — modelo lógico ampliado de catálogos (propuesta, no aprobada)

### Sectores / divisiones
- Entidad canónica propuesta: Sectores (SectorID PK estable, Nombre, Estado, timestamps; coordenadas/centro opcionales como metadatos).
- «División» y «sector» se tratarán como el mismo catálogo operativo en la UI mientras no exista evidencia funcional de que son conceptos distintos. Evita mantener dos listas maestras paralelas.
- Nombre normalizado único entre registros activos como constraint candidata; el ID es la FK. Desactivar no elimina historial ni referencias.
- Los metadatos geográficos no son obligatorios: una división sin coordenadas puede operar y no se debe centrar el mapa en otra división por fallback.

### Técnicos
- Entidad de perfil de identidad Tecnicos bajo GOS-Admin con TecnicoID estable, UsuarioID NOT NULL + UNIQUE FK a Usuarios, Nombre visible, Estado y SectorBaseID FK. La ubicación/telemetría legacy (Lat, Lng, UltimaAct) se mezcla hoy en la hoja; se propone entidad candidata Tecnicos_Ubicacion bajo GOS-Dispatch, pendiente de aprobación, sin doble writer.
- D26 aprobada: Tecnicos.UsuarioID es NOT NULL + UNIQUE y FK a Usuarios.UsuarioID; relación obligatoria 1:1 con cuenta GOS.
- Referencias desde órdenes, indisponibilidad, firmas e historial deben migrar progresivamente a TecnicoID; etiquetas de nombre son proyecciones de lectura, no claves.
- D25/D26 resueltas: Asignaciones_Temporales_Sector referencia TecnicoID directamente; no usar UsuarioID como sujeto ni duplicar asignaciones paralelas.

### Usuarios y roles
- Usuarios.UsuarioID PK; RoleID FK escalar único por usuario (N usuarios : 1 rol), cardinalidad aprobada por D27; no existe relación Usuario_Roles.
- Roles.RoleID PK; Nombre configurable y Estado. No usar el nombre como código de lógica ni fijar nombres/alias en arrays.
- Permisos UI: PermissionID PK; RoleID FK; Módulo/Acción/Estado; combinación RoleID+Módulo+Acción candidata UNIQUE.
- El panel administrador gestiona catálogo de roles y asignaciones Usuario.RoleID. La UI obtiene la definición y la matriz visible de permisos desde GOS-Admin. Esta configuración no es autorización backend.
- Administrador y desarrollador son dos perfiles diferenciados del catálogo, no alias. La configuración de UI debe mantener panel administrador y panel desarrollador separados; un cambio de nombre visible no debe cambiar la identidad interna RoleID.

### Asignación temporal D25
- Mantener SectorBaseID en el perfil Tecnicos de GOS-Admin y una sola fuente de verdad de asignación temporal.
- Contrato de intervalo, motivo, cierre anticipado, no solapamiento y resolución dinámica ya documentado. FK canónica aprobada por D25/D26: TecnicoID.

### Restricciones comunes candidatas
- IDs opacos generados por el owner; no data.length, número de fila ni concatenación de nombres.
- No hard-delete de catálogos referenciados; usar Estado inactivo y conservar relaciones/historial.
- No seeds de usuarios/técnicos/divisiones/roles/asignaciones personales de demostración dentro de initializeSystem. La estructura puede inicializarse vacía; cualquier catálogo de arranque debe ser dato de configuración fuera del código y aprobado.
- Alta de un nuevo sector/técnico/rol debe ser una operación de datos desde Admin, no un cambio de fuente, HTML o JavaScript.

**Pendiente para cierre R2:** confirmar cardinalidades Técnico↔Usuario y la FK temporal canónica; inventario de todos los consumidores antes de aprobar PK/FK/UK. SchemaRegistry permanece borrador.


## Addendum de propuesta — D26 técnico/cuenta y D25 temporal por TecnicoID (2026-12-07)

**Estado: PROPUESTA CONCEPTUAL NO APROBADA.** Este addendum registra el impacto de la decisión de negocio D26. No autoriza crear hojas, aplicar migraciones, ejecutar seeds ni modificar datos reales. El inventario histórico de Users externo se conserva solo como evidencia de una dependencia prohibida; no forma parte del modelo GOS.

### GOS-Admin — Usuarios
- Entidad nativa GOS propuesta: Usuarios.
- UsuarioID: PK estable.
- Perfil de acceso: nombre de usuario único, nombre completo, estado y datos de contacto permitidos.
- Rol asignado mediante RoleID FK a Roles.RoleID; el rol funcional Tecnico debe estar asignado a toda cuenta vinculada a un perfil Tecnicos.
- No almacenar credenciales, hash ni contraseña en esta entidad.
- Owner GOS-Admin. No leer ni escribir Users de GPSpedia.

### GOS-Admin — Tecnicos
- Renombrar conceptualmente la clave actual ID a TecnicoID en el modelo objetivo, conservando un mapeo de migración verificable desde el campo histórico ID.
- TecnicoID: PK estable.
- UsuarioID: NOT NULL, UNIQUE, FK a Usuarios.UsuarioID. Materializa la relación obligatoria 1:1 aprobada por D26.
- SectorBaseID: FK a Sectores.SectorID para el sector base D25.
- Nombre visible y atributos operativos/ubicación deben separarse de claves relacionales; nombres no se utilizan como FK.
- Owner GOS-Admin. No duplicar Usuarios ni credenciales en GOS-Dispatch.

### GOS-Admin — Asignaciones_Temporales_Sector
Entidad nueva propuesta, fuera del inventario actual de 28 tablas:
- AsignacionTemporalID: PK estable.
- TecnicoID: NOT NULL, FK a Tecnicos.TecnicoID; identidad del sujeto y clave para anti-solapamiento.
- SectorDestinoID: NOT NULL, FK a Sectores.SectorID.
- FechaInicio, FechaFin inclusiva, Motivo, Estado.
- FechaHoraCierre y MotivoCierre para cierre anticipado.
- Timestamps de creación/actualización y actor administrativo conforme al contrato de auditoría.
- Regla: no solapar intervalos del mismo TecnicoID; permitir programación futura; resolver SectorEfectivo desde SectorBaseID más asignación vigente. No almacenar UsuarioID como FK del sujeto.
- Owner GOS-Admin. No se implementa lógica en GOS-CORE monolítico.

### GOS-Auth — Credenciales
- CredentialID: PK estable.
- UsuarioID: NOT NULL, UNIQUE, FK lógica a Usuarios.UsuarioID; owner de credenciales GOS-Auth.
- Campos de secreto/hash y metadatos conforme a política normativa vigente; nunca proyectarlos al frontend ni a GOS-Admin.
- GOS-Auth no administra perfil, rol, técnico ni sector.

### Integridad de la relación obligatoria
- Tecnicos.UsuarioID UNIQUE + NOT NULL impide perfiles sin cuenta y evita que una cuenta se asocie a varios técnicos.
- La regla inversa —toda cuenta con rol Tecnico debe tener un perfil Tecnicos— debe validarse en el comando coordinado de alta/cambio de rol y en el SchemaInitializer/auditoría de integridad. No asumir CHECK cross-sheet, triggers o transacciones distribuidas no soportadas.
- La operación de alta debe ser idempotente por una clave de solicitud estable y dejar estados de provisión/reintento observables hasta completar perfil, rol y credencial. La estrategia exacta de coordinación/compensación queda pendiente de revisión técnica de DATA-169.
- D27 aprobada: cada usuario tiene un único RoleID escalar FK a Roles.RoleID. No hay roles adicionales simultáneos, arreglo de roles ni tabla Usuario_Roles. El rol es nulo solo durante PROVISIONING; ACTIVE requiere un RoleID.

### Brechas runtime verificadas
- La hoja Tecnicos legacy usa ID, Nombre, Lat, Lng, UltimaAct, Sector; no contiene UsuarioID ni SectorBaseID. En el modelo objetivo Tecnicos pertenece a GOS-Admin; la separación de Lat/Lng/UltimaAct a Tecnicos_Ubicacion queda propuesta y pendiente de aprobación.
- No existen aún en el runtime referencias completas a UsuarioID, TecnicoID ni Asignaciones_Temporales_Sector.
- Los handlers de usuarios aún consultan Users externo; deben reemplazarse por GOS-Admin/GOS-Auth, sin tocar GPSpedia.
- Las órdenes y procesos operativos conservan referencias textuales a técnicos; migración requiere resolver cada referencia a TecnicoID con mapeo verificable y cuarentena de ambiguos.

**Dictamen:** el impacto de D26 queda incorporado al borrador para completar DATA-169-R2. No es SchemaRegistry v1, no cierra DATA-169 y no libera DATA-170, DATA-171, Gate 0, F-33 ni Beta.


## DATA-169-R2 — decisión aprobada D27 (2026-12-07)

Usuarios.RoleID es un único campo escalar FK a Roles.RoleID; no existe tabla Usuario_Roles ni arreglo de roles. Puede estar nulo solo durante PROVISIONING; una cuenta ACTIVE debe tener exactamente uno. GOS-Admin asigna el rol. El backend lo incluye en el DTO y no revalida rol/permisos por llamada. El frontend consume RoleID y permisos UI configurables. Evitar lecturas repetidas y roundtrips de autorización. D27 resuelve la cardinalidad conceptual; SchemaRegistry sigue siendo borrador hasta cierre DATA-169 y aprobación DATA-170/F-33.


## Reconciliación D25/D26 de Tecnicos y asignaciones (2026-12-07)
- Owner objetivo de Tecnicos: GOS-Admin, conforme a Instrucciones.md D26. El row legacy actual mezcla identidad y ubicación; no autoriza escritura directa de GOS-Dispatch.
- Asignaciones_Temporales_Sector usa TecnicoID como FK/sujeto y para anti-solapamiento. Toda mención antigua a UsuarioID en secciones anteriores queda supersedida por esta regla.
- Se propone Tecnicos_Ubicacion bajo GOS-Dispatch para Lat/Lng/UltimaAct; permanece entidad candidata y ownership adicional pendiente de aprobación. No crearla ni mover columnas en esta etapa.


## Addendum de conciliación del inventario de entidades candidatas (2026-12-07)
Credenciales es una entidad nativa GOS-Auth, no una importación ni migración de Users externo. Tecnicos_Ubicacion se agrega como quinta entidad candidata, propuesta para GOS-Dispatch y pendiente de aprobación explícita de ownership/contrato. No forma parte de las 28 tablas actuales ni se crea en DATA-169. Tecnicos como perfil de identidad pertenece exclusivamente a GOS-Admin.


## Addendum de referencias operativas estables y exclusión Users (2026-12-07)
- Las columnas textuales legacy de Técnico en RecepcionVehiculos, Historial_Viajes_Especiales, Indisponibilidad, Firmas_Tecnicos, Estadisticas y Log_Rendimiento deben mapearse a TecnicoID con evidencia y cuarentena de ambiguos; nunca convertir nombres visibles en FKs.
- Sector/División textual legacy debe mapearse a SectorID donde aplique.
- No consultar ni migrar Users externo. El plan histórico de migración está supersedido; crear cuentas GOS nativas. CATALOG read-only sigue siendo la única integración externa.
- Tecnicos_Ubicacion permanece como candidata propuesta para GOS-Dispatch, pendiente de aprobación; Tecnicos como perfil de identidad es exclusivo de GOS-Admin.
