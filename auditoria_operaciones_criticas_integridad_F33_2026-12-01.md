# Revisión detallada de operaciones críticas — F-33 / seguridad e integridad
Fecha: 2026-12-01
Fuente: services/gos/gos-core.js, revisión estática de doPost y handlers seleccionados.

## 1. doPost y LockService
- Parsea JSON y enruta por request.action; no se observa autenticación de sesión ni validación central de identidad/rol antes del switch.
- La única acción excluida del lock es getTechnicalConsultation; todas las demás comparten ScriptLock con timeout de 10 s.
- El lock serializa ejecuciones dentro del mismo proyecto Apps Script, pero no proporciona transacción entre Sheets/Drive ni coordina deployments/proyectos distintos.
- El catch devuelve error.message al cliente; puede revelar detalles internos. El contrato de error no está normalizado.
- Las acciones de lectura también quedan serializadas, aunque algunas mutan datos de manera indirecta.
- No se valida que request sea objeto, que action sea string permitida, ni que payload tenga tipo/forma uniforme antes de despachar.

## 2. Recepción de vehículo
`handleSaveVehicleReception`:
- Solo exige orderId y tecnico; no comprueba que la orden exista ni que el técnico/sector pertenezcan a catálogos válidos.
- Genera REC ID e inserta en RecepcionVehiculos sin clave de idempotencia ni detección de recepción duplicada por orden/OT.
- Después actualiza estado OI mediante llamada interna a handleUpdateOrderStatus.
- Si llega otId, intenta actualizar Fotos/Danos/CalidadCheck/Estado en Ordenes_Trabajo; los errores se capturan y se ignoran para el resultado principal.
- Por tanto puede responder éxito aunque la actualización de OT haya fallado; operación multi-hoja parcialmente aplicada.
- La llamada a handleUpdateOrderStatus también puede insertar historial y disparar reajustes/métricas si el estado cumple condiciones.
- Requiere validación de FK OI/OT, clave idempotente, secuencia/compensación y resultado parcial explícito.

## 3. Creación OI/OT y detalles
`handleCreateOT`:
- Comprueba OI y VIN, pero lee campos por encabezados y usa el índice físico 1 para comparar OI_ID al revisar duplicados.
- Incrementa el contador OT antes de comprobar si ya existe OT para esa OI; un reintento puede consumir un número sin crear registro.
- La actualización de OI se ejecuta después de insertar OT; si falla, quedan estados inconsistentes.
- ID manual no muestra validación de unicidad antes de insertar.
`handleSaveOTDetails`:
- Acepta cualquier clave incluida en updates que coincida con un encabezado de la hoja; no hay lista blanca de campos editables ni validación por etapa/rol.
- Puede permitir cambios de campos de estado/firma/fechas si el cliente conoce sus encabezados.
- No se observa actor ni registro de auditoría en esta función.

## 4. Archivado
`handleArchiveOldOrders`:
- Copia filas a Ordenes_Archivo y luego elimina originales en bucle.
- No verifica que cada copia haya quedado íntegra antes de borrar.
- No hay ID de archivo, deduplicación o marca de archivado; reintentos/errores intermedios pueden duplicar o perder filas.
- No actualiza explícitamente las tablas dependientes ni registra el evento de archivado en historial.

## 5. Usuarios y autorización
`handleDeleteUser`:
- Toma requestorUsername y username desde payload. El rol y sector se consultan usando el nombre declarado por el cliente; no se observa vínculo con una sesión validada por servidor.
- La autorización se basa en requestorRole resuelto a partir de ese nombre, por lo que el campo actor es manipulable salvo que exista una capa externa no visible en este handler.
- Elimina fila de Users externo y luego marca relación Usuarios_Sectores como Inactivo; si el segundo paso falla, el usuario queda eliminado con relación inconsistente.
- Esta ruta confirma que el CRUD de usuarios sigue dependiendo de una hoja externa, no del almacenamiento autónomo GOS.

## 6. Bloqueo y desbloqueo de cupos
- `handleLockSlot` recibe username del payload, deriva sector mediante hoja Usuarios, y crea un registro sintético en Ordenes. No se observa identidad de sesión autenticada.
- La unicidad se busca por fecha/hora/sector; el ID se forma con fecha/hora/username. No se valida normalización ni colisión.
- `handleUnlockSlot` recibe únicamente fecha y slot; elimina todos los registros Reservando con prefijo coincidente sin comprobar propietario, actor o sector. Riesgo de liberar bloqueos ajenos.
- El proceso llama checkAndExpireDrafts antes de crear lock; esa función también altera Ordenes e Historial_Estados.

## 7. Backup
- La lista fija contiene diez hojas y omite tablas operativas detectadas (por ejemplo Usuarios, Roles/Permisos, Estados/Prioridades/TiposTrabajo/Servicios/Turnos, Historial_Estados, Notificaciones, Firmas_Tecnicos, Estadisticas, Reporte_Horas_Extras y Logs/Auditoria).
- Los errores por hoja se capturan como warning y el backup sigue; no se marca explícitamente como incompleto.
- El destino se resuelve por CONFIG.ROOT_FOLDER_ID; BackupStorageDestination busca/crea subcarpeta Backups bajo esa raíz.
- No se verifica versión de esquema, integridad/checksum ni restauración. Debe bloquear éxito si faltan tablas requeridas y validar destino oficial GOS antes de cualquier escritura.

## 8. Tareas derivadas
- Autenticación mínima en el límite doPost y actor tomado de sesión validada, no de requestorUsername/username suministrado por el cliente.
- Matriz de permisos por acción y lista blanca de campos mutables para OI/OT.
- FK e idempotencia para recepción, OT y archivado.
- UnlockSlot con autorización del propietario/rol y alcance sectorial.
- Resultado de operaciones multi-tabla con compensación y error parcial recuperable.
- Backup declarativo y completo, con restauración probada y destino GOS validado.
- Mantener las restricciones del usuario: no revalidar sesión en cada servicio ni introducir tokens complejos; la autenticación propuesta debe ser simple y no confiar en payload manipulable.

## Estado
Hallazgos estáticos; no se corrigió código ni se ejecutaron pruebas. Bloquea la habilitación funcional de estas rutas hasta diseñar controles y criterios de aceptación.
