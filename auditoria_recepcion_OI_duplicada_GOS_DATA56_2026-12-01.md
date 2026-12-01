# GOS-DATA-56 — identificadores OI duplicados al registrar recepción

## Auditoría
handleSaveVehicleReception delega el cambio de estado a handleUpdateOrderStatus. Este último recorre Ordenes y termina en la primera fila cuyo ID coincide; no detecta más de una OI con el mismo identificador. Por tanto, una recepción con ID duplicado se registra y solo cambia el estado de la primera fila.

## Prueba runtime
Se ejecuta handleSaveVehicleReception real con dos filas OI-DUPLICATE en estados distintos. La prueba comprueba que la API responde success, crea la recepción y modifica solo la primera coincidencia, dejando la segunda intacta.

## Riesgo y límites
La referencia de recepción no identifica inequívocamente la OI lógica. Caracterización test-only en harness aislado; no se cambia producción ni se accede a datos reales. Gate 0/F-33 bloqueado.
