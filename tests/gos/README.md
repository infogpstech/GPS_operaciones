# GOS test harness

Este directorio contiene pruebas estáticas de caracterización para GOS. No llama endpoints, no accede a Google Sheets/Drive, no ejecuta Apps Script y no despliega servicios.

## Ejecución local

Requiere Node.js 22 o compatible:

```bash
npm test
```

## Alcance

- Verifica el conteo actual del dispatcher, tablas e inventario estático.
- Protege la trazabilidad de los hallazgos conocidos (acciones sin consumidor UI, Users externo, sesión no adjunta, índices/esquemas incompletos).
- Las pruebas llamadas "baseline risk marker" documentan deuda existente; no significan que el comportamiento sea aceptable ni que la tarea esté implementada.
- Cuando se corrija un hallazgo, actualizar la prueba para verificar el comportamiento seguro nuevo y retirar el marcador de riesgo.

Las pruebas que requieren despliegue Apps Script se documentan y ejecutan por separado mediante pruebas_beta.md, con destino y autorización verificados.


## Resultado inicial
El primer run de GitHub Actions ejecutó 11 pruebas y aprobó 11/11. Se añadió una prueba de caracterización del dispatcher sin validación central, por lo que el total del harness pasa a 12. Debe revisarse el siguiente run antes de declarar el nuevo commit aprobado.


## Mocks runtime
El mock de Apps Script está en mocks/apps-script.js y las pruebas de caracterización en runtime-characterization.test.js. Todos los datos son sintéticos y las APIs de Google se sustituyen por objetos en memoria. Estas pruebas no certifican el comportamiento real de Apps Script.


## Aislamiento de destinos mock
El mock de SpreadsheetApp.openById acepta exclusivamente los IDs sintéticos configurados en el entorno. Cualquier destino inesperado lanza una excepción; el contrato se verifica en runtime-characterization.


### Reserva y liberación de cupos — caracterización de riesgo

El caso runtime añadido caracteriza que handleUnlockSlot elimina reservas coincidentes por fecha/hora y estado, sin verificar propietario/actor. Es una señal de riesgo, no una aprobación. La corrección requiere un contrato de identidad/propiedad y permanece en la matriz de aceptación; no se simula un mecanismo de autorización inexistente.
