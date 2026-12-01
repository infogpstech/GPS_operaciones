# GOS-DATA-49 — consulta de OT e historial de recepciones

## Hallazgos estáticos

1. `handleGetOTDetails` usa una condición OR para `otId` y `oiId`, recorre filas y devuelve la primera coincidencia. Con OI compartida puede ocultar múltiples OT; si ambos selectores se proporcionan no valida explícitamente que identifiquen el mismo registro.
2. `handleGetVehicleHistory` construye `orderFotosMap` asignando el valor por OrdenID. Cuando hay varias recepciones para una orden, una asignación posterior reemplaza las anteriores.

## Cobertura sintética

DATA-49 añade seis casos para OT exacta con OI compartida, lookup OI ambiguo, contradicción, ID OT duplicado y colección/aislamiento de fotos por orden.

## Alcance

Hallazgos de lectura estática y modelos contractuales; no son resultados runtime. No se modificó backend ni datos reales. CI no está confirmada. Gate 0/F-33 sigue bloqueado.
