# GOS-DATA-53 — validación runtime de concordancia OI/OT en recepción

## Auditoría
Se revisó handleSaveVehicleReception y su interacción con handleUpdateOrderStatus y Ordenes_Trabajo. La recepción actualiza el estado de la OI recibida y, si recibe otId, busca esa OT únicamente por ID. No compara la columna OI_ID de la OT con orderId antes de actualizar sus fotos, daños, checklist y estado.

## Hallazgo
Una solicitud que combine una OI con una OT perteneciente a otra OI puede actualizar ambas entidades incongruentemente. La búsqueda por ID OT no valida la relación OI_ID.

## Prueba runtime
Se añade prueba con dos OIs y una OT asociada a la segunda. El handler real recibe la primera OI y el ID de la OT de la segunda; la prueba confirma que la solicitud es aceptada y modifica la OT ajena.

## Límites
Caracterización test-only en harness Apps Script aislado. No se cambia producción, no se accede a datos reales y no se define la política de rechazo/reconciliación. Gate 0/F-33 sigue bloqueado.
