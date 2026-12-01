# Auditoría de autorización por acción y límites de confianza — GOS

**Fecha:** 2026-12-01  
**Rama:** v1_work  
**Método:** inspección estática de dispatcher y handlers; no se ejecutaron pruebas runtime.

## Hallazgos

### H-109 / GOS-RV-087 — Dispatcher expone handlers sin autenticación central
**Severidad:** bloqueante.  
**Evidencia:** `doPost(e)` parsea el JSON y despacha directamente por `request.action`; no se observa validación de sesión GOS, expiración, firma, actor confiable ni política central de autorización antes del switch. El lock de Apps Script solo serializa ejecución; no autentica. La mayoría de handlers reciben únicamente `request.payload`.  
**Impacto:** cada acción debe considerarse invocable directamente desde fuera de la interfaz. Las validaciones puntuales basadas en nombres de usuario/rol del payload son suplantables.  
**Recomendación:** establecer un único middleware/guard de autenticación y autorización antes del dispatcher, con lista explícita de acciones públicas (si aplica), sesión validada en servidor y actor/rol/división derivados del contexto de sesión. Denegar por defecto. Registrar auditoría sin secretos.

### H-110 / GOS-RV-088 — Cambio de contraseña permite omitir contraseña actual
**Severidad:** crítica/bloqueante.  
**Evidencia:** `handleChangePassword(payload)` exige username y newPassword, pero solo valida currentPassword cuando el campo está presente. Si se omite, actualiza directamente la columna de contraseña del usuario indicado. No se observa comprobación de sesión o autorización administrativa confiable en este handler.  
**Impacto:** cualquier invocación directa con un username conocido y newPassword puede cambiar contraseña sin demostrar posesión de la cuenta.  
**Recomendación:** cambio propio exige sesión validada y verificación de credencial actual o reautenticación reciente; restablecimiento administrativo requiere rol privilegiado validado en servidor, autorización de alcance y auditoría. No reutilizar el mismo flujo para ambos casos.

### H-111 / GOS-RV-089 — Edición de OT acepta cualquier columna del encabezado
**Severidad:** alta/bloqueante.  
**Evidencia:** `handleSaveOTDetails` recorre `Object.entries(updates)` y escribe cualquier clave que exista en `headerMap`. No hay allowlist de campos, validación de transición/estado, rol, sector ni relación entre OT y OI del actor. `handleGetOTDetails` permite consultar por otId u oiId sin autorización visible.  
**Impacto:** escritura de campos sensibles o de control de flujo mediante llamada directa, y lectura de OT de otras divisiones.  
**Recomendación:** allowlist por operación/etapa/rol; validar relación OT-OI y alcance sectorial desde backend; aplicar FSM/precondiciones y registrar actor de sesión.

### H-112 / GOS-RV-090 — Operaciones de agenda e indisponibilidad confían en parámetros del cliente
**Severidad:** alta/bloqueante.  
**Evidencia:** `handleGetDivisionTechniciansCount` acepta `sector` directamente; `handleSaveUnavailability` persiste `tecnico`, `division` y fechas suministradas sin validar rol, técnico objetivo ni sector; `handleGetUnavailability` devuelve todos los registros; `handleLockSlot` deriva sector de un username del payload; `handleUnlockSlot` elimina reservas por fecha/slot sin comprobar propietario, actor o sector.  
**Impacto:** enumeración de disponibilidad de otras divisiones, indisponibilidad no autorizada, reserva en nombre de otro usuario y desbloqueo de reservas ajenas.  
**Recomendación:** derivar actor/división desde sesión; validar asignación del técnico al sector; autorizar creación/consulta/liberación según rol y propiedad; hacer lock/unlock idempotentes y con ownership explícito.

### H-113 / GOS-RV-091 — Firmas de técnicos sin control de propietario/rol
**Severidad:** alta.  
**Evidencia:** `handleSaveTechnicianSignature`, `handleGetTechnicianSignature`, `handleDeleteTechnicianSignature` y `handleGetSavedSignatures` operan por nombre de técnico o devuelven el listado sin comprobar identidad, pertenencia o autorización.  
**Impacto:** lectura masiva de firmas y sustitución/eliminación de la firma de otro técnico mediante invocación directa.  
**Recomendación:** vincular firma a actor autenticado; escritura/eliminación solo por propietario o rol expresamente autorizado; consultas minimizadas y auditadas.

### H-114 / GOS-RV-092 — Métricas y consultas de rotación exponen datos agregados sin autorización
**Severidad:** alta.  
**Evidencia:** `handleGetTechnicianMetrics()` agrega todos los registros de `Log_Rendimiento` sin sector/rol; `handleGetSpecialTravelHistory(payload)` toma `division` desde el payload y devuelve asignaciones y conteos de rotación de esa división sin comprobar acceso del solicitante. `handleGetUnavailability` también entrega todas las divisiones.  
**Impacto:** exposición de rendimiento individual, historial de viajes y disponibilidad fuera del ámbito del usuario.  
**Recomendación:** autorización y alcance de datos en servidor; devolver solo campos agregados necesarios según rol/división.

### H-115 / GOS-RV-093 — Guardado de ubicación acepta división declarada por el cliente
**Severidad:** alta.  
**Evidencia:** `handleSaveSavedLocation` acepta `division` desde payload y la guarda sin validar que el actor tenga permiso sobre esa división; cuando falta usa una división por defecto. El getter retorna todos los registros.  
**Impacto:** contaminación cruzada de ubicaciones y coordenadas entre divisiones; el dato de división no es confiable.
**Recomendación:** asignar división desde sesión y verificar autorización; restringir lectura/actualización por alcance.

### H-116 / GOS-RV-094 — Configuración y asignación de técnico sin autorización visible
**Severidad:** alta.  
**Evidencia:** `handleUpdateOrderTechnician` actualiza el técnico asignado por orderId y technician sin comprobar actor, rol, sector, técnico elegible ni estado de la orden. El dispatcher también expone `updateOTConfig`; la lectura de configuración se ejecuta sin contexto de usuario.  
**Impacto:** reasignación arbitraria de órdenes y cambios de parámetros de OT por invocación directa.  
**Recomendación:** definir matriz de permisos por acción; verificar estado FSM, sector, técnico activo/elegible y autorización del actor. Proteger actualización de configuración con rol administrador validado.

## Matriz de riesgo resumida
| Acción/handler | Problema | Prueba negativa necesaria |
|---|---|---|
| doPost / dispatcher | Sin guard central | Llamada sin sesión, sesión vencida, actor falsificado |
| changePassword | currentPassword opcional | Omitir credencial actual y cambiar cuenta ajena |
| saveOTDetails / getOTDetails | Sin allowlist ni alcance | Campos protegidos, OT de otro sector |
| getDivisionTechniciansCount | Sector arbitrario | Solicitar división ajena |
| save/getUnavailability | Sin validación de actor/sector | Registrar técnico ajeno y leer todas las divisiones |
| lock/unlock slot | Username/propiedad no confiables | Suplantar username y liberar reserva ajena |
| firmas | Sin ownership | Leer, reemplazar y borrar firma de otro técnico |
| metrics/travel history | Sin autorización de alcance | Consultar agregados e historial de otra división |
| saveSavedLocation | División desde payload | Insertar ubicación en división ajena |
| updateOrderTechnician | Reasignación sin control | Reasignar orden de otro sector/técnico no elegible |

## Estado
- Inspección estática: realizada.
- Pruebas locales/mocks: no ejecutadas.
- Code Review de cambios: pendiente; no hubo cambios funcionales.
- Comparación contra respaldos: no aplica a código funcional en esta etapa.
- Pruebas Beta: no ejecutadas; registrar los casos de despliegue en `pruebas_beta.md` cuando exista implementación candidata y entorno aislado.
- Gate 0/F-33: BLOQUEADO.


---

## Addendum normativo — alcance de los hallazgos (2026-12-01)

La política vigente de `Instrucciones.md` reemplaza las recomendaciones históricas de implementar middleware, sesión firmada, actor confiable, RBAC y autorización sectorial en servidor. H-109 y las recomendaciones equivalentes de H-110 a H-116 no deben convertirse en una capa de autenticación/autorización de backend.

Se conservan como observaciones de integridad y funcionamiento únicamente los problemas corregibles sin contradecir la política: payload incompleto, tipos/campos inválidos, IDs/relaciones inconsistentes, escrituras parciales, estados operativos incoherentes y datos de sector ausentes o incorrectos. La UI es responsable de roles, privilegios y visibilidad. No presentar el modelo de frontend como barrera frente a invocación directa.

Los registros originales se mantienen por trazabilidad; sus recomendaciones de seguridad de servidor quedan SUPERSEDIDAS POR POLÍTICA VIGENTE 2026-12-01.
