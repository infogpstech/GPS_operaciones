# Auditoría técnica — firmas, ciclo OI/OT y FSM

- Fecha: 2026-11-30
- Repositorio: infogpstech/GPS_operaciones
- Rama: v1_work
- Snapshot: b1e40c8bf48830d534b84e5cb53060c7e47fe860
- Tareas: GOS-RV-046, 067, 069, 071, 072 y 073
- Hallazgos: H-67, H-89, H-91, H-93, H-94 y H-95
- Estado: REVALIDACIÓN ESTÁTICA COMPLETADA; FSM Y CONTRATOS NO CERTIFICADOS

## 1. Fuentes inspeccionadas
main.js; services/gos/gos-core.js; matriz_estados_GOS_Gate0_2026-11-30.md; tareas_pendientes.txt; Auditoria.txt.

## 2. Firmas
- Recepción: main.js envía Firma_Tecnico, Firma_Cliente_Recepcion y FechaHora_Recepcion a saveOTDetails. No comprueba el status devuelto y continúa con saveVehicleReception. Las excepciones también se capturan y el flujo continúa.
- handleSaveOTDetails solo requiere otId y aplica cualquier clave de updates que coincida con un encabezado; no existe lista permitida ni autorización por campo.
- handleSaveVehicleReception guarda la recepción, actualiza OI y después OT; no valida el resultado de la actualización de OI y captura fallos de OT sin convertirlos en error de operación. Puede informar success con estado parcial.
- La entrega usa updateOrderStatus con firmaDigital/fechaInstalacion. handleUpdateOrderStatus escribe Firma Digital y fecha en Ordenes (OI), no en Ordenes_Trabajo.Firma_Cliente_Entrega/FechaHora_Entrega.
- handleGetClientPortalData lee Firma Digital de OI. Las firmas de recepción se guardan en OT. La fuente canónica está fragmentada.

## 3. Estados OI/OT
- markStatus envía updateOrderStatus para todos los hitos del técnico; el handler actualiza Ordenes (OI).
- handleCreateOT crea OT con Estado Recepción y FechaHora_Recepcion actual; después cambia OI a Vehículo recibido antes de terminar recepción.
- handleSaveVehicleReception vuelve a marcar OI Vehículo recibido y actualiza OT a Vehículo recibido.
- La OT no recibe mediante markStatus los hitos Iniciando, Instalando, Haciendo pruebas, Instalación completada o Finalizada.
- La matriz propone separar OI (despacho) y OT (ejecución/recepción/pruebas/entrega), pero el código no mantiene esa separación.
- handleUpdateOrderStatus no valida estado anterior, tipo de trabajo, actor, rol, sector, vínculo OI/OT ni precondiciones. Actualiza estado arbitrario y agrega Historial_Estados.
- Historial_Estados carece de ID de evento e idempotency key; fecha y hora se separan y el usuario procede del payload.

## 4. Cierre administrativo
- La lista muestra botón Finalizar para En Camino, Llegó y Vehículo recibido.
- El formulario de entrega requiere checkbox y firma solo en frontend.
- Backend acepta Finalizada directamente y escribe firma en OI; se puede omitir el formulario llamando updateOrderStatus.
- La transición formal debe exigir OT elegible, entrega confirmada, firma cliente y fecha/hora en campos canónicos de OT.

## 5. Creación de OT e idempotencia
- doPost toma ScriptLock global para acciones de escritura del deployment actual; por tanto, createOT está serializado en el monolito actual.
- handleCreateOT incrementa el contador antes de revisar si existe OT para el OI; un reintento consume un número aunque recupere la OT existente.
- No se observa validación de unicidad de manualOtId. No existe idempotency key.
- El ScriptLock actual es local al deployment y no se comparte entre los futuros servicios independientes.

## 6. Geocerca
checkArrivalStatus cambia estado a Instalación completada cuando el técnico sale del radio después de Haciendo pruebas. La observación contiene distancia textual, pero el evento no almacena snapshot estructurado de coordenadas, precisión, fuente y timestamp. Geocerca debe ser evidencia contextual y no autoridad independiente de cierre.

## 7. Dictamen
H-67/H-89/H-91/H-93/H-94/H-95 siguen abiertos. Se corrige la evidencia H-94: lock global sí existe en doPost actual, pero falta idempotencia y validación de unicidad/orden. La matriz FSM sigue siendo propuesta hasta conciliar tipos de trabajo y consumidores. No se modificó código ni se ejecutaron pruebas runtime.
