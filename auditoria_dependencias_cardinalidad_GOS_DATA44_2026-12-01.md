# GOS-DATA-44 — Caracterización de dependencias OI/OT/Recepción/Historial y Usuario/Sector

**Estado:** revisión estática; no aprobación ni cambio productivo.

## Hallazgos del código revisado
- handleCreateOT toma oiId, localiza Ordenes por columna ID y valida VIN ingresado contra VIN de la OI. La vinculación persistida en OT utiliza OI_ID; aún debe comprobarse el resto del handler para condiciones de duplicidad y concurrencia.
- handleSaveOTDetails localiza OT por ID y actualiza cualquier campo de encabezado reconocido; no impone contrato de columnas/etapas en este fragmento.
- handleGetOTDetails selecciona primera coincidencia de OT_ID o OI_ID. Si OI_ID duplicado, la consulta podría devolver una OT arbitraria; requiere resolver cardinalidad y definir precedencia explícita.
- handleSaveVehicleReception inserta recepción con OrdenID, actualiza estado de OI y opcionalmente actualiza OT por otId. Es una escritura multi-entidad; rollback/consistencia y OT vinculada al mismo OI deben caracterizarse antes de migrar.
- handleGetVehicleHistory consulta OI por VIN y cruza RecepcionVehiculos por OrdenID; el mapa fotos sobrescribe repetidos y puede perder registros de recepción múltiple.
- handleGetUserSector usa username textual, primero Usuarios_Sectores activo y después Tecnicos por nombre; fallback y coincidencias múltiples pueden producir identidad ambigua.
- handleUpdateUserSector busca username sin normalización de registro para escribir, mientras el lookup lo compara normalizado; agrega relación textual y no valida sector contra catálogo en el fragmento.
- handleDeleteUser involucra usuarios externos de GPSPedia y relación Usuarios_Sectores; no debe migrarse como simple tabla aislada.
- handleUpdateOrderStatus busca ID en Ordenes y registra transiciones en Historial_Estados (registro de fecha/estado); debe revisarse la matriz de consumidores antes de migrar.

## Riesgos y pruebas de caracterización requeridas
1. OI debe tener cardinalidad OT documentada (1:0..1 o 1:N) antes de imponer UNIQUE a OI_ID.
2. OT ID, OI_ID y Recepcion.OrdenID/OT deben reconciliarse; reception debe rechazar vínculo cruzado cuando otId y orderId no corresponden, según contrato aprobado.
3. Consulta de OT con ambos criterios debe priorizar ID o rechazar criterios contradictorios; ambigüedad no debe devolver primera fila silenciosamente.
4. VIN no es identificador primario garantizado: normalización, duplicados y historial multiorden necesitan criterio documentado.
5. Recepción e historial de estado son eventos potencialmente múltiples; no imponer UNIQUE indiscriminadamente.
6. Usuario/Sector: nombres no son IDs estables; resolver solo un match, y no borrar/migrar identidad GPSPedia sin plan separado.
7. Escritores concurrentes, acceso por actor, autorización y consistencia transaccional siguen fuera de esta revisión; no certificar seguridad.

## Próximo control
Mock adicional de cardinalidad OI-OT, referencias cruzadas inconsistentes, recepciones múltiples, VIN duplicado y usuario/sector ambiguo. No ejecutar datos reales; Gate 0/F-33 continúa bloqueado.
