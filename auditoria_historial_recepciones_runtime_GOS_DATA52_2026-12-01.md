# GOS-DATA-52 — verificación runtime del historial de recepciones

## Auditoría
Se revisó handleGetVehicleHistory junto con el esquema de RecepcionVehiculos y su consumo de Fotos. El handler crea orderFotosMap indexado solo por OrdenID y reemplaza el valor en cada fila posterior. Después devuelve una única propiedad fotos por OI, sin conservar la secuencia de recepciones.

## Prueba runtime
La prueba ejecuta el handler real dentro del harness Apps Script aislado con una OI y dos recepciones sintéticas. Comprueba que la respuesta conserva únicamente las fotos de la última fila y descarta las anteriores, confirmando el hallazgo de DATA-49 en runtime mock.

## Límites
Caracterización test-only. No se modifica el handler, no se decide todavía el contrato esperado para múltiples recepciones y no se accede a Sheets/Drive reales ni se despliega Apps Script. Gate 0/F-33 permanece bloqueado.
