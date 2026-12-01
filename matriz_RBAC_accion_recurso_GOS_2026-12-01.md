# Matriz preliminar RBAC por acción y recurso — GOS

**Fecha:** 2026-12-01  
**Estado:** propuesta de control derivada de la política RBAC ya resuelta; no autoriza implementación hasta cierre Gate 0/F-33 y validación de requisitos de cada rol.

## 1. Principios obligatorios
1. El actor, rol, permisos y divisiones se derivan del contexto autenticado y verificado por el servicio; nunca del payload ni de localStorage.
2. Cada deployment público verifica localmente el contexto firmado una vez en su límite de entrada y aplica autorización por acción. No se introduce introspección remota repetida.
3. Denegar por defecto: toda acción nueva debe declararse en el catálogo de permisos antes de exponerse.
4. El alcance sectorial se aplica en backend antes de leer/devolver o mutar datos; la interfaz solo mejora UX.
5. Separar autenticación (GOS-Auth), administración de roles/permisos/sectores (GOS-Admin) y autorización de cada acción en el servicio propietario del recurso.
6. Permisos de lectura y escritura son distintos. Listar un recurso no implica poder modificarlo; modificar un campo no implica poder cambiar estado o propietario.
7. Las acciones sensibles generan evento de auditoría con actor validado, recurso, resultado y correlación, sin credenciales, hashes ni tokens.

## 2. Roles de referencia
Los nombres siguientes son perfiles funcionales observados en el sistema y no deben confundirse con el esquema final de roles/privilegios. GOS-Admin debe definir IDs estables, permisos y alias en F-33.

- **Técnico:** opera únicamente trabajos asignados y recursos personales/operativos expresamente permitidos.
- **Despachador:** consulta capacidad y gestiona asignación/reasignación dentro de divisiones autorizadas.
- **Jefe de división:** supervisa recursos, personal y reportes de sus divisiones asignadas.
- **Administrador/Desarrollador:** administración global autorizada, configuración y operaciones privilegiadas. El acceso global debe auditarse.
- **Cliente/Portal:** acceso de solo lectura al subconjunto explícito de una orden, mediante credencial de portal limitada; no es usuario interno ni hereda permisos internos.

No se asigna permiso definitivo cuando el requisito histórico no determina de forma inequívoca el rol; esos casos quedan como **VALIDAR REQUISITO** y no se deben habilitar por defecto.

## 3. Matriz preliminar
Leyenda: **P** permitido dentro del alcance asignado; **C** condicionado a permiso específico y alcance; **D** denegado; **V** validar requisito antes de habilitar. En todos los casos, el backend aplica el alcance de sector/división.

| Recurso / acción | Técnico | Despachador | Jefe división | Admin/Desarrollador | Portal cliente |
|---|---:|---:|---:|---:|---:|
| Consultar órdenes asignadas | P | P | P | P | D |
| Consultar órdenes de otros técnicos | D | C | C | P | D |
| Crear OI | V | P | C | P | D |
| Cambiar asignación de técnico | D | C | C | P | D |
| Cambiar estado OI/OT | C | C | C | C | D |
| Consultar OT y detalles | P* | P | P | P | D |
| Modificar detalles OT | C* | C | C | C | D |
| Registrar recepción/inspección | C* | D | C | C | D |
| Registrar firma propia | P* | D | C | C | D |
| Consultar/borrar firma ajena | D | D | C | C | D |
| Consultar agenda y capacidad | C | P | P | P | D |
| Bloquear/liberar cupo propio | V | P | C | P | D |
| Liberar cupo ajeno | D | C | C | P | D |
| Registrar indisponibilidad propia | C | C | C | P | D |
| Registrar indisponibilidad de otro | D | C | C | P | D |
| Consultar técnicos de la división | C | P | P | P | D |
| Consultar clientes/ubicaciones | C | C | C | P | D |
| Guardar/editar ubicación | V | C | C | P | D |
| Consultar métricas | D | C | C | P | D |
| Consultar horas extra | D | D | C | P | D |
| Administrar usuarios y sectores | D | D | C | P | D |
| Cambiar contraseña propia | P | P | P | P | D |
| Restablecer contraseña ajena | D | D | D | C | D |
| Cambiar configuración OT/sistema | D | D | D | P | D |
| Generar/restaurar respaldos | D | D | D | C | D |
| Consultar portal de una orden | D | D | D | D | P** |

* Solo OT asignada y campos/etapas permitidos; el detalle de permisos depende del tipo de trabajo y FSM aprobada.  
** Solo mediante token de portal aleatorio, limitado a una orden, con expiración/revocación y respuesta minimizada; nunca acceso a API interna general.

## 4. Reglas específicas que deben codificarse como permisos atómicos
- `orders.read.assigned`, `orders.read.sector`, `orders.read.global`.
- `orders.create`, `orders.assign`, `orders.reassign`, `orders.transition`, `orders.cancel`.
- `ot.read`, `ot.update.<field-or-stage>`, `ot.receive`, `ot.deliver`, `ot.sign.own`, `ot.sign.manage`.
- `schedule.read.sector`, `schedule.reserve`, `schedule.release.own`, `schedule.release.any`.
- `availability.read.sector`, `availability.write.own`, `availability.write.any`.
- `technicians.read.sector`, `technicians.read.global`, `technicians.assign`.
- `clients.read.sector`, `locations.read.sector`, `locations.write.sector`.
- `reports.read.sector`, `reports.read.global`, `overtime.read.sector`.
- `users.read.sector`, `users.manage.sector`, `users.manage.global`, `roles.manage`, `config.manage`, `backup.manage`.
- `credentials.change.own`, `credentials.reset.any`.
- `portal.order.read` (scope de orden/token, no rol interno).

## 5. Reglas de denegación y validación
- Usuario inactivo, sesión inválida/vencida, firma/claim inválida o permiso ausente: denegar.
- Sector del recurso fuera de las divisiones del actor: denegar, aunque el cliente envíe otro sector.
- Actor del payload distinto del actor autenticado: ignorar el actor del payload o rechazar la solicitud; nunca elevar privilegios.
- Técnico no activo, fuera de sector, no disponible o no elegible: no asignar ni reservar.
- Campo OT no incluido en allowlist del comando/etapa: rechazar la operación completa; no ignorar silenciosamente claves sensibles.
- Cambio de estado no permitido por FSM o sin precondiciones: denegar y no generar efectos secundarios.
- Reintento con la misma clave idempotente: devolver resultado consistente sin duplicar eventos, métricas, archivos ni notificaciones.
- Portal: token inválido, vencido, revocado o asociado a otra orden: respuesta uniforme sin revelar existencia de IDs.

## 6. Pendientes de validación de requisitos
1. Confirmar alcance exacto del técnico para consulta y edición OT en cada tipo de trabajo.
2. Confirmar si el jefe de división puede reasignar técnicos y administrar usuarios en una o varias divisiones.
3. Confirmar qué rol crea OI y quién puede cancelar/reabrir excepciones.
4. Confirmar quién registra indisponibilidad de terceros y quién libera reservas ajenas.
5. Definir si la firma técnica puede consultarse por supervisor/jefe y bajo qué necesidad operativa.
6. Definir qué reportes agregados puede consultar cada rol y cuándo un dato individual es necesario.
7. Confirmar permiso de backup y restauración, separando generación de restauración destructiva.
8. Resolver los permisos de portal para datos de vehículo, daños, fotos, firma y estado visible al cliente.

## 7. Pruebas locales propuestas
- Unitarias de política: cada combinación rol/acción/recurso con allow/deny y alcance de división.
- Pruebas de manipulación: cambiar userId, username, role, sector, division y scope en payload/localStorage.
- Pruebas de sesión: ausente, vencida, revocada, claim alterada, firma inválida y replay según la política aprobada.
- Pruebas de recurso: IDs de otra división, OI/OT desvinculada, técnico ajeno, firma ajena, reserva ajena y token portal cruzado.
- Pruebas de campos: OT con claves permitidas y no permitidas, campos protegidos y cambios de etapa no válidos.
- Pruebas de regresión: verificar que la UX oculta acciones no autorizadas, pero que la seguridad sigue estando en backend.

## 8. Estado
- Matriz creada como artefacto preliminar, no como permiso definitivo.
- No se modificó código funcional.
- No se ejecutaron pruebas locales ni Beta.
- Antes de implementación: contrastar cada fila con solicitudes históricas y matriz de estados; resolver los ocho puntos pendientes; incorporar permisos al esquema F-33.


## 9. Reconciliación histórica de los ocho puntos de permisos (2026-12-01)

Se contrastaron los puntos abiertos de la matriz con las solicitudes históricas DECIMO, QUINCEAVO, VEINTEAVO y los requisitos de agenda/recepción. Se aplica deny-by-default cuando no existe permiso explícito.

| Punto previo | Decisión derivada de requisitos históricos | Límite que sigue vigente |
|---|---|---|
| 1. Edición OT por técnico/tipo | Técnico no edita la OI ni los datos comerciales/planificación. Puede operar su OT asignada: estados permitidos, observaciones, checklist, evidencias, funcionalidades instaladas y firmas propias, según etapa/tipo de trabajo | No editar campos ajenos a su etapa; la lista de campos debe definirse en FSM/SchemaRegistry |
| 2. Alcance del Jefe | Administración ordinaria sobre su división. Puede consultar dashboards de otras divisiones y crear/solicitar cupos en cualquier división; puede aprobar solicitudes extraordinarias de asesores de otras divisiones | No puede editar cupos creados por asesores de otras divisiones. El permiso de lectura cruzada se limita al dashboard expresamente solicitado; no implica acceso global a datos personales |
| 3. Creación/cancelación OI | Asesor y Jefe pueden crear OI. Asesor gestiona/cancela sus propios cupos extraordinarios; Jefe administra cupos y autoriza extraordinarios dentro de las reglas de división | No inferir permiso general de cancelar OI confirmadas o ajenas; denegar salvo flujo FSM/permiso explícito |
| 4. Indisponibilidad de terceros | Jefe registra indisponibilidad de técnicos de su división; Desarrollador puede hacerlo globalmente | No permitir que un técnico modifique indisponibilidad ajena ni que un Jefe afecte otra división sin autorización |
| 5. Firmas ajenas | Técnico registra su propia firma una sola vez y la aplica tras confirmación de identidad. El Jefe puede eliminar firmas desde Administración | No se habilita consulta masiva/descarga de firmas ajenas; limitar gestión a necesidad operativa y división |
| 6. Métricas individuales | Jefe consulta métricas/reportes de su división; Desarrollador tiene alcance global | Asesor/Técnico no reciben dashboard administrativo ni métricas individuales ajenas |
| 7. Backup/restauración | El privilegio global de Desarrollador cubre generación/restauración controlada; no hay requisito explícito para Jefe | Denegar a Jefe y demás roles hasta aprobación expresa; restauración requiere entorno aislado y doble verificación |
| 8. Portal | Cliente consulta por token solo datos expresamente públicos: vehículo, estado, servicio, instalador/vendedor en campos mínimos, lugar/fechas autorizadas y evidencias aprobadas | Nunca IMEI/SIM, cableado, notas internas, ubicación personal, otras órdenes, credenciales ni firmas internas. Firma de entrega no se publica salvo requisito explícito |

### Dictamen de reconciliación
- Los ocho puntos dejan de estar "sin decisión" a nivel de política preliminar: cinco se derivan directamente de solicitudes históricas y tres se resuelven mediante denegación por defecto donde no existe autorización explícita.
- Los límites de campo, etapa, estado y alcance siguen sujetos a la FSM y al esquema F-33; esta reconciliación no sustituye esos contratos ni autoriza implementar permisos en handlers.
- La matriz permanece PRELIMINAR/BLOQUEADA hasta validar la cobertura requisito por requisito y ejecutar pruebas negativas locales.


---

## Addendum normativo — matriz funcional de interfaz, no RBAC de servidor (2026-12-01)

La política vigente de `Instrucciones.md` reemplaza los principios de enforcement de las secciones 1, 4, 5 y 7 que exigían sesión firmada, denegación por defecto en servidor, verificación de claims, autorización sectorial backend y pruebas de suplantación como requisito general.

- Esta matriz se conserva como guía de roles funcionales, responsabilidades, visibilidad y habilitación de opciones en el frontend.
- Los servidores no validan sesiones, firmas, roles, privilegios, actor ni autorización sectorial por acción.
- El frontend organiza las acciones según roles y permisos cargados. AppState/localStorage es para la interfaz y no constituye protección criptográfica.
- El backend conserva validaciones técnicas mínimas para evitar corrupción: payload, tipos, campos imprescindibles, IDs únicos, relaciones válidas y existencia de recursos.
- Los ocho puntos de requisitos históricos y sus límites funcionales permanecen como guía para la UI; no autorizan añadir middleware o RBAC a los handlers.
- Los requisitos del token del portal público son independientes y se revisan en su contrato específico; no equivalen a sesiones internas.

Estado: matriz funcional PRELIMINAR para frontend; cualquier texto histórico que indique “el backend aplica el alcance” queda supersedido por la política vigente.
