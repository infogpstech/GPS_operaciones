# GOS-DATA-50 — auditoría de unicidad de ID OT

## Hallazgo estático

`handleCreateOT` acepta `manualOtId` sin búsqueda previa de duplicados. Para numeración automática calcula el siguiente ID a partir de `Configuracion`, sin verificar que el ID propuesto no exista ya en `Ordenes_Trabajo`. El lock global de `doPost` serializa acciones de escritura, pero no evita duplicados por contador atrasado ni IDs manuales repetidos.

## Test sintético

DATA-50 caracteriza duplicado manual, ID disponible, valor vacío, colisión por contador desfasado y base numérica inválida.

## Alcance

Lectura estática + modelo contractual; no es prueba de runtime. No se modifica handler ni datos. CI no confirmada. Gate 0/F-33 permanece bloqueado.
